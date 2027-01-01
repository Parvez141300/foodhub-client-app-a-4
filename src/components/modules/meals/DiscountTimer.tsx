"use client";

import { useEffect, useState } from "react";
import { Clock, Zap } from "lucide-react";
import Counter from "./Counter"; // ⚠️ path adjust করো

// ---------- helpers ----------
function getCountdown(target: number, now: number) {
  const diff = Math.max(0, target - now);
  const total = Math.ceil(diff / 1000);
  return {
    days: Math.min(99, Math.floor(total / 86400)),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

// ---------- single digit box ----------
function DigitBox({ digit }: { digit: number }) {
  return (
    <div className="flex h-14 w-9 items-center justify-center overflow-hidden rounded-xl border border-border bg-secondary text-secondary-foreground shadow-sm sm:h-16 sm:w-11 md:w-12">
      <Counter
        value={digit}
        fontSize="inherit"
        fontWeight="inherit"
        textColor="inherit"
        direction="down"
        duration={0.7}
        bounce={0.25}
        stagger={0.05}
        fade={0.35}
        gap={0}
        padding={0}
        motionBlur
        intro
        tabular
      />
    </div>
  );
}

// ---------- 2-digit unit + label ----------
function TimeUnit({ value, label }: { value: number; label: string }) {
  const tens = Math.floor(value / 10) % 10;
  const ones = value % 10;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex gap-1 sm:gap-1.5">
        <DigitBox digit={tens} />
        <DigitBox digit={ones} />
      </div>
      <span className="text-[11px] font-medium leading-none text-muted-foreground sm:text-xs">
        {label}
      </span>
    </div>
  );
}

// ---------- colon ----------
function Colon() {
  return (
    <div
      aria-hidden="true"
      className="flex h-14 shrink-0 items-center justify-center pb-5 text-xl font-bold leading-none text-muted-foreground sm:h-16 sm:pb-6 sm:text-2xl"
    >
      :
    </div>
  );
}

// ============================================================
// Main component
// ============================================================
type Phase = "none" | "upcoming" | "active" | "ended";

export default function DiscountTimer({
  startDate,
  endDate,
  title,
}: {
  startDate?: string | Date | null;
  endDate?: string | Date | null;
  title?: string;
}) {
  // 🔧 hydration-safe: SSR-এ null → return null; mount-এর পরে Date.now() নেওয়া হয়
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, []);

  // SSR + first client render — দুই জায়গাতেই null return → markup match
  if (now === null) return null;

  const start = startDate ? new Date(startDate).getTime() : NaN;
  const end = endDate ? new Date(endDate).getTime() : NaN;
  const hasStart = Number.isFinite(start);
  const hasEnd = Number.isFinite(end);

  // -------- determine phase --------
  let phase: Phase = "none";
  let target = 0;

  if (hasStart && now < start) {
    phase = "upcoming";
    target = start;
  } else if (hasEnd && now < end) {
    phase = "active";
    target = end;
  } else if (hasEnd && now >= end) {
    phase = "ended";
  }
  // hasStart only, now >= start → no end date → no countdown
  // no start & no end → none

  if (phase === "none" || phase === "ended") return null;

  const { days, hours, minutes, seconds } = getCountdown(target, now);
  const isUpcoming = phase === "upcoming";
  const heading =
    title ?? (isUpcoming ? "Discount starts in" : "Flash sale ends in");

  return (
    <div className="w-full max-w-155 rounded-2xl border border-border bg-card px-4 py-5 text-card-foreground shadow-sm sm:px-6">
      {/* Title */}
      <div className="mb-4 flex items-center justify-center gap-2 text-xs font-medium text-muted-foreground sm:text-sm">
        {isUpcoming ? (
          <Clock className="size-4 text-muted-foreground" />
        ) : (
          <Zap className="size-4 text-destructive" />
        )}
        <span>{heading}</span>
      </div>

      {/* Countdown row */}
      <div className="flex items-start justify-center gap-1.5 sm:gap-2">
        <TimeUnit value={days} label="Days" />
        <Colon />
        <TimeUnit value={hours} label="Hours" />
        <Colon />
        <TimeUnit value={minutes} label="Minutes" />
        <Colon />
        <TimeUnit value={seconds} label="Seconds" />
      </div>
    </div>
  );
}
