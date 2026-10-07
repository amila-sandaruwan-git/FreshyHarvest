"use client";

import { useEffect, useState } from "react";

export default function ScrollToTop() {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

      setProgress(pct);
      setVisible(scrollTop > 400);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // SVG progress ring math
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Scroll to top"
      title="Back to top"
      className={`group fixed z-40 bottom-6 right-6 sm:bottom-8 sm:right-8
        w-14 h-14 sm:w-16 sm:h-16
        rounded-full
        bg-gradient-to-br from-green-500 via-emerald-500 to-emerald-600
        dark:from-green-500 dark:via-emerald-500 dark:to-emerald-600
        text-white
        shadow-xl shadow-green-600/40 dark:shadow-green-500/50
        hover:shadow-2xl hover:shadow-green-600/50 dark:hover:shadow-green-500/60
        hover:scale-110 active:scale-95
        transition-all duration-300 ease-out
        flex items-center justify-center
        ring-2 ring-white/30 dark:ring-green-400/30
        ${
          visible
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 translate-y-6 pointer-events-none"
        }
      `}
    >
      {/* Progress ring */}
      <svg
        className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
        viewBox="0 0 60 60"
        aria-hidden="true"
      >
        {/* Track */}
        <circle
          cx="30"
          cy="30"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.2)"
          strokeWidth="2"
        />
        {/* Progress */}
        <circle
          cx="30"
          cy="30"
          r={radius}
          fill="none"
          stroke="white"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.15s ease-out" }}
        />
      </svg>

      {/* Pulsing halo */}
      <span className="absolute inset-0 rounded-full bg-green-400/40 dark:bg-green-400/30 animate-ping opacity-0 group-hover:opacity-100 transition-opacity" />

      {/* Arrow icon */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="relative group-hover:-translate-y-1 transition-transform duration-300"
      >
        <line x1="12" y1="19" x2="12" y2="5" />
        <polyline points="5 12 12 5 19 12" />
      </svg>

      {/* Progress % (hover reveal) */}
      <span className="absolute -top-9 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-lg bg-gray-900 dark:bg-gray-800 text-white text-[10px] font-bold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none ring-1 ring-white/10">
        {Math.round(progress)}%
      </span>
    </button>
  );
}