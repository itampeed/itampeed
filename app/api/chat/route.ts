import { cacheKey, fingerprint, getCachedReply, setCachedReply } from "@/lib/chat/cache";
import { CHAT_LIMITS, getLlmConfig } from "@/lib/chat/config";
import { sendLeadNotification } from "@/lib/chat/email";
import { streamChat, type LlmMessage, type LlmToolCall } from "@/lib/chat/llm";
import { buildSystemPrompt } from "@/lib/chat/prompt";
import { checkRateLimit, clientIp } from "@/lib/chat/rateLimit";
import {
  ensureConversation,
  hashIp,
  saveLead,
  saveMessage,
  transcript,
} from "@/lib/chat/store";
import { SAVE_LEAD_TOOL, type LeadArgs } from "@/lib/chat/tools";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const FALLBACK =
  "I'm having trouble right now. You can reach Bilal at itampeed@gmail.com.";
const LIMIT_MESSAGE =
  "You've reached the message limit for now. Please try again a little later, or email Bilal at itampeed@gmail.com.";

type ChatTurn = { role: "user" | "assistant"; content: string };
type ChatBody = { messages: ChatTurn[]; conversationId: string | null };

function jsonError(error: string, status: number) {
  return Response.json({ error }, { status });
}

/** Only the portfolio itself (and the configured site URL) may call the API. */
function isAllowedOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;

  const allowed = new Set<string>();
  const host = req.headers.get("host");
  if (host) {
    allowed.add(`https://${host}`);
    allowed.add(`http://${host}`);
  }
  const site = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "");
  if (site) allowed.add(site);

  return allowed.has(origin.replace(/\/+$/, ""));
}

function parseBody(raw: unknown): ChatBody | null {
  if (!raw || typeof raw !== "object") return null;
  const data = raw as { messages?: unknown; conversationId?: unknown };

  if (!Array.isArray(data.messages) || data.messages.length === 0) return null;
  if (data.messages.length > 40) return null;

  const messages: ChatTurn[] = [];
  for (const item of data.messages) {
    if (!item || typeof item !== "object") return null;
    const turn = item as { role?: unknown; content?: unknown };
    if (turn.role !== "user" && turn.role !== "assistant") return null;
    if (typeof turn.content !== "string") return null;
    if (turn.content.length > CHAT_LIMITS.maxMessageChars) return null;
    messages.push({ role: turn.role, content: turn.content });
  }

  if (messages[messages.length - 1].role !== "user") return null;

  return {
    messages,
    conversationId:
      typeof data.conversationId === "string" ? data.conversationId : null,
  };
}

function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

function isPhone(value: string): boolean {
  const digits = value.replace(/[^\d]/g, "");
  return digits.length >= 7 && digits.length <= 15 && /^[+\d][\d\s().-]{6,}$/.test(value);
}

function textOrNull(value: unknown, max = 500): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, max) : null;
}

async function runTool(
  call: LlmToolCall,
  conversationId: string | null
): Promise<{ ok: boolean; error?: string }> {
  if (call.function.name !== "save_lead") return { ok: false, error: "Unknown tool." };

  let args: LeadArgs;
  try {
    args = JSON.parse(call.function.arguments || "{}") as LeadArgs;
  } catch {
    return { ok: false, error: "Could not read the details. Ask again, please." };
  }

  const contact = textOrNull(args.contact, 200);
  if (!contact || (!isEmail(contact) && !isPhone(contact))) {
    return { ok: false, error: "Contact must be an email address or a phone number." };
  }

  const lead = {
    conversationId,
    name: textOrNull(args.name, 120),
    contact,
    projectSummary: textOrNull(args.project_summary, 1000),
    budget: textOrNull(args.budget, 200),
    timeline: textOrNull(args.timeline, 200),
  };

  const saved = await saveLead(lead);
  if (saved) await sendLeadNotification(lead, await transcript(conversationId));

  return { ok: saved, error: saved ? undefined : "The lead could not be saved." };
}

export async function POST(req: Request) {
  if (!isAllowedOrigin(req)) return jsonError("Not allowed.", 403);

  const config = getLlmConfig();
  if (!config) {
    return jsonError(
      "The AI assistant is not switched on yet. You can reach Bilal at itampeed@gmail.com.",
      503
    );
  }

  const body = parseBody(await req.json().catch(() => null));
  if (!body) return jsonError("That message could not be read.", 400);

  const ipHash = hashIp(clientIp(req));
  if (!checkRateLimit(ipHash).ok) return jsonError(LIMIT_MESSAGE, 429);

  const conversationId = await ensureConversation(
    body.conversationId,
    ipHash,
    req.headers.get("user-agent")
  );

  const history: LlmMessage[] = body.messages
    .slice(-CHAT_LIMITS.maxHistoryMessages)
    .map((turn) => ({ role: turn.role, content: turn.content }));

  const lastUser = [...history].reverse().find((m) => m.role === "user");
  if (lastUser) {
    await saveMessage(conversationId, "user", lastUser.content as string);
  }

  // Cache only the first question of a chat: follow-up answers depend on the
  // earlier turns, so the same words can need a different answer there.
  const systemPrompt = buildSystemPrompt();
  const cacheable = history.length === 1 && !!lastUser;
  const key = cacheable
    ? cacheKey(lastUser!.content as string, fingerprint(systemPrompt), config.model)
    : "";
  const cachedReply = await getCachedReply(key);

  const encoder = new TextEncoder();
  const headers = {
    "Content-Type": "text/plain; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Conversation-Id": conversationId ?? "",
    "X-Cache": cachedReply ? "HIT" : "MISS",
  };

  if (cachedReply) {
    console.log("[chat] cache hit");
    if (conversationId) {
      await saveMessage(conversationId, "assistant", cachedReply);
    }
    return new Response(cachedReply, { headers });
  }

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let reply = "";
      let usedTool = false;
      let failed = false;

      const write = (text: string) => {
        reply += text;
        controller.enqueue(encoder.encode(text));
      };

      try {
        let working: LlmMessage[] = [
          { role: "system", content: systemPrompt },
          ...history,
        ];

        // Two rounds is enough: the model either answers, or calls save_lead and then answers.
        for (let round = 0; round < 2; round += 1) {
          const toolCalls: LlmToolCall[] = [];
          let roundText = "";

          for await (const event of streamChat({ config, messages: working, tools: SAVE_LEAD_TOOL })) {
            if (event.type === "text") {
              roundText += event.value;
              write(event.value);
            } else {
              toolCalls.push(event.call);
            }
          }

          if (toolCalls.length === 0) break;
          usedTool = true;

          working = [
            ...working,
            // Echo the provider's own tool-call objects back, including any
            // thought signature it sent (Gemini 3 needs it).
            { role: "assistant", content: roundText, tool_calls: toolCalls },
          ];

          for (const call of toolCalls) {
            const result = await runTool(call, conversationId);
            working.push({
              role: "tool",
              content: JSON.stringify(result),
              tool_call_id: call.id,
            });
          }
        }

        if (!reply.trim()) write(FALLBACK);
      } catch (error) {
        // Log on the server only; never leak provider errors or stack traces to the client.
        console.error("[chat] request failed:", error);
        failed = true;
        if (!reply.trim()) write(FALLBACK);
      } finally {
        // Only plain, complete answers are cached. Never cache errors, fallbacks
        // or turns that saved a lead.
        if (key && !usedTool && !failed && reply.trim() && reply !== FALLBACK) {
          await setCachedReply(key, reply);
        }
        if (reply.trim()) {
          await saveMessage(conversationId, "assistant", reply);
        }
        controller.close();
      }
    },
  });

  return new Response(stream, { headers });
}
