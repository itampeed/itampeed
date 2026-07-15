"use client";

import { useRef, useState } from "react";
import type { Project } from "@/app/data";
import ProjectCard from "./ProjectCard";

export default function WorkSlider({ projects }: { projects: Project[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const updateEdges = () => {
    const el = trackRef.current;
    if (!el) return;
    setAtStart(el.scrollLeft <= 8);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 8);
  };

  const slide = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-slide]");
    const step = card ? card.offsetWidth + 24 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  return (
    <div className="relative">
      <div
        ref={trackRef}
        onScroll={updateEdges}
        className="flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {projects.map((project) => (
          <div
            key={project.id}
            data-slide
            className="w-[85%] shrink-0 snap-start sm:w-[55%] lg:w-[42%]"
          >
            <ProjectCard project={project} />
          </div>
        ))}
      </div>

      <div className="mt-6 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => slide(-1)}
          disabled={atStart}
          aria-label="Previous project"
          className="flex h-12 w-12 items-center justify-center rounded-full border border-ink/20 bg-white/60 text-xl transition enabled:hover:-translate-y-0.5 enabled:hover:border-ink disabled:opacity-30"
        >
          ←
        </button>
        <button
          type="button"
          onClick={() => slide(1)}
          disabled={atEnd}
          aria-label="Next project"
          className="flex h-12 w-12 items-center justify-center rounded-full border border-ink/20 bg-white/60 text-xl transition enabled:hover:-translate-y-0.5 enabled:hover:border-ink disabled:opacity-30"
        >
          →
        </button>
      </div>
    </div>
  );
}
