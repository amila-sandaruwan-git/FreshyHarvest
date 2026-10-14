// components/ThemeToggle.js
"use client";

import { SunIcon, MoonIcon } from "./Icons";

// Works with the theme-init script in layout.js: the "dark" class on <html>
// and the "theme" key in localStorage. Both icons are always rendered and CSS
// shows the right one, so there is no flash or hydration mismatch.
export default function ThemeToggle() {
  const toggle = () => {
    const root = document.documentElement;
    const isDark = root.classList.toggle("dark");
    try {
      localStorage.setItem("theme", isDark ? "dark" : "light");
    } catch (e) {}
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle dark mode"
      className="flex h-10 w-10 items-center justify-center rounded-lg text-ink transition-colors hover:bg-tint"
    >
      <MoonIcon className="h-5 w-5 dark:hidden" />
      <SunIcon className="hidden h-5 w-5 dark:block" />
    </button>
  );
}