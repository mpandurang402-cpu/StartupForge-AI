import Link from "next/link";
import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { BrandMark } from "@/components/brand/brand-mark";

const promises = [
  "Market research and competitor mapping",
  "A scored reality check on your idea",
  "PRD, architecture and a launch roadmap",
];

interface AuthShellProps {
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
}

/** Presentation wrapper shared by sign-in and sign-up. Holds no auth logic. */
export function AuthShell({ title, description, children, footer }: AuthShellProps) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] bg-background">
      {/* Brand panel */}
      <aside className="relative hidden overflow-hidden bg-forge text-forge-foreground lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        <div aria-hidden="true" className="forge-grid pointer-events-none absolute inset-0 text-white [mask-image:radial-gradient(ellipse_80%_70%_at_30%_20%,#000_10%,transparent_75%)]" />
        <div aria-hidden="true" className="float-slow pointer-events-none absolute -right-24 top-1/3 h-96 w-96 rounded-full bg-emerald-500/25 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-amber-400/10 blur-3xl" />

        <Link href="/" className="relative flex w-fit items-center gap-2.5 rounded-lg" aria-label="StartupForge AI — home">
          <BrandMark />
          <span className="text-lg font-semibold tracking-tight">StartupForge <span className="text-forge-foreground/60 font-medium">AI</span></span>
        </Link>

        <div className="relative max-w-md">
          <h2 className="font-display text-5xl leading-[1.05] tracking-tight xl:text-6xl">Your AI co‑founder, on call.</h2>
          <ul className="mt-10 space-y-4">
            {promises.map((item, i) => (
              <li key={item} className="forge-rise flex items-start gap-3 text-forge-foreground/80" style={{ ["--i" as string]: i + 2 }}>
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300">
                  <Check className="h-3 w-3" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-forge-foreground/50">From idea to MVP blueprint in minutes.</p>
      </aside>

      {/* Form column */}
      <main className="relative flex min-h-screen items-center justify-center px-4 py-10 sm:px-8 lg:min-h-0">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-[radial-gradient(ellipse_60%_100%_at_50%_0%,rgba(16,159,110,0.10),transparent_70%)] lg:hidden" />
        <div className="forge-rise relative w-full max-w-[420px]">
          <Link href="/" className="mb-8 flex w-fit items-center gap-2.5 rounded-lg lg:hidden" aria-label="StartupForge AI — home">
            <BrandMark />
            <span className="text-lg font-semibold tracking-tight">StartupForge <span className="text-muted-foreground font-medium">AI</span></span>
          </Link>

          <h1 className="font-display text-4xl tracking-tight sm:text-5xl">{title}</h1>
          <p className="mt-3 text-muted-foreground">{description}</p>

          <div className="mt-8">{children}</div>
          <div className="mt-8 text-center text-sm text-muted-foreground">{footer}</div>
        </div>
      </main>
    </div>
  );
}
