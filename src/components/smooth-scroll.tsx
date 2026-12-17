"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { LenisOptions } from "lenis";
import { ReactLenis, useLenis, type LenisRef } from "lenis/react";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger);

const DEFAULT_OPTIONS: LenisOptions = {
  lerp: 0.1,
  smoothWheel: true,
  wheelMultiplier: 0.8,
  touchMultiplier: 0.8,
  anchors: true,
  stopInertiaOnNavigate: true,
};

const syncScrollTrigger = () => {
  ScrollTrigger.update();
};

function ScrollTriggerSync() {
  useLenis(syncScrollTrigger);
  return null;
}

type SmoothScrollProps = {
  children: ReactNode;
  options?: LenisOptions;
};

/**
 * Provides app-wide smooth scrolling via Lenis, frame-synced with GSAP's ticker
 * and ScrollTrigger so pinned and scrubbed animations stay aligned.
 */
export default function SmoothScroll({
  children,
  options,
}: SmoothScrollProps) {
  const lenisRef = useRef<LenisRef>(null);

  useEffect(() => {
    const update = (time: number) => {
      lenisRef.current?.lenis?.raf(time * 1000);
    };

    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(update);
    };
  }, []);

  return (
    <ReactLenis
      root
      ref={lenisRef}
      autoRaf={false}
      options={{ ...DEFAULT_OPTIONS, ...options, autoRaf: false }}
    >
      <ScrollTriggerSync />
      {children}
    </ReactLenis>
  );
}
