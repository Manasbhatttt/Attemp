"use client";

import { useEffect, useState } from "react";

const clock = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" });

// Live local time in Dehradun, so a recruiter in another timezone knows when a reply is likely.
export default function LocalTime() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const update = () => setTime(clock.format(new Date()));
    update();
    const timer = window.setInterval(update, 20_000);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <span className="font-mono text-[0.65rem] tracking-[0.22em] text-paper-dim uppercase">
      Dehradun <span className="text-paper">{time ?? "--:--"}</span> IST
    </span>
  );
}
