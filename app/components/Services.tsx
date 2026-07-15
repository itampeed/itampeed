import { profile, services } from "@/app/data";
import {
  ArrowUpRight,
  BoltIcon,
  BotIcon,
  BrainIcon,
  ChartIcon,
  DatabaseIcon,
  GlobeIcon,
  PhoneIcon,
  SparkIcon,
} from "./icons";

const iconMap = {
  phone: PhoneIcon,
  globe: GlobeIcon,
  spark: SparkIcon,
  bolt: BoltIcon,
  brain: BrainIcon,
  bot: BotIcon,
  chart: ChartIcon,
  database: DatabaseIcon,
} as const;

export default function Services() {
  return (
    <section id="services" className="bg-white py-20">
      <div className="mx-auto max-w-6xl px-5">
        <p className="eyebrow">Services</p>
        <h2 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
          What I <span className="dot-letter">d</span>o
        </h2>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => {
            const Icon = iconMap[service.icon as keyof typeof iconMap];
            return (
              <div
                key={service.title}
                className="group flex flex-col rounded-2xl bg-card p-6 transition-transform hover:-translate-y-1"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-sm">
                  {Icon && <Icon />}
                </span>
                <h3 className="mt-6 text-xl font-semibold leading-snug">
                  {service.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-soft">
                  {service.description}
                </p>
                <span className="mt-4 inline-flex text-ink-soft transition-colors group-hover:text-accent">
                  <ArrowUpRight />
                </span>
              </div>
            );
          })}

          {/* Say hello card */}
          <a
            href={`mailto:${profile.email}`}
            className="group flex flex-col justify-between rounded-2xl bg-night p-6 text-cream transition-transform hover:-translate-y-1"
          >
            <span className="ml-auto text-accent">
              <ArrowUpRight className="h-8 w-8" />
            </span>
            <div className="mt-16">
              <p className="text-sm font-semibold uppercase tracking-widest text-accent">
                Say hello!
              </p>
              <p className="mt-2 break-all text-lg font-semibold">
                {profile.email}
              </p>
            </div>
          </a>
        </div>
      </div>
    </section>
  );
}
