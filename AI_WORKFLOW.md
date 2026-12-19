# Dusty AI — workflow list and checks

The steps a visitor message goes through, in order. Each step says where it
lives in the code and how it was checked on the local build (2026-12-19,
`next start` on port 3100 with curl).

| # | Step | Code | Check | Result |
| --- | --- | --- | --- | --- |
| 1 | **Parse the request** — the body must hold 1–40 turns, each turn a `user` or `assistant` message up to 1000 characters, and the last turn must be from the visitor. Bad input gets HTTP 400. | `app/api/chat/route.ts` `parseBody` | `{"messages":[]}` | 400 `{"error":"That message could not be read."}` |
| 2 | **Origin check** — a request with an `Origin` header may come only from the site's own host or `NEXT_PUBLIC_SITE_URL`. Other sites get HTTP 403. | `isAllowedOrigin` | `Origin: http://evil.example` | 403 `{"error":"Not allowed."}` |
| 3 | **Config check** — the bot needs `LLM_API_KEY`. Without it: HTTP 503 with the email address. (This is what the live Vercel site returned before the env vars were added.) | `lib/chat/config.ts` `getLlmConfig` | Live `itampeed.vercel.app/api/chat` before the Vercel env vars | 503 `{"error":"The AI assistant is not switched on yet..."}` |
| 4 | **Rate limit** — 20 messages per IP per 10 minutes, 100 per day. Over the limit: HTTP 429. | `lib/chat/rateLimit.ts` | 21 requests in a row from one IP | First 20: 200. 21st: 429 |
| 5 | **Save the conversation and the visitor message** — find or create a conversation row (IP stored only as a salted hash) and store the user's message in Supabase. Runs quietly if Supabase is not set up. | `lib/chat/store.ts` | Returned `x-conversation-id` header on a real turn | UUID returned; message stored |
| 6 | **Cache lookup** — cache only when this is the first question of a chat (`history.length === 1`). Key = model + hash of the system prompt (rules + `data/knowledge.md`) + the question with case, punctuation and extra spaces removed. A hit returns the saved answer with `X-Cache: HIT` and **does not call the LLM**; the answer is still saved to the conversation. | `lib/chat/cache.ts`, `route.ts` | Same question twice | First: MISS, 3.2 s. Second: HIT, 0.6 s |
| 6a | **Cache ignores casing and punctuation** — "What services do you offer?" and "what services do you offer" share one entry. | `normalizeQuestion` | Lowercase, no `?` | HIT |
| 6b | **Follow-up turns are never served from the cache** — the same words can need a different answer after earlier turns. | `cacheable` check in `route.ts` | Same question as turn 3 of a chat | MISS (fresh LLM call) |
| 6c | **Tool turns, errors and fallbacks are never cached** — a reply that saved a lead must run again, and the "having trouble" message must not stick. | `route.ts` `finally` + `failed` / `usedTool` | Lead message sent twice; a question during a provider 429 | Both MISS. The fallback was not stored |
| 7 | **Build the prompt** — rules (persona, truthfulness, scope, safety, style, lead capture) + the full knowledge base, read from `data/knowledge.md`. The knowledge base hash is part of the cache key, so editing the file invalidates old cached answers. | `lib/chat/prompt.ts` | — | Prompt built per request; fingerprint used in key |
| 8 | **Call the model with streaming** — OpenAI-compatible `/chat/completions`, `stream: true`, `temperature 0.4`, `max_tokens` from env, optional `reasoning_effort`, tool `save_lead` offered. Retries 429/5xx up to 3 times. Text is sent to the browser as it arrives. | `lib/chat/llm.ts` `streamChat` | Normal question | First words stream in; full answer about 2–3 s |
| 9 | **Tool round** — if the model calls `save_lead`, the tool call is echoed back whole (with any Gemini thought signature), the lead is saved to Supabase (contact must be a valid email or phone), Bilal is emailed through Resend, then the model answers again. Max 2 rounds. | `route.ts` `runTool`, `lib/chat/tools.ts`, `lib/chat/store.ts`, `lib/chat/email.ts` | "I am Sara, my email is sara-wf@example.com. Yes, please save my details..." | Lead saved and confirmed in the reply. Email skipped: `RESEND_API_KEY` / `LEAD_NOTIFY_EMAIL` not set locally |
| 10 | **Answer stays on topic** — unrelated requests are declined in one sentence, then the bot offers help with Bilal's work. | `prompt.ts` "Scope" | "Write my history homework about ancient Rome" | Declined, offered help with Bilal's work |
| 11 | **Unknown facts say so** — prices, timelines, process and other `NOT PUBLIC` items are never invented; the bot routes to Bilal. | `prompt.ts` "Truthfulness", `data/knowledge.md` | "What is Bilal hourly rate?" | Said rates are not public and asked for contact details |
| 12 | **Cache write** — a complete, non-fallback, non-tool answer to a first question is stored for 7 days in memory (up to 200 entries per instance) and in the Supabase `answer_cache` table so all server instances share it. If the table is missing, the cache logs a warning and keeps working in memory only. | `lib/chat/cache.ts` | Server log | `cache hit` lines seen. `answer_cache` table not created yet on this project, so writes were skipped |
| 13 | **Save the reply and stream end** — the assistant reply is stored in `messages`, the stream closes. If the provider failed before any text, the fallback with `itampeed@gmail.com` is sent. | `route.ts` | Provider 429 during the test | Fallback sent; nothing cached |

## Notes from the check run

- The provider returned HTTP 429 (too many requests, free-tier limit) twice
  during the test burst. The route handled it as designed: retried 3 times,
  then sent the fallback message and did not cache it. A retry 30 seconds later
  answered normally.
- The `answer_cache` table is in `supabase/chat.sql`. **Run that SQL in the
  Supabase SQL editor** so the cache is shared across Vercel instances. Until
  then, each warm server instance caches only its own answers in memory (a cold
  start or another instance asks the LLM again).
- The cache only covers the first question of a chat. Follow-ups still call the
  LLM because their answer depends on the earlier conversation.
- To clear the cache, delete rows from `answer_cache` in Supabase, or change the
  model / knowledge base (the key changes, old entries are ignored).

## Workflow not checked here

- **Admin views** (`/admin/chats`) with real rows.
- **Lead email** delivery through Resend; the env vars are empty locally.
- **Vercel** runtime after adding the env vars (not deployed from here).
