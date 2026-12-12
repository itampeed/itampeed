import { createHash } from "crypto";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Raw IPs are never stored — only a salted hash. */
export function hashIp(ip: string): string {
  const salt = process.env.CHAT_IP_SALT || "itampeed-chat";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

/** Reuses a known conversation id, or creates a new conversation row. */
export async function ensureConversation(
  id: string | null,
  ipHash: string,
  userAgent: string | null
): Promise<string | null> {
  if (id && UUID_RE.test(id)) return id;

  const supabase = getSupabaseAdmin();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("conversations")
    .insert({ ip_hash: ipHash, user_agent: userAgent?.slice(0, 500) ?? null })
    .select("id")
    .single();

  if (error || !data) return null;
  return (data as { id: string }).id;
}

export async function saveMessage(
  conversationId: string | null,
  role: "user" | "assistant",
  content: string
): Promise<void> {
  if (!conversationId) return;
  const supabase = getSupabaseAdmin();
  if (!supabase) return;

  const { error } = await supabase
    .from("messages")
    .insert({ conversation_id: conversationId, role, content: content.slice(0, 8000) });

  if (error) console.error("[chat] could not save message:", error.message);
}

export type LeadInput = {
  conversationId: string | null;
  name: string | null;
  contact: string;
  projectSummary: string | null;
  budget: string | null;
  timeline: string | null;
};

export async function saveLead(lead: LeadInput): Promise<boolean> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return false;

  const { error } = await supabase.from("leads").insert({
    conversation_id: lead.conversationId,
    name: lead.name,
    contact: lead.contact,
    project_summary: lead.projectSummary,
    budget: lead.budget,
    timeline: lead.timeline,
  });

  if (error) {
    console.error("[chat] could not save lead:", error.message);
    return false;
  }
  return true;
}

/** Plain-text transcript, used in the lead notification email. */
export async function transcript(conversationId: string | null): Promise<string> {
  if (!conversationId) return "";
  const supabase = getSupabaseAdmin();
  if (!supabase) return "";

  const { data } = await supabase
    .from("messages")
    .select("role, content")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true })
    .limit(200);

  if (!data) return "";

  return (data as { role: string; content: string }[])
    .map((m) => `${m.role === "user" ? "Visitor" : "AI"}: ${m.content}`)
    .join("\n\n");
}
