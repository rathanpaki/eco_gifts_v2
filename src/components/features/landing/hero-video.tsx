"use client";

import { useEffect, useRef } from "react";
import { useHydratedReducedMotion } from "@/hooks/use-hydrated-reduced-motion";

const VIDEO_SRC = "/videos/hero.mp4";
/** Shown while the video loads, and instead of it for reduced motion. */
const POSTER_SRC = "/images/landing-hero.webp?v=20260829-hero";

/**
 * Silent looping background video for the home hero.
 *
 * Always muted (the file has an audio track that must never play; browsers
 * also only autoplay muted video). Decorative, so hidden from screen readers.
 * Visitors who prefer reduced motion see the still poster instead.
 */
export function HeroVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const reduced = useHydratedReducedMotion();

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    // React does not always render the `muted` attribute in server HTML, so
    // set the property before playing to guarantee silence and allow autoplay.
    element.muted = true;
    element.volume = 0;
    if (reduced) {
      element.pause();
      return;
    }
    void element.play().catch(() => {
      // Autoplay can be blocked (e.g. data saver); the poster stays visible.
    });
  }, [reduced]);

  return (
    <video
      ref={video}
      aria-hidden="true"
      tabIndex={-1}
      className="landing-hero-image absolute inset-0 size-full object-cover object-center"
      poster={POSTER_SRC}
      autoPlay={!reduced}
      muted
      loop
      playsInline
      preload="auto"
      disablePictureInPicture
      disableRemotePlayback
      controls={false}
    >
      <source src={VIDEO_SRC} type="video/mp4" />
    </video>
  );
}
