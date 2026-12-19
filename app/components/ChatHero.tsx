"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type ChatTurn = { role: "user" | "assistant"; content: string };

const STARTERS = [
  "What services do you offer?",
  "Show me your recent projects",
  "Can you build a chatbot for my business?",
  "How can I hire you?",
];

const FALLBACK =
  "I'm having trouble right now. You can reach Bilal at itampeed@gmail.com.";

const NOTICE =
  "AI assistant. Answers are based on Bilal's portfolio. Chats may be recorded to improve the service.";

const STORE_KEY = "itampeed-chat-v1";

function readStore(): { messages: ChatTurn[]; conversationId: string | null } {
  try {
    const raw = sessionStorage.getItem(STORE_KEY);
    if (!raw) return { messages: [], conversationId: null };
    const parsed = JSON.parse(raw) as {
      messages?: ChatTurn[];
      conversationId?: string | null;
    };
    return {
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      conversationId: parsed.conversationId ?? null,
    };
  } catch {
    return { messages: [], conversationId: null };
  }
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Tiny markdown: bold, italics, inline code, links, bullet and numbered lists. */
function renderMarkdown(text: string): string {
  const inline = (value: string) =>
    value
      .replace(
        /\[([^\]]+)\]\(((?:https?:\/\/|mailto:|tel:)[^\s)]+)\)/g,
        '<a href="$2" target="_blank" rel="noreferrer noopener">$1</a>'
      )
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[\s(])\*([^*\n]+)\*/g, "$1<em>$2</em>")
      .replace(/`([^`]+)`/g, "<code>$1</code>");

  const html: string[] = [];
  let list: "ul" | "ol" | null = null;

  const closeList = () => {
    if (list) {
      html.push(`</${list}>`);
      list = null;
    }
  };

  for (const rawLine of escapeHtml(text).split(/\r?\n/)) {
    const line = rawLine.trim();

    if (!line) {
      closeList();
      continue;
    }

    const bullet = line.match(/^[-*•]\s+(.*)$/);
    if (bullet) {
      if (list !== "ul") {
        closeList();
        html.push("<ul>");
        list = "ul";
      }
      html.push(`<li>${inline(bullet[1])}</li>`);
      continue;
    }

    const numbered = line.match(/^\d+[.)]\s+(.*)$/);
    if (numbered) {
      if (list !== "ol") {
        closeList();
        html.push("<ol>");
        list = "ol";
      }
      html.push(`<li>${inline(numbered[1])}</li>`);
      continue;
    }

    closeList();
    html.push(`<p>${inline(line)}</p>`);
  }

  closeList();
  return html.join("");
}

function MessageBody({ text }: { text: string }) {
  return (
    <div
      className="space-y-1.5 [&_a]:font-semibold [&_a]:text-accent [&_a]:underline [&_a]:underline-offset-2 [&_code]:rounded [&_code]:bg-ink/10 [&_code]:px-1 [&_li]:ml-4 [&_li]:pl-1 [&_ol]:list-decimal [&_p]:leading-relaxed [&_strong]:font-semibold [&_ul]:list-disc"
      dangerouslySetInnerHTML={{ __html: renderMarkdown(text) }}
    />
  );
}

/**
 * Dusty AI chat. Sits in the right column of the hero as a card,
 * then opens full screen when the visitor asks a question.
 */
export default function ChatHero() {
  // Starts empty so the first client render matches the server HTML; the saved
  // session is loaded right after mount to avoid a hydration mismatch.
  const [messages, setMessages] = useState<ChatTurn[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Bring back the session's chat after mount.
  useEffect(() => {
    const stored = readStore();
    setMessages(stored.messages);
    setConversationId(stored.conversationId);
    setReady(true);
  }, []);

  // Keep the session's chat when the visitor leaves the page and comes back.
  useEffect(() => {
    if (!ready) return;
    try {
      sessionStorage.setItem(STORE_KEY, JSON.stringify({ messages, conversationId }));
    } catch {
      // Private mode: no storage, chat still works.
    }
  }, [messages, conversationId, ready]);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, busy, expanded]);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  // Full screen mode: stop the page behind from scrolling.
  useEffect(() => {
    if (!expanded) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [expanded]);

  // Escape closes the full screen chat.
  useEffect(() => {
    if (!expanded) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setExpanded(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [expanded]);

  const open = useCallback(() => {
    setExpanded(true);
    window.requestAnimationFrame(() => inputRef.current?.focus());
  }, []);

  const send = useCallback(
    async (raw: string) => {
      const content = raw.trim();
      if (!content || busy) return;

      // A question opens the chat to full size.
      setExpanded(true);

      const history: ChatTurn[] = [...messages, { role: "user", content }];
      const showAssistant = (text: string) => {
        setMessages([...history, { role: "assistant", content: text }]);
      };

      setMessages([...history, { role: "assistant", content: "" }]);
      setInput("");
      setBusy(true);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: history.slice(-10),
            conversationId,
          }),
          signal: controller.signal,
        });

        if (!res.ok) {
          const data = (await res.json().catch(() => ({}))) as { error?: string };
          showAssistant(data.error || FALLBACK);
          return;
        }

        const id = res.headers.get("x-conversation-id");
        if (id) setConversationId(id);

        const reader = res.body?.getReader();
        if (!reader) {
          showAssistant(FALLBACK);
          return;
        }

        const decoder = new TextDecoder();
        let reply = "";

        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          reply += decoder.decode(value, { stream: true });
          showAssistant(reply);
        }

        showAssistant(reply.trim() ? reply : FALLBACK);
      } catch {
        setMessages((current) => {
          const lastMessage = current[current.length - 1];
          if (lastMessage?.role === "assistant" && lastMessage.content.trim()) return current;
          return [...history, { role: "assistant", content: FALLBACK }];
        });
      } finally {
        abortRef.current = null;
        setBusy(false);
      }
    },
    [busy, conversationId, messages]
  );

  const newChat = () => {
    abortRef.current?.abort();
    setMessages([]);
    setConversationId(null);
    setInput("");
    setBusy(false);
    try {
      sessionStorage.removeItem(STORE_KEY);
    } catch {
      // Nothing to clear.
    }
    inputRef.current?.focus();
  };

  const waiting = busy && messages[messages.length - 1]?.content === "";
  const width = expanded ? "max-w-3xl" : "max-w-2xl";

  return (
    <>
    <div
      role="region"
      aria-label="Chat with Dusty AI"
      className={
        expanded
          ? "fixed inset-0 z-50 flex h-dvh w-full flex-col overflow-hidden bg-cream"
          : "flex h-[520px] max-h-[70vh] min-h-[400px] w-full flex-col overflow-hidden rounded-2xl border border-ink/15 bg-white/70 shadow-[0_24px_70px_-40px_rgba(20,19,17,0.45)] backdrop-blur"
      }
    >
      <div className="flex items-center justify-between gap-3 border-b border-ink/10 bg-white/80 px-4 py-3 sm:px-5">
        <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-accent" />
          Dusty AI
        </p>
        <div className="flex items-center gap-1">
          <span className="hidden text-xs text-ink-soft sm:inline">AI assistant</span>
          <button
            type="button"
            onClick={newChat}
            className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink"
          >
            New chat
          </button>
          <button
            type="button"
            onClick={() => (expanded ? setExpanded(false) : open())}
            aria-label={expanded ? "Minimise chat" : "Open chat full screen"}
            className="ml-1 flex h-8 w-8 items-center justify-center rounded-lg text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink"
          >
            {expanded ? "✕" : "⤢"}
          </button>
        </div>
      </div>

      <div
        ref={listRef}
        aria-live="polite"
        className="flex flex-1 flex-col overflow-y-auto px-4 py-5 sm:px-6"
      >
        <div
          className={
            messages.length === 0
              ? `m-auto w-full ${width} space-y-6`
              : `mx-auto w-full ${width} space-y-4`
          }
        >
          {messages.length === 0 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  Hi there, I&apos;m Dusty
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                  Bilal&apos;s personal AI assistant. Ask me anything about his work,
                  services or how to hire him.
                </p>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {STARTERS.map((question) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() => send(question)}
                    className="rounded-xl border border-ink/15 bg-white/70 px-3.5 py-3 text-left text-sm font-medium transition-colors hover:border-ink hover:bg-white"
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message, index) => (
            <div
              key={index}
              className={
                message.role === "user"
                  ? "ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-ink px-4 py-3 text-sm text-cream"
                  : "mr-auto w-fit max-w-[92%] rounded-2xl rounded-bl-md bg-white px-4 py-3 text-sm shadow-sm"
              }
            >
              {message.role === "assistant" ? (
                message.content ? (
                  <MessageBody text={message.content} />
                ) : (
                  <span className="flex items-center gap-2 py-1" aria-label="Assistant is typing">
                    <span className="flex gap-1">
                      {[0, 1, 2].map((dot) => (
                        <span
                          key={dot}
                          className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-soft motion-reduce:animate-none"
                          style={{ animationDelay: `${dot * 120}ms` }}
                        />
                      ))}
                    </span>
                    <span className="text-xs text-ink-soft">Thinking…</span>
                  </span>
                )
              ) : (
                message.content
              )}
            </div>
          ))}

          {waiting && !messages.some((m) => m.role === "assistant" && m.content) && (
            <p className="sr-only" role="status">
              Assistant is typing
            </p>
          )}
        </div>
      </div>

      <div className="border-t border-ink/10 bg-white/80 px-4 py-3 sm:px-6">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            send(input);
          }}
          className={`mx-auto flex w-full ${width} items-end gap-2`}
        >
          <label className="sr-only" htmlFor="chat-input">
            Your message
          </label>
          <textarea
            id="chat-input"
            ref={inputRef}
            rows={1}
            value={input}
            maxLength={1000}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                send(input);
              }
            }}
            placeholder="Ask me anything…"
            className="max-h-28 min-h-11 flex-1 resize-none rounded-xl border border-ink/20 bg-cream/60 px-3.5 py-2.5 text-sm outline-none focus:border-accent"
          />
          <button
            type="submit"
            disabled={busy || !input.trim()}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ink text-cream transition-transform hover:-translate-y-0.5 disabled:opacity-40 disabled:hover:translate-y-0"
            aria-label="Send message"
          >
            ↑
          </button>
        </form>
        <p
          className={`mx-auto mt-2 w-full ${width} text-[11px] leading-snug text-ink-soft`}
        >
          {NOTICE}
        </p>
      </div>
    </div>

    {/* Floating chat icon — bottom right, hidden while the chat is open */}
    {!expanded && (
      <div className="fixed bottom-5 right-5 z-40 flex items-center gap-3 sm:bottom-6 sm:right-6">
        <button
          type="button"
          onClick={open}
          aria-label="Open chat with Dusty AI"
          className="group flex items-center gap-3 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        >
          <span className="hidden rounded-full border border-white/10 bg-ink px-4 py-2 text-sm font-semibold text-cream shadow-[0_12px_30px_-12px_rgba(20,19,17,0.6)] transition-all duration-300 group-hover:-translate-x-1 group-hover:bg-ink/90 sm:flex sm:items-center sm:gap-2">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75 motion-reduce:animate-none" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            Chat with Dusty
          </span>
          <span className="relative flex h-16 w-16 items-center justify-center sm:h-[68px] sm:w-[68px]">
            <span
              aria-hidden
              className="absolute inset-0 rounded-full bg-accent/50 animate-[chat-ring_2.2s_ease-out_infinite] motion-reduce:animate-none"
            />
            <span className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full border-2 border-accent bg-white shadow-[0_18px_40px_-14px_rgba(20,19,17,0.65)] transition-transform duration-300 group-hover:scale-105 animate-[chat-float_3s_ease-in-out_infinite] motion-reduce:animate-none">
              <img
                src="/dusty-chat.gif"
                alt=""
                width={68}
                height={68}
                className="h-full w-full scale-110 object-cover"
              />
            </span>
          </span>
        </button>
      </div>
    )}
    </>
  );
}
