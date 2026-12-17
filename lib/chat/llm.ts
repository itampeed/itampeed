import type { LlmConfig } from "./config";

export type LlmToolCall = {
  id: string;
  type: "function";
  function: { name: string; arguments: string };
  /** Gemini 3 sends a thought signature here; it must be echoed back or the next call fails. */
  extra_content?: unknown;
};

export type LlmMessage =
  | { role: "system" | "user"; content: string }
  | { role: "assistant"; content: string; tool_calls?: LlmToolCall[] }
  | { role: "tool"; content: string; tool_call_id: string };

export type StreamEvent =
  | { type: "text"; value: string }
  | { type: "tool"; call: LlmToolCall };

type DeltaToolCall = {
  index?: number;
  id?: string;
  type?: string;
  extra_content?: unknown;
  function?: { name?: string; arguments?: string };
};

type Chunk = {
  choices?: { delta?: { content?: string; tool_calls?: DeltaToolCall[] } }[];
};

/**
 * Calls an OpenAI-compatible /chat/completions endpoint with stream: true and
 * yields text deltas as they arrive. Tool calls are collected and yielded at the
 * end of the stream, because providers send them in pieces.
 */
export async function* streamChat(opts: {
  config: LlmConfig;
  messages: LlmMessage[];
  tools?: unknown[];
}): AsyncGenerator<StreamEvent> {
  const { config, messages, tools } = opts;

  const init: RequestInit = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      messages,
      stream: true,
      temperature: 0.4,
      max_tokens: config.maxTokens,
      // Only sent when set: not every OpenAI-compatible provider accepts this field.
      ...(config.reasoningEffort ? { reasoning_effort: config.reasoningEffort } : {}),
      ...(tools && tools.length > 0 ? { tools, tool_choice: "auto" } : {}),
    }),
    signal: AbortSignal.timeout(45_000),
  };

  // Providers answer 429 / 5xx when a model is busy. Try again before giving up.
  const ATTEMPTS = 3;
  let res: Response | null = null;
  let lastStatus = 0;

  for (let attempt = 1; attempt <= ATTEMPTS; attempt += 1) {
    try {
      const current = await fetch(`${config.baseUrl}/chat/completions`, init);
      if (current.ok && current.body) {
        res = current;
        break;
      }
      lastStatus = current.status;
      if (current.status !== 429 && current.status < 500) break;
    } catch {
      lastStatus = 0;
    }

    if (attempt < ATTEMPTS) {
      await new Promise((resolve) => setTimeout(resolve, 700 * attempt));
    }
  }

  if (!res) {
    // Status only — never echo the provider body, it can contain request details.
    throw new Error(`LLM request failed with status ${lastStatus}`);
  }

  const reader = res.body!.getReader();
  const decoder = new TextDecoder();
  const pending = new Map<number, LlmToolCall>();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });

    let cut = buffer.indexOf("\n\n");
    while (cut !== -1) {
      const block = buffer.slice(0, cut);
      buffer = buffer.slice(cut + 2);
      cut = buffer.indexOf("\n\n");

      for (const line of block.split("\n")) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data:")) continue;
        const payload = trimmed.slice(5).trim();
        if (!payload || payload === "[DONE]") continue;

        let chunk: Chunk;
        try {
          chunk = JSON.parse(payload) as Chunk;
        } catch {
          continue;
        }

        const delta = chunk.choices?.[0]?.delta;
        if (delta?.content) yield { type: "text", value: delta.content };

        for (const call of delta?.tool_calls ?? []) {
          const index = call.index ?? 0;
          const entry: LlmToolCall = pending.get(index) ?? {
            id: "",
            type: "function",
            function: { name: "", arguments: "" },
          };
          if (call.id) entry.id = call.id;
          if (call.type === "function") entry.type = "function";
          if (call.extra_content) entry.extra_content = call.extra_content;
          if (call.function?.name) entry.function.name = call.function.name;
          if (call.function?.arguments) entry.function.arguments += call.function.arguments;
          pending.set(index, entry);
        }
      }
    }
  }

  for (const [index, call] of pending) {
    if (!call.function.name) continue;
    yield {
      type: "tool",
      call: {
        ...call,
        id: call.id || `call_${index}`,
        function: {
          name: call.function.name,
          arguments: call.function.arguments || "{}",
        },
      },
    };
  }
}
