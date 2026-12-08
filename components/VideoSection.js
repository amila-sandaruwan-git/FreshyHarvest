"use client";
// File: components/VideoSection.js
// Purpose: UI component: VideoSection.
// What this code does: Reusable UI component used by pages/layouts for VideoSection functionality.
// components/VideoSection.js


import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/**
 * Full-width self-hosted background video section.
 *
 * Overlay tuned so the video stays clearly visible in both themes
 * while white text remains readable (via drop-shadows rather than
 * a heavy overlay).
 */
export default function VideoSection({
  title,
  description,
  stats = [],
  primaryCta,
  secondaryCta,
  videoSrc = "/videos/farm-bg.mp4",
  videoSrcMobile = "/videos/farm-bg-mobile.mp4",
  poster = "/videos/farm-poster.jpg",
}) {
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  // Pick the right file after mount to avoid SSR/client hydration mismatch.
  const [src, setSrc] = useState(videoSrc);

  useEffect(() => {
    const isSmallScreen = window.matchMedia("(max-width: 768px)").matches;

    const conn =
      navigator.connection ||
      navigator.mozConnection ||
      navigator.webkitConnection;

    const slowNetwork =
      conn &&
      (conn.saveData === true ||
        /(^|-)2g$|(^|-)3g$/.test(conn.effectiveType || ""));

    // eslint-disable-next-line react-hooks/set-state-in-effect -- pick client-only media source after mount to avoid hydration mismatch
    setSrc(isSmallScreen || slowNetwork ? videoSrcMobile : videoSrc);
  }, [videoSrc, videoSrcMobile]);

  // Start playback, fade in once playing, respect reduced motion.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      v.pause();
      return;
    }

    const onPlaying = () => setPlaying(true);
    const onError = () => setPlaying(false);

    v.addEventListener("playing", onPlaying);
    v.addEventListener("error", onError);

    v.play().catch(() => {
      /* Autoplay blocked — poster stays visible. */
    });

    return () => {
      v.removeEventListener("playing", onPlaying);
      v.removeEventListener("error", onError);
    };
  }, [src]);

  return (
    <section className="relative isolate overflow-hidden bg-ink">
      {/* ================= BACKGROUND VIDEO ================= */}
      <video
        key={src}
        ref={videoRef}
        suppressHydrationWarning
        className={`absolute inset-0 -z-20 h-full w-full object-cover transition-opacity duration-700 ${
          playing ? "opacity-100" : "opacity-0"
        }`}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster={poster}
        aria-hidden="true"
        disablePictureInPicture
        controls={false}
      >
        <source src={src} type="video/mp4" />
      </video>

      {/* ================= FALLBACK GRADIENT =================
          Only seen while the video loads or if it fails. */}
      <div
        aria-hidden="true"
        className="
          absolute inset-0 -z-30
          bg-gradient-to-br from-[#2a1f14] via-[#1a140c] to-[#0d0a06]
          dark:from-ink dark:via-[#0a1a0e] dark:to-ink
        "
      />

      {/* ================= OVERLAY =================
          Much lighter than before — lets the video show through.
          Text readability is now handled by drop-shadows on the
          text, not by crushing the video under a heavy overlay. */}
      <div
        aria-hidden="true"
        className="
          absolute inset-0 -z-10
          bg-black/45
          dark:bg-black/55
        "
      />

      {/* ================= CONTENT ================= */}
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="max-w-3xl">
          {/* Text has strong drop-shadows so it reads clearly even
              where the video is bright (sky, sunlit fields, etc.). */}
          <h2 className="font-display text-3xl font-bold leading-tight tracking-tight text-white [text-shadow:0_2px_12px_rgba(0,0,0,0.6),0_1px_3px_rgba(0,0,0,0.8)] sm:text-4xl lg:text-5xl">
            {title}
          </h2>

          {description && (
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white [text-shadow:0_1px_8px_rgba(0,0,0,0.7),0_1px_2px_rgba(0,0,0,0.9)]">
              {description}
            </p>
          )}

          {stats.length > 0 && (
            <dl className="mt-10 grid max-w-xl grid-cols-3 gap-6 border-t border-white/30 pt-8">
              {stats.map((s) => (
                <div key={s.label}>
                  <dt className="font-display text-2xl font-bold text-white [text-shadow:0_2px_8px_rgba(0,0,0,0.7)] sm:text-3xl">
                    {s.value}
                  </dt>
                  <dd className="mt-1 text-sm text-white/90 [text-shadow:0_1px_4px_rgba(0,0,0,0.7)]">
                    {s.label}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          {(primaryCta || secondaryCta) && (
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              {primaryCta && (
                primaryCta.onClick ? (
                  <button
                    type="button"
                    onClick={primaryCta.onClick}
                    className="inline-flex items-center justify-center rounded-lg bg-leaf px-7 py-3.5 text-base font-semibold text-on-leaf shadow-lg shadow-black/30 transition-colors hover:bg-leaf-strong"
                  >
                    {primaryCta.label}
                  </button>
                ) : (
                  <Link
                    href={primaryCta.href}
                    className="inline-flex items-center justify-center rounded-lg bg-leaf px-7 py-3.5 text-base font-semibold text-on-leaf shadow-lg shadow-black/30 transition-colors hover:bg-leaf-strong"
                  >
                    {primaryCta.label}
                  </Link>
                )
              )}
              {secondaryCta && (
                secondaryCta.onClick ? (
                  <button
                    type="button"
                    onClick={secondaryCta.onClick}
                    className="inline-flex items-center justify-center rounded-lg border border-white/50 bg-black/30 px-7 py-3.5 text-base font-semibold text-white backdrop-blur-md transition-colors hover:bg-black/45"
                  >
                    {secondaryCta.label}
                  </button>
                ) : (
                  <Link
                    href={secondaryCta.href}
                    className="inline-flex items-center justify-center rounded-lg border border-white/50 bg-black/30 px-7 py-3.5 text-base font-semibold text-white backdrop-blur-md transition-colors hover:bg-black/45"
                  >
                    {secondaryCta.label}
                  </Link>
                )
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}