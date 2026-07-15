import { techStack } from "@/app/data";

export default function TechMarquee() {
  // Two copies back-to-back; the animation shifts by -50% so the loop is seamless
  const items = [...techStack, ...techStack];

  return (
    <section aria-label="Tech stack" className="overflow-hidden bg-night py-7">
      <div className="flex w-max animate-[marquee_40s_linear_infinite] items-center whitespace-nowrap">
        {items.map((tech, i) => (
          <span
            key={i}
            className="flex items-center text-2xl font-bold text-cream"
          >
            <span className="px-6">{tech}</span>
            <span aria-hidden className="text-accent">
              ✦
            </span>
          </span>
        ))}
      </div>
    </section>
  );
}
