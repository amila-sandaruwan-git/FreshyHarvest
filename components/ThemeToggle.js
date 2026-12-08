"use client";
// File: components/ThemeToggle.js
// Purpose: Theme toggle button.
// What this code does: Reusable UI component used by pages/layouts for ThemeToggle functionality.
// components/ThemeToggle.js

import { useRef } from "react";
import { SunIcon, MoonIcon } from "./Icons";

// Works with the theme-init script in layout.js: the "dark" class on <html>
// and the "theme" key in localStorage. Both icons are always rendered and CSS
// shows the right one, so there is no flash or hydration mismatch.
export default function ThemeToggle() {
  const btnRef = useRef(null);

  const applyTheme = () => {
    const root = document.documentElement;
    const isDark = root.classList.toggle("dark");
    try {
      localStorage.setItem("theme", isDark ? "dark" : "light");
    } catch (e) {}
  };

  const toggle = () => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    const btn = btnRef.current;

    // Fallback: no View Transitions API or reduced motion
    if (!document.startViewTransition || reduce || !btn) {
      applyTheme();
      return;
    }

    const rect = btn.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const maxX = Math.max(x, window.innerWidth - x);
    const maxY = Math.max(y, window.innerHeight - y);
    const endRadius = Math.hypot(maxX, maxY);

    const transition = document.startViewTransition(() => {
      applyTheme();
    });

    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 600,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          pseudoElement: "::view-transition-new(root)",
        }
      );
    }).catch(() => {});
  };

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={toggle}
      aria-label="Toggle dark mode"
      className="flex h-10 w-10 items-center justify-center rounded-lg text-[#111111] transition-colors hover:bg-black/10"
    >
      <MoonIcon className="h-5 w-5 dark:hidden" />
      <SunIcon className="hidden h-5 w-5 dark:block" />
    </button>
  );
}