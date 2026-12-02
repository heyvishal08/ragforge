import { cn } from "@/lib/utils";

/**
 * RAGForge mark: a page of text with one line highlighted, i.e. the
 * passage an answer was grounded in.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={cn("w-7 h-7", className)}>
      <rect x="5" y="3" width="22" height="26" rx="3" stroke="currentColor" strokeWidth="2" />
      <path d="M10 10h12M10 15h8M10 25h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity=".45" />
      <rect x="8.5" y="17.5" width="15" height="4.5" rx="1" fill="#e9b143" />
    </svg>
  );
}

export function Wordmark({ className, sub }: { className?: string; sub?: boolean }) {
  return (
    <span className={cn("flex items-center gap-2.5 text-stone-100", className)}>
      <LogoMark />
      <span className="leading-none">
        <span className="font-semibold tracking-tight text-[15px]">RAGForge</span>
        {sub && (
          <span className="block text-[11px] text-stone-500 mt-1 font-normal">
            grounded document Q&amp;A
          </span>
        )}
      </span>
    </span>
  );
}
