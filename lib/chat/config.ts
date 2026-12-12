/**
 * Chat settings. Everything comes from env vars so the model and provider can be
 * swapped without code changes. See .env.example.
 */
export type LlmConfig = {
  apiKey: string;
  baseUrl: string;
  model: string;
  maxTokens: number;
  /** Thinking budget hint. "minimal" or "low" makes the first word come faster. */
  reasoningEffort: string;
};

export function getLlmConfig(): LlmConfig | null {
  const apiKey = process.env.LLM_API_KEY;
  if (!apiKey) return null;

  return {
    apiKey,
    // Any OpenAI-compatible endpoint works: OpenAI, Groq, OpenRouter, ModelArk …
    baseUrl: (process.env.LLM_BASE_URL || "https://api.openai.com/v1").replace(/\/+$/, ""),
    model: process.env.LLM_MODEL || "gpt-4o-mini",
    maxTokens: Number(process.env.LLM_MAX_TOKENS) || 500,
    reasoningEffort: (process.env.LLM_REASONING_EFFORT || "").trim(),
  };
}

export const CHAT_LIMITS = {
  /** Longest single message a visitor can send. */
  maxMessageChars: 1000,
  /** History turns sent to the model (user + assistant messages). */
  maxHistoryMessages: 10,
  /** Rate limit: messages per IP per 10 minutes … */
  perWindow: 20,
  windowMs: 10 * 60 * 1000,
  /** … and per IP per day. */
  perDay: 100,
  dayMs: 24 * 60 * 60 * 1000,
} as const;
