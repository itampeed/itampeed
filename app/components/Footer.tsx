import { profile } from "@/app/data";
import {
  ArrowUpRight,
  FiverrIcon,
  LinkedInIcon,
  MailIcon,
  WhatsAppIcon,
} from "./icons";

export default function Footer() {
  return (
    <footer id="contact" className="bg-night pt-20 text-cream">
      <div className="mx-auto max-w-6xl px-5">
        <div className="grid gap-10 lg:grid-cols-[1fr_1fr_1fr]">
          <div>
            <h2 className="text-4xl font-bold leading-tight tracking-tight">
              <span className="dot-letter">L</span>et&apos;s work
              <br />
              together
            </h2>
            <p className="mt-6 flex items-center gap-4 font-medium text-cream/70">
              Based in {profile.location}
              <span className="h-5 w-px bg-cream/20" />
              <a
                href={profile.socials.linkedin}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="text-cream transition-colors hover:text-accent"
              >
                <LinkedInIcon />
              </a>
              <a
                href={profile.socials.fiverr}
                target="_blank"
                rel="noreferrer"
                aria-label="Fiverr"
                className="text-cream transition-colors hover:text-accent"
              >
                <FiverrIcon />
              </a>
              <a
                href={profile.socials.whatsapp}
                target="_blank"
                rel="noreferrer"
                aria-label={`WhatsApp ${profile.whatsapp}`}
                className="text-cream transition-colors hover:text-accent"
              >
                <WhatsAppIcon />
              </a>
              <a
                href={`mailto:${profile.email}`}
                aria-label={`Email ${profile.email}`}
                className="text-cream transition-colors hover:text-accent"
              >
                <MailIcon />
              </a>
            </p>
          </div>

          <a
            href={`mailto:${profile.email}`}
            className="group flex flex-col justify-between gap-10 rounded-2xl border border-cream/15 p-6 transition-colors hover:border-accent"
          >
            <p className="font-medium text-cream/80">
              Have a project in mind? Drop me a line.
            </p>
            <p className="flex items-center justify-between gap-3 font-semibold text-accent">
              <span className="break-all">{profile.email}</span>
              <ArrowUpRight className="h-5 w-5 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </p>
          </a>

          <a
            href={profile.socials.fiverr}
            target="_blank"
            rel="noreferrer"
            className="group flex flex-col justify-between gap-10 rounded-2xl border border-cream/15 p-6 transition-colors hover:border-accent"
          >
            <p className="font-medium text-cream/80">
              Prefer to hire through a platform?
            </p>
            <p className="flex items-center justify-between gap-3 font-semibold text-accent">
              <span>fiverr.com/itampeed</span>
              <ArrowUpRight className="h-5 w-5 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </p>
          </a>
        </div>

        <p
          className="mt-16 select-none text-center uppercase leading-none text-cream"
          style={{
            fontFamily: "var(--font-archivo)",
            fontSize: "clamp(2.8rem, 12.5vw, 10rem)",
            letterSpacing: "0.02em",
          }}
        >
          {profile.brand}
        </p>
      </div>

      <div className="mt-10 border-t border-cream/10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-sm text-cream/60">
          <p>
            © {new Date().getFullYear()} {profile.fullName}. All rights reserved.
          </p>
          <a href="#top" className="transition-colors hover:text-accent">
            Back to Top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
