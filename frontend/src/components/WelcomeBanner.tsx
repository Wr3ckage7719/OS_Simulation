import { useEffect, useState } from "react";

const STORAGE_KEY = "nexusos.welcome.dismissed";

export function WelcomeBanner() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      const dismissed = window.localStorage.getItem(STORAGE_KEY);
      if (dismissed !== "1") {
        setOpen(true);
      }
    } catch {
      setOpen(true);
    }
  }, []);

  const dismiss = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      /* ignore */
    }
    setOpen(false);
  };

  const reopen = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    setOpen(true);
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={reopen}
        className="self-start rounded-full border border-ink/15 bg-white/80 px-3 py-1 text-xs font-semibold text-ink/70 shadow-panel transition hover:border-ink/40 hover:text-ink"
      >
        Show quick start guide
      </button>
    );
  }

  return (
    <section className="panel relative overflow-hidden p-6">
      <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-amber-200/40 blur-3xl" aria-hidden />
      <div className="absolute -bottom-16 -left-12 h-40 w-40 rounded-full bg-sky-200/50 blur-3xl" aria-hidden />

      <div className="relative grid gap-4 md:grid-cols-[1fr_auto] md:items-start">
        <div>
          <p className="panel-heading">Welcome</p>
          <h2 className="mt-1 text-xl font-semibold">What is NexusOS Lab?</h2>
          <p className="mt-2 max-w-2xl text-sm text-ink/70">
            A friendly playground for learning how an operating system works inside.
            You give it a list of fake programs (called <strong>processes</strong>),
            and the simulator pretends to be a CPU running them — choosing which one
            gets to run next, juggling memory, and reporting what happened. Nothing
            on your computer is affected; it is all make-believe.
          </p>

          <div className="mt-4 grid gap-3 text-sm text-ink/80 sm:grid-cols-2">
            <Step number={1} title="Press Start">
              Loads a sample workload of 4 processes and begins ticking the
              pretend CPU. Watch the timeline fill up on the left.
            </Step>
            <Step number={2} title="Pick a Scheduler">
              On the right, change the scheduler (FCFS, Round Robin, SJF,
              Priority) to see how the CPU shares time differently.
            </Step>
            <Step number={3} title="Step Manually">
              Click <strong>Step</strong> to advance one tick at a time so you
              can watch each decision the OS makes.
            </Step>
            <Step number={4} title="Read the Console">
              The black console at the bottom logs every event. Use the sidebar
              to filter to just memory, scheduler, or device events.
            </Step>
          </div>

          <p className="mt-4 text-xs text-ink/60">
            Hover any <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-ink/20 bg-white text-[10px] font-bold text-ink/60">?</span> icon for a plain-language explanation.
          </p>
        </div>

        <button
          type="button"
          onClick={dismiss}
          className="self-start rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white shadow-panel transition hover:-translate-y-0.5"
        >
          Got it, let's go
        </button>
      </div>
    </section>
  );
}

function Step({
  number,
  title,
  children
}: {
  number: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-3 rounded-xl border border-ink/10 bg-white/80 p-3">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-semibold text-white">
        {number}
      </span>
      <div>
        <p className="text-sm font-semibold text-ink">{title}</p>
        <p className="text-xs text-ink/70">{children}</p>
      </div>
    </div>
  );
}
