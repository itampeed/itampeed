import { createHash, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

// Override these in .env.local (ADMIN_USERNAME / ADMIN_PASSWORD)
// before deploying anywhere public.
const ADMIN_USER = process.env.ADMIN_USERNAME || "Admin";
const ADMIN_PASS = process.env.ADMIN_PASSWORD || "admin@1235";

export const SESSION_COOKIE = "admin_session";

export function sessionToken(): string {
  return createHash("sha256")
    .update(`${ADMIN_USER}:${ADMIN_PASS}:itampeed-admin-v1`)
    .digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function validCredentials(username: string, password: string): boolean {
  return safeEqual(username, ADMIN_USER) && safeEqual(password, ADMIN_PASS);
}

export async function isAuthed(): Promise<boolean> {
  const store = await cookies();
  const value = store.get(SESSION_COOKIE)?.value;
  return !!value && safeEqual(value, sessionToken());
}
