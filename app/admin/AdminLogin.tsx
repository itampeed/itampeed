"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLogin() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    setBusy(false);
    if (res.ok) {
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Login failed");
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-cream px-5">
      <form
        onSubmit={submit}
        className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-sm"
      >
        <p className="flex items-center gap-2 text-lg font-bold uppercase tracking-wide">
          <span className="inline-block h-3 w-3 rounded-full bg-accent" />
          itampeed
        </p>
        <h1 className="mt-4 text-2xl font-bold">Dashboard login</h1>

        <label className="mt-6 block text-sm font-semibold">
          Username
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            className="mt-1.5 w-full rounded-lg border border-ink/20 bg-cream/40 px-3.5 py-2.5 font-normal outline-none focus:border-accent"
          />
        </label>

        <label className="mt-4 block text-sm font-semibold">
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            className="mt-1.5 w-full rounded-lg border border-ink/20 bg-cream/40 px-3.5 py-2.5 font-normal outline-none focus:border-accent"
          />
        </label>

        {error && <p className="mt-4 text-sm font-medium text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={busy}
          className="mt-6 w-full rounded-lg bg-ink py-3 font-semibold text-cream transition hover:-translate-y-0.5 disabled:opacity-50"
        >
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}
