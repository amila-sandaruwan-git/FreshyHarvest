"use client";

import { useEffect, useState } from "react";

export default function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Scroll to top"
      title="Back to top"
      className={`group fixed z-40 bottom-6 right-6 sm:bottom-8 sm:right-8
        w-14 h-14 sm:w-16 sm:h-16
        rounded-2xl
        bg-white/70 dark:bg-white/10
        backdrop-blur-xl
        text-green-700 dark:text-green-400
        border border-white/60 dark:border-green-400/30
        shadow-lg shadow-green-900/10 dark:shadow-green-500/20
        hover:shadow-xl hover:shadow-green-600/20
        hover:scale-110 active:scale-95
        transition-all duration-300 ease-out
        flex items-center justify-center
        overflow-hidden
        ${
          visible
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 translate-y-6 pointer-events-none"
        }
      `}
    >
      {/* Gradient wash on hover */}
      <span className="absolute inset-0 bg-gradient-to-br from-green-400/0 to-emerald-500/0 group-hover:from-green-400/20 group-hover:to-emerald-500/20 transition-all" />

      {/* Arrow */}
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
    </button>
  );
}