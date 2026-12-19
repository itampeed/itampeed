import { createHash } from "crypto";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

/**
 * Answer cache: the same first question (same wording, same model, same
 * knowledge base) is answered from storage instead of calling the LLM again.
 * Two layers: a small in-memory map for warm server instances, then the
 * Supabase `answer_cache` table so all instances share the cache. If the table
 * is missing, the cache quietly falls back to memory only.
 */
const TTL_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_MEMORY = 200;

type Entry = { reply: string; expiresAt: number };
const memory = new Map<string, Entry>();

/** Lowercase, drop punctuation, collapse spaces — so "What services do you offer?" and "what services do you offer" match. */
export function normalizeQuestion(question: string): string {
  return question
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Short hash of text, e.g. the system prompt, to invalidate entries when the knowledge base changes. */
export function fingerprint(text: string): string {
  return createHash("sha256").update(text).digest("hex").slice(0, 16);
}

export function cacheKey(question: string, promptFingerprint: string, model: string): string {
  const base = normalizeQuestion(question);
  if (!base) return "";
  return createHash("sha256")
    .update(`${model}\n${promptFingerprint}\n${base}`)
    .digest("hex");
}

export async function getCachedReply(key: string): Promise<string | null> {
  if (!key) return null;
  const now = Date.now();

  const local = memory.get(key);
  if (local) {
    if (local.expiresAt > now) return local.reply;
    memory.delete(key);
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("answer_cache")
    .select("reply, expires_at")
    .eq("key", key)
    .gt("expires_at", new Date(now).toISOString())
    .maybeSingle();

  if (error) {
    // Missing table (SQL not run yet) or a network hiccup: memory still works.
    console.warn("[chat] cache read skipped:", error.message);
    return null;
  }
  if (!data) return null;

  const row = data as { reply: string; expires_at: string };
  remember(key, row.reply, new Date(row.expires_at).getTime());
  return row.reply;
}

export async function setCachedReply(key: string, reply: string): Promise<void> {
  if (!key || !reply.trim()) return;
  const expiresAt = Date.now() + TTL_MS;
  remember(key, reply, expiresAt);

  const supabase = getSupabaseAdmin();
  if (!supabase) return;

  const { error } = await supabase.from("answer_cache").upsert({
    key,
    reply,
    expires_at: new Date(expiresAt).toISOString(),
  });

  if (error) console.warn("[chat] cache write skipped:", error.message);
}

function remember(key: string, reply: string, expiresAt: number) {
  if (memory.size >= MAX_MEMORY) {
    const now = Date.now();
    for (const [id, entry] of memory) {
      if (entry.expiresAt <= now) memory.delete(id);
    }
    // Still full: drop the oldest entry (Map keeps insertion order).
    if (memory.size >= MAX_MEMORY) {
      const oldest = memory.keys().next().value;
      if (oldest !== undefined) memory.delete(oldest);
    }
  }
  memory.set(key, { reply, expiresAt });
}
