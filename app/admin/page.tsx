import type { Metadata } from "next";
import { isAuthed } from "@/lib/adminAuth";
import AdminLogin from "./AdminLogin";
import AdminDashboard from "./AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard — itampeed",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const authed = await isAuthed();
  return authed ? <AdminDashboard /> : <AdminLogin />;
}
