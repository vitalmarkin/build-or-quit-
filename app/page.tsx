"use client";

import { useState, useEffect } from "react";

const CURRENT_DAY = 1;
const TOTAL_DAYS = 30;

const SUCCEED = [
  "Full-stack developer",
  "Digital marketing experience",
  "Ships products solo",
];

const FAIL = [
  "Jumps between ideas",
  "No single long-term mission yet",
  "Starts more than she finishes",
];

type TimelineEntry = { day: number; text: string; state: "done" | "current" | "upcoming" };

const TIMELINE: TimelineEntry[] = [
  { day: 1, text: "Created the landing page, launched Facebook ads.", state: "current" },
];

type Status = "idle" | "sending" | "sent" | "error";

export default function Page() {
  const [vote, setVote] = useState<"BUILD" | "QUIT" | null>(null);
  const [builds, setBuilds] = useState(0);
  const [quits, setQuits] = useState(0);
  const [status, setStatus] = useState<Status>("idle");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("boq-vote") as "BUILD" | "QUIT" | null;
    if (saved) setVote(saved);

    fetch("/api/vote")
      .then((r) => r.json())
      .then((data) => {
        setBuilds(data.builds);
        setQuits(data.quits);
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }, []);

  const total = builds + quits;
  const buildPct = total ? Math.round((builds / total) * 100) : 0;
  const quitPct = total ? 100 - buildPct : 0;

  const dayProgress = Math.round((CURRENT_DAY / TOTAL_DAYS) * 100);

  async function castVote(choice: "BUILD" | "QUIT") {
    if (choice === vote) return;

    const prev = vote;
    setVote(choice);
    localStorage.setItem("boq-vote", choice);

    setBuilds((b) => b + (choice === "BUILD" ? 1 : 0) - (prev === "BUILD" ? 1 : 0));
    setQuits((q) => q + (choice === "QUIT" ? 1 : 0) - (prev === "QUIT" ? 1 : 0));

    setStatus("sending");
    try {
      const res = await fetch("/api/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vote: choice, prev }),
      });
      const data = await res.json();
      setBuilds(data.builds);
      setQuits(data.quits);
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  return (
    <main className="min-h-screen bg-white text-black antialiased selection:bg-black selection:text-white">
      {/* Ticker bar */}
      <header className="border-b border-black">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3">
          <span className="font-mono text-xs font-bold uppercase tracking-[0.2em]">
            Build&nbsp;or&nbsp;Quit
          </span>
          <span className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-neutral-600">
            <span className="inline-block h-2 w-2 rounded-full bg-black motion-safe:animate-pulse" />
            Live · Day {CURRENT_DAY} of {TOTAL_DAYS}
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-6 py-8 lg:py-10">
        <div className="grid gap-x-12 gap-y-10 lg:grid-cols-2">
          {/* ============================== LEFT ============================== */}
          <div>
            <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.25em] text-neutral-500">
              A public experiment in finishing
            </p>

            <h1 className="text-5xl font-black leading-[0.86] tracking-tighter sm:text-6xl lg:text-7xl">
              BUILD
              <br />
              OR QUIT
            </h1>

            <p className="mt-5 text-base leading-relaxed text-neutral-700 sm:text-lg">
              Can Aleksandra launch{" "}
              <span className="font-semibold text-black">Build or Quit</span> within 30 days?
            </p>

            {/* Profile inline */}
            <div className="mt-7 flex items-center gap-4 border-t border-neutral-200 pt-6">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-black bg-neutral-100 font-mono text-lg font-bold">
                A
              </div>
              <div>
                <p className="text-lg font-bold leading-none tracking-tight">Aleksandra</p>
                <p className="mt-1 text-sm text-neutral-600">
                  Building the social network “Build or Quit” in 30 days.
                </p>
              </div>
            </div>

            {/* Succeed / fail */}
            <div className="mt-5 grid grid-cols-2 gap-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-emerald-700">
                  Might succeed
                </p>
                <ul className="mt-2 space-y-1.5">
                  {SUCCEED.map((t) => (
                    <li key={t} className="flex gap-2 text-[13px] leading-snug text-neutral-800">
                      <span aria-hidden className="text-emerald-600">✓</span>
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-red-700">
                  Might fail
                </p>
                <ul className="mt-2 space-y-1.5">
                  {FAIL.map((t) => (
                    <li key={t} className="flex gap-2 text-[13px] leading-snug text-neutral-800">
                      <span aria-hidden className="text-red-600">✕</span>
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Timeline */}
            <div className="mt-7 border-t border-neutral-200 pt-6">
              <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-500">
                Timeline
              </p>
              <ol className="relative ml-2 border-l border-black">
                {TIMELINE.map((e) => {
                  const upcoming = e.state === "upcoming";
                  return (
                    <li key={e.day} className="relative pb-4 pl-6 last:pb-0">
                      <span
                        aria-hidden
                        className={[
                          "absolute -left-[6px] top-1 h-3 w-3 rounded-full border border-black",
                          upcoming ? "bg-white" : "bg-black",
                        ].join(" ")}
                      />
                      <div className="flex items-baseline gap-2">
                        <span
                          className={[
                            "font-mono text-xs font-bold uppercase tracking-[0.12em]",
                            upcoming ? "text-neutral-400" : "text-black",
                          ].join(" ")}
                        >
                          Day {e.day}
                        </span>
                        {e.state === "current" && (
                          <span className="border border-black px-1 py-px font-mono text-[8px] uppercase tracking-[0.18em]">
                            Now
                          </span>
                        )}
                      </div>
                      <p className={["text-sm leading-snug", upcoming ? "text-neutral-400" : "text-neutral-700"].join(" ")}>
                        {e.text}
                      </p>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>

          {/* ============================== RIGHT ============================== */}
          <div className="lg:border-l lg:border-neutral-200 lg:pl-12">
            {/* Stats line */}
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 font-mono text-[11px] uppercase tracking-[0.16em] text-neutral-500">
              <span><span className="font-bold text-black tabular-nums">{CURRENT_DAY}/{TOTAL_DAYS}</span> day</span>
              <span>·</span>
              <span><span className="font-bold text-black tabular-nums">{TOTAL_DAYS - CURRENT_DAY}</span> left</span>
              <span>·</span>
              <span><span className="font-bold text-black tabular-nums">{total}</span> {total === 1 ? "prediction" : "predictions"}</span>
            </div>

            {/* Prediction cards — live from local votes */}
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div className="border border-black p-5">
                <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-neutral-500">Build</div>
                <div
                  className={[
                    "mt-2 font-mono text-5xl font-medium tabular-nums",
                    total ? "text-emerald-600" : "text-neutral-300",
                  ].join(" ")}
                >
                  {total ? `${buildPct}%` : "—"}
                </div>
                <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-neutral-400">
                  She finishes · {builds} {builds === 1 ? "vote" : "votes"}
                </div>
              </div>
              <div className="border border-black p-5">
                <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-neutral-500">Quit</div>
                <div
                  className={[
                    "mt-2 font-mono text-5xl font-medium tabular-nums",
                    total ? "text-red-600" : "text-neutral-300",
                  ].join(" ")}
                >
                  {total ? `${quitPct}%` : "—"}
                </div>
                <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-neutral-400">
                  She doesn’t · {quits} {quits === 1 ? "vote" : "votes"}
                </div>
              </div>
            </div>

            {/* Market bar — fills as votes come in */}
            {total > 0 ? (
              <div className="mt-3 flex h-9 w-full overflow-hidden border border-black">
                {buildPct > 0 && (
                  <div
                    className="flex items-center bg-emerald-600 px-3 text-white transition-all duration-300"
                    style={{ width: `${buildPct}%` }}
                  >
                    <span className="font-mono text-xs tabular-nums">{buildPct}%</span>
                  </div>
                )}
                {quitPct > 0 && (
                  <div
                    className="flex items-center justify-end bg-red-600 px-3 text-white transition-all duration-300"
                    style={{ width: `${quitPct}%` }}
                  >
                    <span className="font-mono text-xs tabular-nums">{quitPct}%</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-3 flex h-9 w-full items-center justify-center border border-black bg-neutral-50">
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-neutral-400">
                  Awaiting first predictions
                </span>
              </div>
            )}

            {/* Day progress */}
            <div className="mt-5">
              <div className="mb-1.5 flex justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-neutral-500">
                <span>Day {CURRENT_DAY} of {TOTAL_DAYS}</span>
                <span>{TOTAL_DAYS - CURRENT_DAY} days left</span>
              </div>
              <div
                className="h-2 w-full border border-black"
                role="progressbar"
                aria-valuenow={CURRENT_DAY}
                aria-valuemin={0}
                aria-valuemax={TOTAL_DAYS}
              >
                <div className="h-full bg-black" style={{ width: `${dayProgress}%` }} />
              </div>
            </div>

            {/* Voting */}
            <div className="mt-7 border-t border-neutral-200 pt-6">
              <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-500">
                Be the first to predict
              </p>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => castVote("BUILD")}
                  aria-pressed={vote === "BUILD"}
                  className={[
                    "border py-5 text-xl font-black tracking-tight transition-colors sm:text-2xl",
                    "focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2",
                    vote === "BUILD"
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-emerald-600 bg-white text-emerald-700 hover:bg-emerald-600 hover:text-white",
                  ].join(" ")}
                >
                  BUILD
                </button>
                <button
                  type="button"
                  onClick={() => castVote("QUIT")}
                  aria-pressed={vote === "QUIT"}
                  className={[
                    "border py-5 text-xl font-black tracking-tight transition-colors sm:text-2xl",
                    "focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2",
                    vote === "QUIT"
                      ? "border-red-600 bg-red-600 text-white"
                      : "border-red-600 bg-white text-red-700 hover:bg-red-600 hover:text-white",
                  ].join(" ")}
                >
                  QUIT
                </button>
              </div>

              <div className="mt-3 min-h-[1.25rem] font-mono text-xs" aria-live="polite">
                {vote && (
                  <span>
                    ✓ You voted <span className="font-bold">{vote}</span>
                    {status === "sending" && <span className="text-neutral-400"> · saving…</span>}
                    {status === "sent" && <span className="text-emerald-700"> · saved ✓</span>}
                    {status === "error" && (
                      <span className="text-red-600"> · failed to save</span>
                    )}
                  </span>
                )}
              </div>
            </div>

            {/* Latest update */}
            <div className="mt-6 border border-black bg-black p-5 text-white">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400">
                Latest update · Day {CURRENT_DAY}
              </p>
              <p className="mt-2 text-base font-medium leading-snug sm:text-lg">
                Created the landing page and launched the first Facebook ads. The experiment is live.
              </p>
              <p className="mt-2 font-mono text-xs text-neutral-400">Next: first predictions and user feedback.</p>
            </div>
          </div>
        </div>

        {/* How it works — single line */}
        <p className="mt-10 border-t border-neutral-200 pt-6 text-center font-mono text-[11px] uppercase tracking-[0.18em] text-neutral-500">
          How it works — people commit publicly · the crowd predicts · time decides who was right
        </p>
      </div>
    </main>
  );
}