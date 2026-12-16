"use client";

import { Fragment, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import CurvedMarquee from "./curved-marquee";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/* -------------------------------------------------------------------------- */
/*  CONFIG: change values here, no need to touch the animation code below     */
/* -------------------------------------------------------------------------- */
const CONFIG = {
  // Must match the Tailwind classes: size-10 / bottom-10 / tile size-[72px]
  logoSize: 40,
  logoBottom: 40,
  tileSize: 72,

  scrollPerUnit: 1.25,
  scrub: 1,

  logoColorStart: "#000000",
  logoColorEnd: "#000000",

  zoomOrigin: "50% 50%",
  safeRadius: 26 / 256,
  coverMargin: 1.1,

  moveEase: "power2.inOut",
  zoomEase: "power3.in",

  time: {
    titleOut: { at: 0, duration: 0.5 },
    linesOut: { at: 0, duration: 0.25 },
    moveToCenter: { at: 0, duration: 0.6 },
    zoom: { at: 0.5, duration: 1 },
    colorShift: { at: 1.0, duration: 0.5 },
    hideHero: { at: 1.5 },
    reveal: { at: 1.6, duration: 0.5, stagger: 0.15 },
    hold: 1.6,
  },

  titleExitY: -120,

  // Title words and their ray colors
  nodes: [
    { label: "Launch", color: "#000000" },
    { label: "Get Order", color: "#000000" },
    { label: "Manage", color: "#000000" },
  ],

  // Traveling ray (lengths are fractions of the line, times in seconds)
  ray: {
    length: 0.22,
    duration: 2.2,
    offset: 0.7, // delay between lines
    pause: 0.4,
    ease: "sine.inOut",
  },

  stat: {
    value: "50+",
    lines: ["integrations to launch,", "ship and get paid."],
  },
};

export default function HeroTransition() {
  const root = useRef<HTMLElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const logo = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const { time: t, ray } = CONFIG;
      const q = gsap.utils.selector(root);

      /* ---------- Connector lines: measured, so they fit any screen ------- */
      const draw = () => {
        const box = hero.current!;
        const endX = box.clientWidth / 2;
        const endY =
          box.clientHeight -
          CONFIG.logoBottom -
          CONFIG.logoSize / 2 -
          CONFIG.tileSize / 2;

        q(".node").forEach((node, i) => {
          const el = node as HTMLElement;
          // offset* ignores transforms, so scroll animation doesn't skew it
          const h1 = title.current!;
          const x = h1.offsetLeft + el.offsetLeft + el.offsetWidth / 2;
          const y = h1.offsetTop + el.offsetTop + el.offsetHeight + 12;
          const bend = (endY - y) * 0.55;
          const d = `M ${x} ${y} C ${x} ${y + bend}, ${endX} ${endY - bend}, ${endX} ${endY}`;
          q(`.line-${i}`).forEach((path) => path.setAttribute("d", d));
        });
      };

      draw();
      const observer = new ResizeObserver(draw);
      observer.observe(hero.current!);
      document.fonts?.ready.then(draw);

      /* ---------- Rays: one slim segment per line ------------------------- */
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        CONFIG.nodes.forEach((_, i) => {
          const loop = gsap.timeline({
            repeat: -1,
            repeatDelay: ray.pause,
            delay: i * ray.offset,
          });

          // front edge goes from 0 (title) to past 1 (logo)
          loop.fromTo(
            q(`.ray-${i}`),
            { attr: { "stroke-dashoffset": ray.length } },
            {
              attr: { "stroke-dashoffset": -1 },
              duration: ray.duration,
              ease: ray.ease,
            },
          );
        });
      });

      /* ---------- Scroll transition --------------------------------------- */
      gsap.set(logo.current, { transformOrigin: CONFIG.zoomOrigin });

      const moveToCenter = () =>
        -(window.innerHeight / 2 - CONFIG.logoBottom - CONFIG.logoSize / 2);

      const coverScale = () => {
        const halfDiagonal =
          Math.hypot(window.innerWidth, window.innerHeight) / 2;
        const safe = CONFIG.logoSize * CONFIG.safeRadius;
        return (halfDiagonal / safe) * CONFIG.coverMargin;
      };

      const tl: gsap.core.Timeline = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: () =>
            `+=${Math.round(
              tl.duration() * window.innerHeight * CONFIG.scrollPerUnit,
            )}`,
          scrub: CONFIG.scrub,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // Lines and tile fade first, so they never detach from the moving logo
      tl.to(
        q(".network"),
        { autoAlpha: 0, duration: t.linesOut.duration },
        t.linesOut.at,
      );
      tl.to(
        title.current,
        { y: CONFIG.titleExitY, autoAlpha: 0, duration: t.titleOut.duration },
        t.titleOut.at,
      );
      tl.to(
        logo.current,
        {
          y: moveToCenter,
          force3D: false,
          ease: CONFIG.moveEase,
          duration: t.moveToCenter.duration,
        },
        t.moveToCenter.at,
      );
      tl.to(
        logo.current,
        {
          scale: coverScale,
          force3D: false,
          ease: CONFIG.zoomEase,
          duration: t.zoom.duration,
        },
        t.zoom.at,
      );
      tl.to(
        logo.current,
        { color: CONFIG.logoColorEnd, duration: t.colorShift.duration },
        t.colorShift.at,
      );
      tl.set(hero.current, { autoAlpha: 0 }, t.hideHero.at);
      tl.fromTo(
        q(".reveal-item"),
        { y: 40, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          stagger: t.reveal.stagger,
          duration: t.reveal.duration,
        },
        t.reveal.at,
      );
      tl.to({}, { duration: t.hold });

      ScrollTrigger.refresh();

      return () => observer.disconnect();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative h-screen overflow-hidden">
      {/* Black section under the hero */}
      <div className="absolute inset-0 bg-black text-white">
        <div className="flex flex-col items-center px-6 pt-[9vh] text-center">
          <p className="reveal-item text-[clamp(4.5rem,13vw,10rem)] font-light leading-none tracking-tight">
            {CONFIG.stat.value}
          </p>
          <p className="reveal-item mt-5 text-[clamp(1.5rem,4vw,3.25rem)] font-light leading-[1.1] tracking-tight">
            {CONFIG.stat.lines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </p>
        </div>

        <div className="reveal-item absolute inset-x-0 bottom-0">
          <CurvedMarquee />
        </div>
      </div>

      {/* Hero layer */}
      <div
        ref={hero}
        className="absolute inset-0 grid content-center items-center bg-white pb-[20vh] text-black"
      >
        <svg
          aria-hidden="true"
          className="network pointer-events-none absolute inset-0 size-full"
          fill="none"
        >
          {CONFIG.nodes.map((node, i) => (
            <g key={node.label} stroke={node.color}>
              <path className={`line-${i}`} stroke="#e7e7e9" strokeWidth={1} />
              <path
                className={`line-${i} ray-${i}`}
                pathLength={1}
                strokeDasharray={`${CONFIG.ray.length} 3`}
                strokeDashoffset={CONFIG.ray.length}
                strokeWidth={1}
              />
            </g>
          ))}
        </svg>

        <h1 ref={title} className="relative text-center text-7xl font-light">
          {CONFIG.nodes.map((node, i) => (
            <Fragment key={node.label}>
              <span className="node inline-block">{node.label}</span>
              {i < CONFIG.nodes.length - 1 && ", "}
            </Fragment>
          ))}
        </h1>

        {/* Tile behind the logo (bottom = 40 + 20 - 36 = 24px) */}
        <div className="network absolute bottom-6 left-1/2 size-[72px] -translate-x-1/2 rounded-2xl border border-neutral-100 bg-white shadow-[0_8px_32px_rgba(0,0,0,0.08)]" />

        <div className="absolute inset-x-0 bottom-10 flex justify-center">
          <div
            ref={logo}
            style={{ color: CONFIG.logoColorStart }}
            className="size-10"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 256 256"
              fill="none"
              className="size-full"
            >
              <path
                d="M 228 0 C 172.772 0 128 44.772 128 100 L 128 0 L 0 0 L 0 28 C 0 83.228 44.772 128 100 128 L 0 128 L 0 256 L 28 256 C 83.228 256 128 211.228 128 156 L 128 256 L 256 256 L 256 228 C 256 172.772 211.228 128 156 128 L 256 128 L 256 0 Z"
                fill="currentColor"
              />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
