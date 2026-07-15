import { profile } from "@/app/data";

export default function About() {
  return (
    <section id="about" className="bg-cream py-20">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 md:grid-cols-2">
        <div>
          <p className="eyebrow">About</p>
          <h2 className="mt-2 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            <span className="dot-letter">A</span>ll my details,
            <br />
            right here…
          </h2>

          <div className="mt-10 grid grid-cols-3 gap-6">
            {profile.stats.map((stat) => (
              <div key={stat.label}>
                <p className="text-3xl font-bold sm:text-4xl">{stat.value}</p>
                <p className="mt-1 text-sm text-ink-soft">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-2xl font-bold">Based in {profile.location}</h3>
          <p className="mt-4 leading-relaxed text-ink-soft">{profile.intro}</p>
          <p className="mt-4 leading-relaxed text-ink-soft">{profile.introMore}</p>

          <dl className="mt-8 space-y-3 border-t border-ink/10 pt-6">
            {profile.details.map((detail) => (
              <div key={detail.label} className="flex flex-wrap gap-x-6 gap-y-1">
                <dt className="w-28 shrink-0 text-sm text-ink-soft">{detail.label}</dt>
                <dd className="font-semibold">{detail.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
