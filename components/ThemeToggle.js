"use client";

import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Read initial theme from DOM after mount
    const currentlyDark = document.documentElement.classList.contains("dark");
    // Use a microtask to avoid synchronous setState cascade
    queueMicrotask(() => {
      setIsDark(currentlyDark);
      setMounted(true);
    });
  }, []);

  const toggleTheme = () => {
    const root = document.documentElement;
    const next = !isDark;
    root.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
    setIsDark(next);
  };

  if (!mounted) {
    return (
      <button
        type="button"
        aria-label="Toggle theme"
        className="w-10 h-10 flex items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-800"
      >
        <span className="text-lg opacity-0">·</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle theme"
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="w-10 h-10 flex items-center justify-center rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 transition text-lg"
    >
      {isDark ? "☀️" : "🌙"}
    </button>
  );
}