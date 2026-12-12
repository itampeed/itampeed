import type { LeadInput } from "./store";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Emails Bilal about a new lead through Resend (plain fetch, no dependency).
 * Silently skips when the email env vars are missing or Resend fails — a lost
 * email must never break the chat.
 */
export async function sendLeadNotification(
  lead: LeadInput,
  conversation: string
): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.LEAD_NOTIFY_EMAIL;
  if (!apiKey || !to) {
    console.warn("[chat] RESEND_API_KEY or LEAD_NOTIFY_EMAIL missing — lead not emailed");
    return;
  }

  const from = process.env.LEAD_FROM_EMAIL || "onboarding@resend.dev";
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/+$/, "");
  const adminLink = siteUrl ? `${siteUrl}/admin/chats` : "/admin/chats";

  const rows: [string, string | null][] = [
    ["Name", lead.name],
    ["Contact", lead.contact],
    ["Project", lead.projectSummary],
    ["Budget", lead.budget],
    ["Timeline", lead.timeline],
  ];

  const html = `
    <h2>New lead from the portfolio chatbot</h2>
    <table cellpadding="6" style="border-collapse:collapse">
      ${rows
        .map(
          ([label, value]) =>
            `<tr><td style="font-weight:600">${label}</td><td>${
              value ? escapeHtml(value) : "—"
            }</td></tr>`
        )
        .join("")}
    </table>
    <p><a href="${adminLink}">Open chats and leads</a></p>
    <h3>Transcript</h3>
    <pre style="white-space:pre-wrap;font-family:inherit">${
      conversation ? escapeHtml(conversation) : "No transcript saved."
    }</pre>
  `;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: `New chatbot lead: ${lead.name || lead.contact}`,
        html,
      }),
    });

    if (!res.ok) console.error("[chat] Resend responded with", res.status);
  } catch (err) {
    console.error("[chat] Resend request failed:", err instanceof Error ? err.message : err);
  }
}
