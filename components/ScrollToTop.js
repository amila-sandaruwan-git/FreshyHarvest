"use client";

import { useEffect, useState } from "react";

export default function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 400);
    };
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
        w-12 h-12 sm:w-14 sm:h-14
        rounded-full
        bg-gradient-to-br from-green-500 to-emerald-600
        dark:from-green-500 dark:to-emerald-500
        text-white
        shadow-lg shadow-green-600/30 dark:shadow-green-500/40
        hover:shadow-xl hover:shadow-green-600/40 dark:hover:shadow-green-500/50
        hover:scale-110 active:scale-95
        transition-all duration-300 ease-out
        flex items-center justify-center
        ring-1 ring-white/20 dark:ring-green-400/20
        ${
          visible
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 translate-y-4 pointer-events-none"
        }
      `}
    >
      
      <span className="absolute inset-0 rounded-full bg-green-400/40 dark:bg-green-400/30 animate-ping opacity-0 group-hover:opacity-100 transition-opacity" />

      
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="relative group-hover:-translate-y-0.5 transition-transform"
      >
        <line x1="12" y1="19" x2="12" y2="5" />
        <polyline points="5 12 12 5 19 12" />
      </svg>
    </button>
  );
}