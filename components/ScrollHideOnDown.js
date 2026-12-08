"use client";
// File: components/ScrollHideOnDown.js
// Purpose: UI component: ScrollHideOnDown.
// What this code does: Reusable UI component used by pages/layouts for ScrollHideOnDown functionality.

import { useEffect, useRef, useState } from "react";

export default function ScrollHideOnDown({ children, className = "" }) {
  const ref = useRef(null);
  const lastY = useRef(0);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    lastY.current = window.scrollY || 0;
    const onScroll = () => {
      const y = window.scrollY || 0;
      const delta = y - lastY.current;
      const rect = ref.current?.getBoundingClientRect();
      const inView = rect ? rect.bottom > 0 && rect.top < window.innerHeight : true;

      // Hide when scrolling down past the element area; show when scrolling up.
      if (Math.abs(delta) > 6 && inView) {
        setHidden(delta > 0);
      }
      if (!inView && y < (lastY.current || 0)) setHidden(false);
      if (y < 40) setHidden(false);
      lastY.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        transition: "opacity 350ms ease, transform 350ms ease",
        opacity: hidden ? 0 : 1,
        transform: hidden ? "translateY(16px)" : "translateY(0)",
        willChange: "opacity, transform",
      }}
    >
      {children}
    </div>
  );
}
