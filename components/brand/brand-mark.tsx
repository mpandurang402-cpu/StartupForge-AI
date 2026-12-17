import { cn } from "@/lib/utils";

/** StartupForge mark: a spark rising out of a stacked blueprint. Decorative; pair with visible text. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-500 text-white shadow-[0_6px_16px_-6px_rgba(4,120,87,0.7)] ring-1 ring-inset ring-white/20",
        className
      )}
    >
      <svg viewBox="0 0 24 24" className="h-[58%] w-[58%]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 18.5h16" opacity="0.55" />
        <path d="M6.5 14.5h11" opacity="0.8" />
        <path d="M12 3.5c1.6 2.3 3.2 3.6 3.2 5.7A3.2 3.2 0 0 1 12 12.4a3.2 3.2 0 0 1-3.2-3.2c0-2.1 1.6-3.4 3.2-5.7Z" fill="currentColor" stroke="none" />
      </svg>
    </span>
  );
}
