import { profile } from "@/app/data";
import ChatHero from "./ChatHero";
import {
  ArrowUpRight,
  FiverrIcon,
  LinkedInIcon,
  MailIcon,
  WhatsAppIcon,
} from "./icons";

export default function Hero() {
  return (
    <section id="top" className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-6 md:grid-cols-2 md:pt-10">
      {/* Left — intro */}
      <div>
        <p className="flex items-center gap-3 text-lg font-medium">
          <span className="inline-block h-px w-10 bg-ink" />
          Hello, I&apos;m <span aria-hidden>✌️</span>
        </p>

        <h1 className="mt-4 text-[clamp(3.2rem,9vw,6.5rem)] font-bold leading-[0.95] tracking-tight">
          <span className="dot-letter">M</span>. Bilal
        </h1>

        <p className="mt-6 text-lg font-medium text-ink-soft">
          {profile.role} | {profile.tagline} — Based in {profile.location}
        </p>

        <div className="mt-8 flex flex-wrap gap-4">
          <a
            href="#contact"
            className="inline-flex items-center gap-2 rounded-lg bg-ink px-6 py-3.5 font-semibold text-cream transition-transform hover:-translate-y-0.5"
          >
            Let&apos;s Talk <ArrowUpRight />
          </a>
          <a
            href="#work"
            className="inline-flex items-center gap-2 rounded-lg border border-ink/25 bg-white/40 px-6 py-3.5 font-semibold transition-transform hover:-translate-y-0.5"
          >
            My Work <ArrowUpRight />
          </a>
        </div>

        <div className="mt-12 flex flex-wrap items-center gap-6">
          <p>
            <span className="text-3xl font-bold">3+</span>{" "}
            <span className="text-ink-soft">years shipping products</span>
          </p>
          <span className="hidden h-6 w-px bg-ink/20 sm:block" />
          <div className="flex items-center gap-4">
            <a
              href={profile.socials.linkedin}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="transition-colors hover:text-accent"
            >
              <LinkedInIcon />
            </a>
            <a
              href={profile.socials.fiverr}
              target="_blank"
              rel="noreferrer"
              aria-label="Fiverr"
              className="transition-colors hover:text-accent"
            >
              <FiverrIcon />
            </a>
            <a
              href={profile.socials.whatsapp}
              target="_blank"
              rel="noreferrer"
              aria-label={`WhatsApp ${profile.whatsapp}`}
              className="transition-colors hover:text-accent"
            >
              <WhatsAppIcon />
            </a>
            <a
              href={`mailto:${profile.email}`}
              aria-label={`Email ${profile.email}`}
              className="transition-colors hover:text-accent"
            >
              <MailIcon />
            </a>
          </div>
        </div>
      </div>

      {/* Right — Dusty AI chat */}
      <div className="relative mx-auto w-full max-w-lg lg:max-w-xl">
        <ChatHero />
      </div>
    </section>
  );
}
