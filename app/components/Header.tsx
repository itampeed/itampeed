import Link from "next/link";
import { profile } from "@/app/data";
import { ArrowUpRight } from "./icons";

const nav = [
  { label: "Services", href: "#services" },
  { label: "About", href: "#about" },
  { label: "Experience", href: "#experience" },
  { label: "Projects", href: "#work" },
];

export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-ink/10 bg-cream/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold uppercase tracking-wide">
          <span className="inline-block h-3 w-3 rounded-full bg-accent" />
          {profile.brand}
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-medium md:flex">
          {nav.map((item) => (
            <a key={item.href} href={item.href} className="transition-colors hover:text-accent">
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <a
            href="#contact"
            className="inline-flex items-center gap-2 rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-cream transition-transform hover:-translate-y-0.5"
          >
            Let&apos;s Talk
            <ArrowUpRight />
          </a>
        </div>
      </div>
    </header>
  );
}
