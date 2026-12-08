"use client";
// File: components/CategoryShowcase.js
// Purpose: UI component: CategoryShowcase.
// What this code does: Reusable UI component used by pages/layouts for CategoryShowcase functionality.

import { useEffect, useRef } from "react";
import Link from "next/link";

function ParallaxImage({ src, alt = "" }) {
  const wrapRef = useRef(null);
  const imgRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const img = imgRef.current;
    if (!wrap || !img) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let current = 0;
    let target = 0;

    const measure = () => {
      const rect = wrap.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      // distance of card center from viewport center, normalized (-1..1)
      const cardCenter = rect.top + rect.height / 2;
      const viewCenter = vh / 2;
      const normalized = (cardCenter - viewCenter) / (vh / 2 + rect.height / 2);
      const clamped = Math.min(Math.max(normalized, -1), 1);
      target = clamped * -28; // image moves opposite to scroll direction for depth
    };

    const render = () => {
      raf = 0;
      if (reduce.matches) {
        img.style.transform = "translate3d(0, 0, 0) scale(1.14)";
        return;
      }
      // smooth easing toward target
      current += (target - current) * 0.12;
      const diff = Math.abs(target - current);
      img.style.transform = `translate3d(0, ${current.toFixed(2)}px, 0) scale(1.14)`;
      if (diff > 0.1) {
        raf = window.requestAnimationFrame(render);
      }
    };

    const requestRender = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(render);
    };

    const onScroll = () => {
      measure();
      requestRender();
    };

    measure();
    current = target;
    img.style.transform = `translate3d(0, ${current.toFixed(2)}px, 0) scale(1.14)`;
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div ref={wrapRef} className="absolute inset-0 -z-20 overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading="lazy"
        className="h-full w-full object-cover will-change-transform"
        style={{ transform: "translate3d(0, 0, 0) scale(1.14)" }}
      />
    </div>
  );
}

export default function CategoryShowcase({ categories }) {
  return (
    <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:auto-rows-[15rem] lg:grid-cols-4">
      {categories.map((c, i) => {
        const featured = i === 0;
        return (
          <Link
            key={c.name}
            href={c.href || `/marketplace?category=${encodeURIComponent(c.name)}`}
            className={`group relative isolate flex min-h-[15rem] overflow-hidden rounded-2xl border border-line bg-tint ${
              featured ? "min-h-[20rem] sm:col-span-2 lg:row-span-2" : ""
            }`}
          >
            <ParallaxImage src={c.image} alt="" />
            {/* Dark fade at the bottom keeps the white text readable on any photo */}
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/25 to-transparent"
            />

            <div className="mt-auto w-full p-5 sm:p-6">
              <p
                className={`font-display font-semibold text-white ${
                  featured ? "text-3xl sm:text-4xl" : "text-xl"
                }`}
              >
                {c.name}
              </p>
              <p className="mt-1 text-sm text-white/85">{c.note}</p>
              <span className="mt-3 inline-block border-b border-white/60 pb-0.5 text-sm font-semibold text-white transition-colors group-hover:border-white">
                Browse
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
