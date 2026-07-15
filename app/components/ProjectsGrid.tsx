"use client";

import { useMemo, useState } from "react";
import type { Project } from "@/app/data";
import ProjectCard from "./ProjectCard";

export default function ProjectsGrid({ projects }: { projects: Project[] }) {
  const categories = useMemo(() => {
    const unique = new Set<string>();
    projects.forEach((p) => {
      if (p.category) unique.add(p.category);
    });
    return ["All", ...unique];
  }, [projects]);

  const [active, setActive] = useState("All");

  const visible =
    active === "All"
      ? projects
      : projects.filter((p) => p.category === active);

  return (
    <div>
      <div className="flex flex-wrap justify-center gap-3">
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setActive(category)}
            className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
              active === category
                ? "bg-ink text-cream"
                : "border border-ink/20 bg-white/50 hover:border-ink"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="mt-12 grid gap-10 sm:grid-cols-2">
        {visible.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>

      {visible.length === 0 && (
        <p className="mt-12 text-center text-ink-soft">
          No projects in this category yet.
        </p>
      )}
    </div>
  );
}
