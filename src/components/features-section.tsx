"use client";

import { useEffect, useRef, useState } from "react";

const FEATURES = [
  {
    title: "Orders straight to WhatsApp.",
    text: "Shoppers check out on your store and the order arrives in your WhatsApp with the items, total and customer details, ready to confirm. Every order is also saved in your dashboard.",
  },
  {
    title: "Your catalog, organized.",
    text: "Add products with photos, variants, prices and stock, group them into categories, and import or export your catalog as CSV.",
  },
  {
    title: "Discounts and delivery your way.",
    text: "Create coupon codes, automatic order value discounts and free delivery offers, and set delivery options with their own fees.",
  },
  {
    title: "Your store, your domain.",
    text: "Every store gets its own address at yourstore.ordexe.app. Customize the banner, sections and menu on any plan, and connect a domain you own on Pro.",
  },
];

const BLUE = "#3b8bff";
const GREY = "#8a8d96";
const DIM = "#c8cad1";

const iso = (x: number, y: number, z = 0): [number, number] => [
  (x - y) * 0.866,
  (x + y) * 0.5 - z,
];
const str = (p: number[][]) => p.map((q) => q.join(",")).join(" ");
const clamp = (v: number) => Math.max(0, Math.min(1, v));

// convex hull, used for the side walls of a rounded solid
function hull(points: number[][]) {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list: number[][]) => {
    const out: number[][] = [];
    for (const q of list) {
      while (out.length > 1) {
        const [a, b] = out.slice(-2);
        if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) > 0)
          break;
        out.pop();
      }
      out.push(q);
    }
    return out.slice(0, -1);
  };
  return [...half(p), ...half([...p].reverse())];
}

function Solid({
  x,
  y,
  w,
  d,
  h,
  z = 0,
  r = 9,
  color = GREY,
  show = 1,
  lift = true,
  children,
}: {
  x: number;
  y: number;
  w: number;
  d: number;
  h: number;
  z?: number;
  r?: number;
  color?: string;
  show?: number;
  lift?: boolean;
  children?: React.ReactNode;
}) {
  const ring = [
    [x + w - r, y + d - r, 0],
    [x + r, y + d - r, 90],
    [x + r, y + r, 180],
    [x + w - r, y + r, 270],
  ].flatMap(([cx, cy, a]) =>
    [0, 22.5, 45, 67.5, 90].map((s) => {
      const t = ((a + s) * Math.PI) / 180;
      return [cx + r * Math.cos(t), cy + r * Math.sin(t)];
    }),
  );
  const at = (level: number) => ring.map(([u, v]) => iso(u, v, level));
  return (
    <g
      style={{ opacity: show, transform: `translateY(${(show - 1) * 40}px)` }}
      stroke={color}
    >
      <g
        className={
          lift
            ? "transition-transform duration-300 hover:-translate-y-2"
            : undefined
        }
      >
        <polygon points={str(hull([...at(z), ...at(z + h)]))} />
        <polygon points={str(at(z + h))} />
        {/* details live inside the lifting group, so they move with it */}
        {children}
      </g>
    </g>
  );
}

// a real round wheel: a disc standing in the x/z plane, with thickness
function Wheel({
  x,
  y,
  z,
  r = 11,
  t = 8,
}: {
  x: number;
  y: number;
  z: number;
  r?: number;
  t?: number;
}) {
  const disc = (yy: number, k = 1) =>
    Array.from({ length: 28 }, (_, i) => {
      const a = (i / 28) * Math.PI * 2;
      return iso(x + r * k * Math.cos(a), yy, z + r * k * Math.sin(a));
    });
  return (
    <g stroke={GREY}>
      <polygon points={str(hull([...disc(y), ...disc(y - t)]))} />
      <polygon points={str(disc(y))} />
      <polygon stroke={DIM} points={str(disc(y, 0.4))} />
    </g>
  );
}

// text lines lying flat on a surface
const Lines = ({
  x,
  y,
  z,
  len,
}: {
  x: number;
  y: number;
  z: number;
  len: number;
}) => (
  <path
    stroke={DIM}
    fill="none"
    d={`M${iso(x, y, z)}L${iso(x + len, y, z)}M${iso(x, y + 11, z)}L${iso(x + len * 0.6, y + 11, z)}`}
  />
);

/* each station builds itself as b goes from 0 to 1 */
type Build = (k: number) => number;

const Chat = (s: Build) => (
  <>
    <Solid x={-60} y={-100} w={120} d={200} h={14} r={22} lift={false} />
    <Solid x={-20} y={-92} w={40} d={8} h={2} z={14} r={4} lift={false} />
    {[0, 1, 2, 3].map((k) => {
      const x = k === 3 ? -20 : -46,
        y = -72 + k * 41,
        z = 30 + k * 6;
      return (
        <Solid
          key={k}
          x={x}
          y={y}
          w={k === 1 ? 56 : 68}
          d={32}
          h={8}
          z={z}
          r={12}
          show={s(k)}
          color={k === 3 ? BLUE : GREY}
        >
          <Lines x={x + 12} y={y + 11} z={z + 8} len={38} />
        </Solid>
      );
    })}
  </>
);

const Catalog = (s: Build) => (
  <>
    <Solid x={-105} y={-105} w={210} d={210} h={10} r={18} lift={false} />
    {Array.from({ length: 9 }, (_, k) => {
      const x = -90 + (k % 3) * 64,
        y = -90 + Math.floor(k / 3) * 64,
        h = 20 + ((k * 7) % 4) * 11;
      return (
        <Solid
          key={k}
          x={x}
          y={y}
          w={50}
          d={50}
          h={h}
          z={10}
          show={s(k / 2.5)}
          color={k === 4 ? BLUE : GREY}
        >
          <path
            fill="none"
            stroke={DIM}
            d={`M${iso(x + 25, y, h + 10)}L${iso(x + 25, y + 50, h + 10)}L${iso(x + 25, y + 50, 10)}`}
          />
        </Solid>
      );
    })}
  </>
);

const Delivery = (s: Build) => {
  const drive = -110 + s(1.5) * 150;
  return (
    <>
      <Solid x={-130} y={-45} w={260} d={90} h={8} r={16} lift={false} />
      <path
        fill="none"
        strokeDasharray="6 8"
        stroke={DIM}
        d={`M${iso(-115, 0, 8)}L${iso(115, 0, 8)}`}
      />

      {/* the whole truck lifts as one piece */}
      <g className="transition-transform duration-300 hover:-translate-y-2">
        <Solid x={drive} y={-22} w={62} d={44} h={38} z={20} lift={false} />
        <Solid
          x={drive + 64}
          y={-22}
          w={30}
          d={44}
          h={26}
          z={20}
          lift={false}
        />
        {[drive + 16, drive + 78].map((wx) => (
          <Wheel key={wx} x={wx} y={24} z={19} r={11} t={8} />
        ))}
      </g>

      <Solid
        x={-45}
        y={-30}
        w={90}
        d={55}
        h={6}
        z={120}
        r={8}
        color={BLUE}
        show={s(2.5)}
      >
        <text
          transform={`matrix(.866 .5 -.866 .5 ${iso(-22, -8, 126)})`}
          fill={BLUE}
          stroke="none"
          fontSize="24"
        >
          %
        </text>
        <Lines x={5} y={-8} z={126} len={28} />
      </Solid>
    </>
  );
};

const Store = (s: Build) => (
  <>
    <Solid x={-105} y={-90} w={210} d={180} h={10} r={18} lift={false} />
    <Solid
      x={-75}
      y={-60}
      w={150}
      d={90}
      h={80}
      z={10}
      r={6}
      show={s(0)}
      lift={false}
    >
      {[-58, 22].map((x) => (
        <polygon
          key={x}
          stroke={DIM}
          style={{ opacity: s(1.5) }}
          points={str([
            iso(x, 30, 62),
            iso(x + 36, 30, 62),
            iso(x + 36, 30, 30),
            iso(x, 30, 30),
          ])}
        />
      ))}
      <polygon
        stroke={GREY}
        style={{ opacity: s(1.5) }}
        points={str([
          iso(-12, 30, 58),
          iso(12, 30, 58),
          iso(12, 30, 10),
          iso(-12, 30, 10),
        ])}
      />
    </Solid>
    <Solid x={-85} y={-60} w={170} d={112} h={10} z={90} show={s(1)} />
    <Solid
      x={-70}
      y={-30}
      w={140}
      d={28}
      h={8}
      z={140}
      r={14}
      color={BLUE}
      show={s(2.5)}
    >
      <text
        transform={`matrix(.866 .5 -.866 .5 ${iso(-55, -12, 148)})`}
        fill="#1c1d22"
        stroke="none"
        fontSize="12"
      >
        yourstore.ordexe.app
      </text>
    </Solid>
  </>
);

const STATIONS = [Chat, Catalog, Delivery, Store];
const GAP = 420; // distance between stations

function Scene({ progress, mobile }: { progress: number; mobile: boolean }) {
  // overview: 1 while the whole line is on screen, 0 once zoomed in on station 1
  const t = clamp((-0.1 - progress) / 0.9);
  const ov = t * t * (3 - 2 * t);
  // the line runs down and to the right from station 1, so the camera only
  // ever moves one way: no pan during the zoom, then a steady travel
  const [cx, cy] = iso(GAP * Math.max(0, progress), 0);
  const k = 1 - (mobile ? 0.7 : 0.72) * ov; // zoom out to fit the line
  // where the active station sits on screen (viewBox units from center)
  const dx = mobile ? -20 : 90;
  // eases down over the journey: the line fits when zoomed out, and the
  // tall last station (its sign) isn't cut off at the top
  const along = clamp((progress + 1) / 4);
  const dy = mobile ? -150 + 40 * along : -60 + 80 * along;
  return (
    <svg
      // wider viewBox = smaller drawing
      viewBox={mobile ? "-360 -400 720 800" : "-430 -270 860 484"}
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="An order chat, a product catalog, delivery with a discount and a storefront"
      className="absolute inset-0 h-full w-full"
      fill="#fff"
      strokeWidth={0.5 / k}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <g
        style={{
          transform: `translate(${dx}px, ${dy}px) scale(${k}) translate(${-cx}px, ${-cy}px)`,
          willChange: "transform",
        }}
      >
        <path
          fill="none"
          strokeDasharray="2 6"
          stroke={GREY}
          d={`M${iso(-1400, 0)}L${iso(GAP * 3 + 1400, 0)}`}
        />
        {STATIONS.map((station, i) => {
          const build = clamp((progress - i + 0.65) / 0.8);
          const s: Build = (k) => clamp(build * 4 - k);
          return (
            <g
              key={i}
              style={{
                transform: `translate(${iso(GAP * i, 0)[0]}px, ${iso(GAP * i, 0)[1]}px)`,
              }}
            >
              {station(s)}
            </g>
          );
        })}
      </g>
    </svg>
  );
}

export default function FeaturesSection() {
  const track = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let target = 0;
    let current = 0;
    let last = 0;
    let raf = 0;

    // eases the drawing toward the scroll position every frame
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      current += (target - current) * (1 - Math.exp(-dt * 6));
      if (still.matches || Math.abs(target - current) < 0.0005)
        current = target;
      setProgress(current);
      raf = current === target ? 0 : requestAnimationFrame(tick);
    };
    const kick = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const read = () => {
      setMobile(window.innerWidth < 768);
      const el = track.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // the journey begins once the top 15% of the section is on screen,
      // long before it pins, and runs until the section unpins
      const start = vh * 0.85;
      const range = r.height - vh + start;
      const t = clamp((start - r.top) / range);
      // the last 10% of the scroll holds on the final station
      const p = -1 + clamp(t / 0.9) * FEATURES.length;
      target = still.matches ? Math.round(p) : p;
      kick();
    };

    read();
    current = target;
    setProgress(current);
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, []);

  const active = Math.max(
    0,
    Math.min(FEATURES.length - 1, Math.round(progress)),
  );

  return (
    <section className="relative">
      {/* scroll distance that drives the journey */}
      <div
        ref={track}
        style={{ height: `${(FEATURES.length + 1.5) * 100}svh` }}
      >
        <div className="sticky top-0 h-svh w-full overflow-hidden hero-">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage: [
                "linear-gradient(var(--color-grid-major, #dcdfe5) 1px, transparent 1px)",
                "linear-gradient(90deg, var(--color-grid-major, #dcdfe5) 1px, transparent 1px)",
                "linear-gradient(var(--color-grid-minor, #ececf0) 1px, transparent 1px)",
                "linear-gradient(90deg, var(--color-grid-minor, #ececf0) 1px, transparent 1px)",
              ].join(","),
              backgroundSize: "80px 80px, 80px 80px, 16px 16px, 16px 16px",
              backgroundPosition: "center top",
              // maskImage: "linear-gradient(to bottom, transparent, #000 30%)",
              // WebkitMaskImage:
              //   "linear-gradient(to bottom, transparent, #000 30%)",
            }}
          />
          <Scene progress={progress} mobile={mobile} />

          {/* fade behind the text: left on desktop, bottom on mobile */}
          {/* <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-1/2 bg-gradient-to-r from-white via-white/60 to-transparent md:block" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-white via-white/80 to-transparent md:hidden" /> */}

          {/* text, bottom left */}
          <div className="absolute inset-x-0 bottom-0 px-6 pb-10 md:px-16 md:pb-20">
            <div className="grid max-w-2xl">
              {FEATURES.map((f, i) => (
                <article
                  key={f.title}
                  aria-hidden={active !== i}
                  className={`col-start-1 row-start-1 transition-all duration-500 ease-out ${
                    active === i
                      ? "translate-y-0 opacity-100"
                      : "pointer-events-none translate-y-4 opacity-0"
                  }`}
                >
                  <h3 className="text-4xl font-light leading-[1.05] tracking-tight md:text-7xl">
                    {f.title}
                  </h3>
                  <p className="mt-5 max-w-lg text-lg leading-relaxed text-black/60 md:text-xl">
                    {f.text}
                  </p>
                </article>
              ))}
            </div>

            {/* progress */}
            <div className="mt-8 flex items-center gap-2">
              {FEATURES.map((f, i) => (
                <span
                  key={f.title}
                  className={`h-1 rounded-full transition-all duration-500 ${
                    active === i ? "w-10 bg-black" : "w-4 bg-black/20"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
