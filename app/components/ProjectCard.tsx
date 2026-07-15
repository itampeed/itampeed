"use client";

import { useEffect, useState } from "react";
import type { Project } from "@/app/data";
import { ArrowUpRight } from "./icons";
import ImageSlider from "./ImageSlider";

export default function ProjectCard({ project }: { project: Project }) {
  const [open, setOpen] = useState(false);
  const images = project.image_urls?.filter(Boolean) ?? [];

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <article
        role="button"
        tabIndex={0}
        aria-label={`Open details for ${project.title}`}
        onClick={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className="group h-full cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-night">
          {images.length > 0 ? (
            <ImageSlider images={images} alt={project.title} />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-6xl font-bold text-cream/10">
              {project.title.charAt(0)}
            </div>
          )}
          {project.category && (
            <span className="absolute left-4 top-4 rounded-full bg-cream px-3 py-1 text-xs font-semibold uppercase tracking-wider text-ink">
              {project.category}
            </span>
          )}
        </div>

        <div className="mt-4 flex items-start justify-between gap-4">
          <div>
            <h3 className="text-xl font-bold sm:text-2xl">{project.title}</h3>
            {project.tags && project.tags.length > 0 && (
              <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-ink-soft">
                {project.tags.join(" · ")}
              </p>
            )}
          </div>
          <span className="mt-1 shrink-0 transition-colors group-hover:text-accent">
            <ArrowUpRight className="h-6 w-6" />
          </span>
        </div>
      </article>

      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={project.title}
        >
          {/* Backdrop */}
          <button
            type="button"
            aria-label="Close"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-night/80 backdrop-blur-sm"
          />

          <div className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-cream shadow-2xl">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-night text-cream transition-transform hover:scale-105"
            >
              ✕
            </button>

            <div className="group relative aspect-[16/10] overflow-hidden rounded-t-2xl bg-night">
              {images.length > 0 ? (
                <ImageSlider images={images} alt={project.title} />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-7xl font-bold text-cream/10">
                  {project.title.charAt(0)}
                </div>
              )}
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="text-2xl font-bold sm:text-3xl">{project.title}</h3>
                {project.category && (
                  <span className="rounded-full bg-ink px-3 py-1 text-xs font-semibold uppercase tracking-wider text-cream">
                    {project.category}
                  </span>
                )}
              </div>

              {project.description && (
                <p className="mt-4 leading-relaxed text-ink-soft">
                  {project.description}
                </p>
              )}

              {project.tags && project.tags.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-ink/15 bg-white/60 px-3 py-1 text-xs font-semibold"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {project.live_url && (
                <a
                  href={project.live_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-6 inline-flex items-center gap-2 rounded-lg bg-ink px-6 py-3 font-semibold text-cream transition-transform hover:-translate-y-0.5"
                >
                  Visit Live Project <ArrowUpRight />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
