import { useEffect, useRef, useState } from "react";

interface InfoTipProps {
  label: string;
  children: React.ReactNode;
}

export function InfoTip({ label, children }: InfoTipProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    const onClick = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  return (
    <span ref={ref} className="relative inline-flex items-center">
      <button
        type="button"
        aria-label={`Explain: ${label}`}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={(event) => {
          event.preventDefault();
          setOpen((prev) => !prev);
        }}
        className="ml-1 inline-flex h-4 w-4 items-center justify-center rounded-full border border-ink/20 bg-white text-[10px] font-bold text-ink/60 transition hover:bg-ink hover:text-white"
      >
        ?
      </button>
      {open ? (
        <span
          role="tooltip"
          className="absolute left-1/2 top-full z-30 mt-2 w-64 -translate-x-1/2 rounded-xl border border-ink/10 bg-white p-3 text-left text-xs font-normal leading-relaxed text-ink/80 shadow-panel"
        >
          <span className="block text-[10px] uppercase tracking-[0.18em] text-ink/50">
            {label}
          </span>
          <span className="mt-1 block normal-case tracking-normal">{children}</span>
        </span>
      ) : null}
    </span>
  );
}
