import type { Metadata } from "next";
import Link from "next/link";
import { getProjects } from "@/lib/projects";
import Header from "../components/Header";
import Footer from "../components/Footer";
import ProjectsGrid from "../components/ProjectsGrid";

// Re-fetch Supabase projects at most once a minute
export const revalidate = 60;

export const metadata: Metadata = {
  title: "Portfolio — M. Bilal",
  description:
    "Projects by Muhammad Bilal Safdar (itampeed) — web, mobile and AI work with live URLs.",
};

export default async function PortfolioPage() {
  const { projects, live } = await getProjects();

  return (
    <>
      <Header />
      <main className="bg-cream">
        <section className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
          <div className="text-center">
            <p className="eyebrow">Portfolio</p>
            <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-6xl">
              All my <span className="dot-letter">w</span>ork
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-ink-soft">
              Web, mobile and AI projects — filter by type to explore.
            </p>
            {!live && (
              <p className="mx-auto mt-2 max-w-md text-sm text-ink-soft">
                Sample projects shown — connect Supabase to load the real ones
                (see README).
              </p>
            )}
          </div>

          <div className="mt-12">
            <ProjectsGrid projects={projects} />
          </div>

          <div className="mt-16 text-center">
            <Link
              href="/"
              className="font-semibold underline decoration-accent decoration-2 underline-offset-4 transition-colors hover:text-accent"
            >
              ← Back to home
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
