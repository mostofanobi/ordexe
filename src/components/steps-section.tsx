"use client";

import { useRef, type CSSProperties } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/* -------------------------------------------------------------------------- */
/*  CONTENT: edit the steps here                                              */
/* -------------------------------------------------------------------------- */
type StepRow = { title: string; meta: string };
type StepImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
};
type Step = {
  title: string;
  description: string;
  image?: StepImage;
  card?: { header: string; rows: StepRow[]; cta: string };
};

export const STEPS: Step[] = [
  {
    title: "Create your store",
    description:
      "Set up your online storefront in minutes — pick a name, upload a logo, choose your brand color, and get a shareable link.",
    image: {
      src: "/images/step-1.png",
      alt: "",
      width: 1860,
      height: 1424,
    },
  },
  {
    title: "Add products",
    description:
      "Add your products with photos, pricing, variants, and categories. Your catalog goes live instantly on your store link.",
    image: {
      src: "/images/step-1.png",
      alt: "",
      width: 1860,
      height: 1424,
    },
  },
  {
    title: "Get orders on WhatsApp",
    description:
      "Customers browse your store, add to cart, and place orders. The complete order lands directly in your WhatsApp inbox.",
    image: {
      src: "/images/step-1.png",
      alt: "",
      width: 1860,
      height: 1424,
    },
  },
  {
    title: "Manage your customers",
    description:
      "Every customer who orders is saved with their order count and total spent. Message them on WhatsApp in one tap and grow repeat business.",
    image: {
      src: "/images/step-1.png",
      alt: "",
      width: 1860,
      height: 1424,
    },
  },
];

/* -------------------------------------------------------------------------- */
/*  CONFIG: change look and motion here                                       */
/* -------------------------------------------------------------------------- */
const CONFIG = {
  heading: "Get started in 4 simple steps",

  // Line
  lineColor: "#000000",
  trackColor: "#d9dbd3", // light line that sits under the drawn one
  lineWidth: 1.5,

  // Dots
  dotSize: 16, // px
  dotActiveColor: "#000000",
  dotInactiveFill: "#fafafa", // should match the section background
  dotInactiveBorder: "#c4c7bd",
  dotRing: "#00000010",

  // Where the line sits horizontally
  lineXMobile: 20, // px
  lineXDesktop: 0.08, // fraction of the width

  // Layout
  desktopBreakpoint: 1024, // px, matches Tailwind's `lg`

  // Top curve: straight drop → round bend → long diagonal → round bend → straight.
  // The curve is stretched automatically so it ends curveEndGap px above the
  // FIRST step's dot. It is allowed to run down beside the first image.
  topSpace: 290, // px between heading and where the first step starts (desktop). Smaller = first step sits closer
  topSpaceMobile: 190, // same, below the desktop breakpoint
  leadIn: 0, // px of straight line right below the heading (desktop)
  leadInMobile: 56, // same, below the desktop breakpoint
  curveEndGap: 55, // px of straight vertical line between the end of the curve and the first dot
  diagonalAngle: 15, // deg below horizontal for the middle straight part. Smaller = flatter, longer sweep

  // Space between steps (image bottom → next image top)
  stepGap: 220, // px, desktop
  stepGapMobile: 96, // px, below the desktop breakpoint

  // Motion
  headAt: 0.6, // fraction of the viewport height where the tip of the line sits
  smooth: 0.5, // seconds of smoothing on the line, 0 = instant

  // Image "lay down → stand up" reveal (scrubbed with scroll, reverses on scroll up)
  imageTilt: 78, // deg the image starts laid back (0 = already upright)
  imagePerspective: 1400, // px, lower = more dramatic 3D
  imageRise: 90, // px the image starts lower than its final spot
  imageStart: "top 92%", // when the image's top reaches this viewport height, it starts standing
  imageEnd: "center 50%", // fully upright when the image's center hits this height
  imageScrub: 0.8, // seconds of smoothing behind the scroll, higher = floatier
};

export default function StepsSection() {
  const root = useRef<HTMLElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const track = useRef<SVGPathElement>(null);
  const progress = useRef<SVGPathElement>(null);

  useGSAP(
    () => {
      const wrapEl = wrap.current!;
      const trackEl = track.current!;
      const progressEl = progress.current!;
      const rows = Array.from(
        wrapEl.querySelectorAll<HTMLElement>(".step-row"),
      );
      const titles = Array.from(
        wrapEl.querySelectorAll<HTMLElement>(".step-title-wrap"),
      );
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      // Geometry shared by the path builder and the renderer
      const geo = {
        total: 0, // full path length
        ys: [] as number[], // y of sampled points along the path
        ls: [] as number[], // length at each sampled point
        dotYs: [] as number[], // y of each dot (= center of its title), relative to the wrapper
      };

      // Builds the path in real pixels: straight lead-in, smooth S-curve to the
      // left, then straight down. It ends exactly at the last dot.
      const buildPath = () => {
        const w = wrapEl.offsetWidth;
        const wrapTop = wrapEl.getBoundingClientRect().top;
        geo.dotYs = titles.map((t) => {
          const r = t.getBoundingClientRect();
          return r.top - wrapTop + r.height / 2;
        });
        const endY = geo.dotYs[geo.dotYs.length - 1];

        const desktop = w >= CONFIG.desktopBreakpoint;
        const lineX = desktop ? w * CONFIG.lineXDesktop : CONFIG.lineXMobile;
        const y0 = desktop ? CONFIG.leadIn : CONFIG.leadInMobile;
        // curve height follows the first step's position, so it always ends just above it
        const h = Math.max(120, geo.dotYs[0] - y0 - CONFIG.curveEndGap);

        // Two equal circular bends joined by a straight diagonal.
        // D/H = horizontal/vertical distance to cover; R is solved so the
        // bends and the diagonal meet exactly at the start and end points.
        const cx = w / 2;
        const D = cx - lineX;
        const a = Math.min(
          (CONFIG.diagonalAngle * Math.PI) / 180,
          Math.atan2(h, D) * 0.85, // keeps R positive when space is tight
        );
        const sa = Math.sin(a);
        const ca = Math.cos(a);
        const R = Math.max(1, (h * ca - D * sa) / (2 * (1 - sa)));
        const p1x = cx - R * (1 - sa);
        const p1y = y0 + R * ca;
        const p2x = lineX + R * (1 - sa);
        const p2y = y0 + h - R * ca;

        const d =
          `M ${cx} 0 V ${y0} ` +
          `A ${R} ${R} 0 0 1 ${p1x} ${p1y} ` +
          `L ${p2x} ${p2y} ` +
          `A ${R} ${R} 0 0 0 ${lineX} ${y0 + h} ` +
          `V ${endY}`;

        trackEl.setAttribute("d", d);
        progressEl.setAttribute("d", d);
        geo.total = progressEl.getTotalLength();

        // Lookup table so we can find "length at a given y" for the line tip
        const N = 300;
        geo.ys = [];
        geo.ls = [];
        for (let i = 0; i <= N; i++) {
          const l = (geo.total * i) / N;
          geo.ys.push(progressEl.getPointAtLength(l).y);
          geo.ls.push(l);
        }

        if (!reduceMotion) {
          progressEl.style.strokeDasharray = `${geo.total}`;
        }
      };

      // Path length at a given y (the path is monotonic in y)
      const lengthAtY = (y: number) => {
        const { ys, ls, total } = geo;
        if (y <= ys[0]) return 0;
        if (y >= ys[ys.length - 1]) return total;
        let lo = 0;
        let hi = ys.length - 1;
        while (hi - lo > 1) {
          const mid = (lo + hi) >> 1;
          if (ys[mid] <= y) lo = mid;
          else hi = mid;
        }
        const t = (y - ys[lo]) / (ys[hi] - ys[lo] || 1);
        return ls[lo] + t * (ls[hi] - ls[lo]);
      };

      buildPath();

      // Rebuild the path (and trigger positions) when the layout changes
      const ro = new ResizeObserver(() => {
        buildPath();
        ScrollTrigger.refresh();
      });
      ro.observe(wrapEl);

      if (!reduceMotion) {
        // Per-step dot: inactive until the line reaches it
        const steps = rows.map((row) => {
          const dot = row.querySelector(".step-dot");

          gsap.set(dot, {
            backgroundColor: CONFIG.dotInactiveFill,
            borderColor: CONFIG.dotInactiveBorder,
            boxShadow: `0 0 0 0px ${CONFIG.dotRing}`,
          });

          const tl = gsap.timeline({ paused: true });
          tl.to(dot, {
            backgroundColor: CONFIG.dotActiveColor,
            borderColor: CONFIG.dotActiveColor,
            boxShadow: `0 0 0 8px ${CONFIG.dotRing}`,
            scale: 1.15,
            duration: 0.35,
            ease: "power2.out",
          });

          return { tl, on: false };
        });

        // The line tip. Both the drawn line and the dots read from `state.head`,
        // so a dot activates exactly when the line reaches it.
        const state = { head: 0 };

        const render = () => {
          progressEl.style.strokeDashoffset = `${
            geo.total - lengthAtY(state.head)
          }`;
          steps.forEach((s, i) => {
            const on = state.head >= geo.dotYs[i];
            if (on !== s.on) {
              s.on = on;
              if (on) s.tl.play();
              else s.tl.reverse();
            }
          });
        };

        // Y of the tip in wrapper coordinates
        const targetHead = () =>
          window.innerHeight * CONFIG.headAt -
          wrapEl.getBoundingClientRect().top;

        const instant = () => {
          gsap.killTweensOf(state);
          state.head = targetHead();
          render();
        };

        const follow = () =>
          gsap.to(state, {
            head: targetHead(),
            duration: CONFIG.smooth,
            ease: "power3.out",
            overwrite: true,
            onUpdate: render,
          });

        ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: follow,
          onRefresh: instant,
        });

        instant();

        /* ---- Images: lie back → stand up, tied to scroll ----
           The trigger is the static wrapper (.step-media), the tween moves the
           inner element (.step-media-inner), so the trigger never shifts while
           the image animates. scrub makes it follow the scrollbar both ways. */
        rows.forEach((row) => {
          const holder = row.querySelector<HTMLElement>(".step-media");
          const media = row.querySelector<HTMLElement>(".step-media-inner");
          if (!holder || !media) return;

          gsap.fromTo(
            media,
            {
              rotateX: CONFIG.imageTilt,
              y: CONFIG.imageRise,
              scale: 0.94,
              opacity: 0,
              transformPerspective: CONFIG.imagePerspective,
              transformOrigin: "50% 100%", // hinge on the bottom edge
            },
            {
              rotateX: 0,
              y: 0,
              scale: 1,
              opacity: 1,
              ease: "power2.out",
              // opacity should finish early so the stand-up reads as solid
              scrollTrigger: {
                trigger: holder,
                start: CONFIG.imageStart,
                end: CONFIG.imageEnd,
                scrub: CONFIG.imageScrub,
              },
            },
          );
        });
      }

      return () => ro.disconnect();
    },
    { scope: root },
  );

  const cssVars = {
    "--lx": `${CONFIG.lineXMobile}px`,
    "--lx-lg": `${CONFIG.lineXDesktop * 100}%`,
    "--top-space": `${CONFIG.topSpaceMobile}px`,
    "--top-space-lg": `${CONFIG.topSpace}px`,
    "--row-py": `${CONFIG.stepGapMobile / 2}px`,
    "--row-py-lg": `${CONFIG.stepGap / 2}px`,
  } as CSSProperties;

  return (
    <section
      id="steps"
      ref={root}
      className="relative overflow-hidden py-24 lg:pb-32 lg:pt-30 bg-neutral-50"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_40%_at_50%_28%,#00000014,transparent_70%)]"
      />

      <div className="max-w-[120rem] mx-auto">
        <h2 className="px-6 text-center text-5xl font-light tracking-tight lg:text-7xl">
          {CONFIG.heading}
        </h2>

        <div ref={wrap} className="relative mt-16" style={cssVars}>
          {/* Line: light track underneath, dark drawn line on top */}
          <svg
            aria-hidden
            className="pointer-events-none absolute inset-0 size-full"
            fill="none"
          >
            <path
              ref={track}
              stroke={CONFIG.trackColor}
              strokeWidth={CONFIG.lineWidth}
            />
            <path
              ref={progress}
              stroke={CONFIG.lineColor}
              strokeWidth={CONFIG.lineWidth}
            />
          </svg>

          {/* Space for the top curve */}
          <div
            aria-hidden
            className="h-[var(--top-space)] lg:h-[var(--top-space-lg)]"
          />

          {STEPS.map((step) => (
            <article
              key={step.title}
              className="step-row relative grid items-center gap-0 py-[var(--row-py)] pl-[calc(var(--lx)+28px)] pr-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:py-[var(--row-py-lg)] lg:pl-[calc(var(--lx-lg)+56px)] lg:pr-[6%]"
            >
              <div>
                {/* The dot lives here, so it is always centered on the title */}
                <div className="step-title-wrap relative">
                  <span
                    aria-hidden
                    className="absolute -left-7 top-1/2 -translate-x-1/2 -translate-y-1/2 lg:-left-14"
                    style={{ width: CONFIG.dotSize, height: CONFIG.dotSize }}
                  >
                    <span
                      className="step-dot block size-full rounded-full border-2"
                      style={{
                        backgroundColor: CONFIG.dotActiveColor,
                        borderColor: CONFIG.dotActiveColor,
                      }}
                    />
                  </span>
                  <h3 className="text-4xl font-light tracking-tight lg:text-5xl">
                    {step.title}
                  </h3>
                </div>

                <p className="mt-4 max-w-md text-lg text-neutral-500">
                  {step.description}
                </p>
              </div>

              {/* .step-media is the fixed scroll trigger, .step-media-inner is what tilts */}
              <div className="step-media mt-10 lg:mt-0">
                {step.image ? (
                  <div className="step-media-inner rounded-3xl border border-border bg-neutral-100/90 p-2 shadow-[0_40px_90px_-40px_rgba(20,20,30,.22),0_2px_6px_rgba(0,0,0,.04)] backdrop-blur-md will-change-transform">
                    <div className="overflow-hidden rounded-2xl border border-border bg-white">
                      <Image
                        src={step.image.src}
                        alt={step.image.alt}
                        width={step.image.width}
                        height={step.image.height}
                        sizes="(min-width: 1024px) 52vw, 100vw"
                        className="h-auto w-full"
                      />
                    </div>
                  </div>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
