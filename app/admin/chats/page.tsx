import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAuthed } from "@/lib/adminAuth";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Chats — itampeed",
  robots: { index: false, follow: false },
};

type Lead = {
  id: string;
  created_at: string;
  name: string | null;
  contact: string;
  project_summary: string | null;
  budget: string | null;
  timeline: string | null;
};

type Conversation = {
  id: string;
  created_at: string;
  ip_hash: string | null;
  messages: { role: string; content: string }[];
};

function when(iso: string) {
  return new Date(iso).toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default async function ChatsPage() {
  if (!(await isAuthed())) redirect("/admin");

  const supabase = getSupabaseAdmin();

  const leads = supabase
    ? (((await supabase
        .from("leads")
        .select("id, created_at, name, contact, project_summary, budget, timeline")
        .order("created_at", { ascending: false })
        .limit(50)).data ?? []) as unknown as Lead[])
    : [];

  const conversations = supabase
    ? (((await supabase
        .from("conversations")
        .select("id, created_at, ip_hash, messages(role, content)")
        .order("created_at", { ascending: false })
        .order("created_at", { referencedTable: "messages", ascending: true })
        .limit(20)).data ?? []) as unknown as Conversation[])
    : [];

  return (
    <main className="min-h-screen bg-cream pb-20">
      <header className="border-b border-ink/10 bg-cream/85">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
          <p className="flex items-center gap-2 text-lg font-bold uppercase tracking-wide">
            <span className="inline-block h-3 w-3 rounded-full bg-accent" />
            itampeed · chats
          </p>
          <Link href="/admin" className="text-sm font-semibold hover:text-accent">
            ← Dashboard
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-5">
        {!supabase && (
          <p className="mt-8 rounded-2xl border border-accent bg-accent/10 p-6 text-sm">
            Supabase is not configured, so there is nothing to show.
          </p>
        )}

        <section className="mt-8">
          <h1 className="text-2xl font-bold">Leads ({leads.length})</h1>
          {leads.length === 0 ? (
            <p className="mt-3 text-ink-soft">No leads yet.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {leads.map((lead) => (
                <li key={lead.id} className="rounded-2xl bg-white p-5 shadow-sm">
                  <p className="font-bold">
                    {lead.name || "Unnamed visitor"}{" "}
                    <span className="font-normal text-ink-soft">· {when(lead.created_at)}</span>
                  </p>
                  <p className="mt-1 font-medium">{lead.contact}</p>
                  {lead.project_summary && (
                    <p className="mt-2 text-sm text-ink-soft">{lead.project_summary}</p>
                  )}
                  <p className="mt-2 text-xs uppercase tracking-wider text-ink-soft">
                    {[lead.budget && `Budget: ${lead.budget}`, lead.timeline && `Timeline: ${lead.timeline}`]
                      .filter(Boolean)
                      .join(" · ") || "No budget or timeline given"}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-12">
          <h2 className="text-2xl font-bold">Recent conversations ({conversations.length})</h2>
          {conversations.length === 0 ? (
            <p className="mt-3 text-ink-soft">No conversations yet.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {conversations.map((conversation) => (
                <li key={conversation.id} className="rounded-2xl bg-white p-5 shadow-sm">
                  <details>
                    <summary className="cursor-pointer font-bold">
                      {when(conversation.created_at)}{" "}
                      <span className="font-normal text-ink-soft">
                        · {conversation.messages.length} message(s)
                      </span>
                    </summary>
                    <div className="mt-4 space-y-3 border-t border-ink/10 pt-4">
                      {conversation.messages.map((message, index) => (
                        <p key={index} className="text-sm leading-relaxed">
                          <span className="font-semibold uppercase tracking-wider text-ink-soft">
                            {message.role === "user" ? "Visitor" : "AI"}:
                          </span>{" "}
                          {message.content}
                        </p>
                      ))}
                      <p className="text-xs text-ink-soft">
                        IP hash: {conversation.ip_hash?.slice(0, 16) ?? "—"}…
                      </p>
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
