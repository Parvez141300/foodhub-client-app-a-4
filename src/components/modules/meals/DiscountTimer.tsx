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
    <div
      className="
        flex h-14 w-8 items-center justify-center overflow-hidden rounded-xl
        border border-primary/25
        bg-linear-to-b from-secondary/90 via-secondary/70 to-card
        shadow-sm shadow-primary/10 ring-1 ring-inset ring-primary/10
        sm:h-18 sm:w-11 md:h-20 md:w-13
      "
    >
      <Counter
        value={digit}
        fontSize="clamp(1.75rem, 5vw, 3.25rem)"
        fontWeight={900}
        textColor="transparent"
        className="
          **:data-numeral:bg-linear-to-b
          **:data-numeral:from-foreground
          **:data-numeral:via-foreground
          **:data-numeral:to-primary
          **:data-numeral:bg-clip-text
          **:data-numeral:text-transparent
        "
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
    <div className="flex flex-col items-center gap-1.5 sm:gap-2">
      <div className="flex gap-0.5 sm:gap-1 md:gap-1.5">
        <DigitBox digit={tens} />
        <DigitBox digit={ones} />
      </div>
      <span className="text-[10px] font-semibold tracking-wide text-muted-foreground sm:text-xs md:text-sm">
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
      className="
        flex h-14 shrink-0 items-center justify-center
        bg-linear-to-b from-primary via-foreground to-primary
        bg-clip-text text-2xl font-black leading-none text-transparent
        sm:h-18 sm:text-3xl md:h-20 md:text-4xl
      "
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
  // 🔧 hydration-safe: SSR → null; mount-এর পরে Date.now()
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, []);

  if (now === null) return null;

  const start = startDate ? new Date(startDate).getTime() : NaN;
  const end = endDate ? new Date(endDate).getTime() : NaN;
  const hasStart = Number.isFinite(start);
  const hasEnd = Number.isFinite(end);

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

  if (phase === "none" || phase === "ended") return null;

  const { days, hours, minutes, seconds } = getCountdown(target, now);
  const isUpcoming = phase === "upcoming";
  const heading =
    title ?? (isUpcoming ? "Discount starts in" : "Flash sale ends in");

  return (
    <div
      className="
        relative w-full max-w-155 overflow-hidden rounded-2xl
        border border-primary/20
        bg-linear-to-br from-card via-card to-primary/15
        px-3 py-5 text-card-foreground shadow-lg shadow-primary/5
        before:absolute before:inset-x-0 before:top-0 before:h-px
        before:bg-linear-to-r before:from-transparent before:via-primary/60 before:to-transparent
        sm:px-6
      "
    >
      {/* Title */}
      <div className="mb-4 flex items-center justify-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground sm:text-sm">
        {isUpcoming ? (
          <Clock className="size-4 text-muted-foreground" />
        ) : (
          <Zap className="size-4 text-destructive" />
        )}
        <span
          className="
            bg-linear-to-r from-foreground via-foreground/90 to-primary
            bg-clip-text text-transparent
          "
        >
          {heading}
        </span>
      </div>

      {/* Countdown row */}
      <div className="flex items-start justify-center gap-1 sm:gap-2">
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
