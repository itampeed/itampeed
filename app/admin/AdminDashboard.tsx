"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Project } from "@/app/data";

type AdminProject = Project & { sort_order: number | null };

const emptyForm = {
  title: "",
  category: "",
  description: "",
  live_url: "",
  tags: "",
  sort_order: "0",
};

export default function AdminDashboard() {
  const router = useRouter();
  const [projects, setProjects] = useState<AdminProject[]>([]);
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/projects");
    if (res.ok) {
      const data = await res.json();
      setConfigured(data.configured);
      setProjects(data.projects);
    } else if (res.status === 401) {
      router.refresh();
    }
    setLoading(false);
  }, [router]);

  useEffect(() => {
    load();
  }, [load]);

  const set = (key: keyof typeof emptyForm) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    try {
      // 1. Upload each selected image, collect public URLs
      const image_urls: string[] = [];
      for (const file of files) {
        setMessage(`Uploading ${file.name}…`);
        const fd = new FormData();
        fd.append("file", file);
        const up = await fetch("/api/admin/upload", { method: "POST", body: fd });
        const upData = await up.json();
        if (!up.ok) throw new Error(upData.error || `Upload failed: ${file.name}`);
        image_urls.push(upData.url);
      }

      // 2. Create the project row
      setMessage("Saving project…");
      const res = await fetch("/api/admin/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          category: form.category,
          description: form.description,
          live_url: form.live_url,
          tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
          sort_order: parseInt(form.sort_order, 10) || 0,
          image_urls,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save project");

      setForm(emptyForm);
      setFiles([]);
      const input = document.getElementById("image-input") as HTMLInputElement | null;
      if (input) input.value = "";
      setMessage("Project added ✔");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setMessage("");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (project: AdminProject) => {
    if (!window.confirm(`Delete "${project.title}"? This cannot be undone.`)) return;
    const res = await fetch(`/api/admin/projects/${project.id}`, { method: "DELETE" });
    if (res.ok) {
      setProjects(projects.filter((p) => p.id !== project.id));
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Failed to delete");
    }
  };

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  };

  const inputCls =
    "mt-1.5 w-full rounded-lg border border-ink/20 bg-white px-3.5 py-2.5 font-normal outline-none focus:border-accent";

  return (
    <main className="min-h-screen bg-cream pb-20">
      <header className="border-b border-ink/10 bg-cream/85">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
          <p className="flex items-center gap-2 text-lg font-bold uppercase tracking-wide">
            <span className="inline-block h-3 w-3 rounded-full bg-accent" />
            itampeed · dashboard
          </p>
          <div className="flex items-center gap-4">
            <a href="/admin/chats" className="text-sm font-semibold hover:text-accent">
              Chats &amp; leads →
            </a>
            <a href="/portfolio" className="text-sm font-semibold hover:text-accent">
              View site →
            </a>
            <button
              type="button"
              onClick={logout}
              className="rounded-lg border border-ink/20 px-4 py-2 text-sm font-semibold transition hover:border-ink"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-5">
        {!configured && !loading && (
          <div className="mt-8 rounded-2xl border border-accent bg-accent/10 p-6">
            <p className="font-bold">Supabase is not connected yet</p>
            <p className="mt-1 text-sm text-ink-soft">
              Add <code>NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
              <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> and{" "}
              <code>SUPABASE_SERVICE_ROLE_KEY</code> to <code>.env.local</code>,
              create the <code>projects</code> table and the{" "}
              <code>project-images</code> bucket (SQL in the README), then restart
              the server.
            </p>
          </div>
        )}

        {/* Add project */}
        <section className="mt-8 rounded-2xl bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-2xl font-bold">Add a project</h1>
          <form onSubmit={submit} className="mt-6 grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold">
              Title *
              <input type="text" required value={form.title} onChange={set("title")} className={inputCls} />
            </label>
            <label className="block text-sm font-semibold">
              Category
              <input
                type="text"
                value={form.category}
                onChange={set("category")}
                placeholder="Web / Mobile / AI / Freelance"
                className={inputCls}
              />
            </label>
            <label className="block text-sm font-semibold sm:col-span-2">
              Description
              <textarea value={form.description} onChange={set("description")} rows={3} className={inputCls} />
            </label>
            <label className="block text-sm font-semibold">
              Live URL
              <input
                type="url"
                value={form.live_url}
                onChange={set("live_url")}
                placeholder="https://…"
                className={inputCls}
              />
            </label>
            <label className="block text-sm font-semibold">
              Tags (comma separated)
              <input
                type="text"
                value={form.tags}
                onChange={set("tags")}
                placeholder="Next.js, Supabase, AI"
                className={inputCls}
              />
            </label>
            <label className="block text-sm font-semibold">
              Sort order (lower shows first)
              <input type="number" value={form.sort_order} onChange={set("sort_order")} className={inputCls} />
            </label>
            <label className="block text-sm font-semibold">
              Images (you can select several)
              <input
                id="image-input"
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
                className={`${inputCls} file:mr-3 file:rounded-md file:border-0 file:bg-ink file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-cream`}
              />
            </label>

            {files.length > 0 && (
              <p className="text-sm text-ink-soft sm:col-span-2">
                {files.length} image{files.length > 1 ? "s" : ""} selected:{" "}
                {files.map((f) => f.name).join(", ")}
              </p>
            )}

            {error && <p className="text-sm font-medium text-red-600 sm:col-span-2">{error}</p>}
            {message && <p className="text-sm font-medium text-ink-soft sm:col-span-2">{message}</p>}

            <button
              type="submit"
              disabled={busy || !configured}
              className="rounded-lg bg-ink px-6 py-3 font-semibold text-cream transition hover:-translate-y-0.5 disabled:opacity-50 sm:col-span-2"
            >
              {busy ? "Saving…" : "Add project"}
            </button>
          </form>
        </section>

        {/* Existing projects */}
        <section className="mt-8">
          <h2 className="text-xl font-bold">
            Projects {!loading && configured && `(${projects.length})`}
          </h2>
          {loading ? (
            <p className="mt-4 text-ink-soft">Loading…</p>
          ) : projects.length === 0 ? (
            <p className="mt-4 text-ink-soft">
              {configured ? "No projects yet — add your first one above." : "—"}
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {projects.map((project) => (
                <li
                  key={project.id}
                  className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm"
                >
                  <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-night">
                    {project.image_urls?.[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={project.image_urls[0]}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xl font-bold text-cream/20">
                        {project.title.charAt(0)}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">{project.title}</p>
                    <p className="truncate text-sm text-ink-soft">
                      {[project.category, `${project.image_urls?.length ?? 0} image(s)`, project.live_url]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(project)}
                    className="shrink-0 rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
