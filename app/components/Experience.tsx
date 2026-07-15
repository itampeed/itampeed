import { education, experience } from "@/app/data";

export default function Experience() {
  return (
    <section id="experience" className="bg-white py-20">
      <div className="mx-auto max-w-6xl px-5">
        <p className="eyebrow">Resume</p>
        <h2 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
          Where I&apos;ve <span className="dot-letter">w</span>orked
        </h2>

        <div className="mt-12 grid gap-12 lg:grid-cols-[2fr_1fr]">
          <ol className="space-y-0 border-l-2 border-ink/10">
            {experience.map((job) => (
              <li key={job.company} className="relative pb-10 pl-8 last:pb-0">
                <span className="absolute -left-[9px] top-1.5 h-4 w-4 rounded-full border-4 border-white bg-accent" />
                <p className="text-sm font-semibold uppercase tracking-widest text-accent">
                  {job.period}
                </p>
                <h3 className="mt-1 text-xl font-bold">{job.company}</h3>
                <p className="font-medium text-ink-soft">{job.role}</p>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-soft">
                  {job.description}
                </p>
              </li>
            ))}
          </ol>

          <div>
            <div className="rounded-2xl bg-card p-8">
              <p className="text-sm font-semibold uppercase tracking-widest text-accent">
                Education
              </p>
              <h3 className="mt-3 text-xl font-bold">{education.degree}</h3>
              <p className="mt-1 text-ink-soft">{education.school}</p>
            </div>

            <div className="mt-5 rounded-2xl bg-night p-8 text-cream">
              <p className="text-sm font-semibold uppercase tracking-widest text-accent">
                Also, always
              </p>
              <h3 className="mt-3 text-xl font-bold">Freelancing on Fiverr</h3>
              <p className="mt-1 text-cream/70">
                Running client projects in parallel with every role — from my
                first internship to today.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
