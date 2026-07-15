import Link from "next/link";
import { getProjects } from "@/lib/projects";
import { ArrowUpRight } from "./icons";
import WorkSlider from "./WorkSlider";

export default async function Portfolio() {
  const { projects, live } = await getProjects();

  return (
    <section id="work" className="bg-cream-deep py-20">
      <div className="mx-auto max-w-6xl px-5">
        <div className="text-center">
          <p className="eyebrow">Portfolio</p>
          <h2 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
            My recent <span className="dot-letter">w</span>ork
          </h2>
          {!live && (
            <p className="mx-auto mt-3 max-w-md text-sm text-ink-soft">
              Sample projects shown — connect Supabase to load the real ones
              (see README).
            </p>
          )}
        </div>

        <div className="mt-12">
          <WorkSlider projects={projects} />
        </div>

        <div className="mt-8 flex justify-center">
          <Link
            href="/portfolio"
            className="inline-flex w-full max-w-xl items-center justify-center gap-2 rounded-xl bg-ink px-6 py-4 font-semibold text-cream transition-transform hover:-translate-y-0.5"
          >
            View All Projects <ArrowUpRight />
          </Link>
        </div>
      </div>
    </section>
  );
}
