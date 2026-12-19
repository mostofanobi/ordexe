"use client";

import { useId, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const BLUE = "#3b8bff";
const GREY = "#8a8d96";
const DIM = "#c8cad1";

const CONFIG = {
  heading: ["Get started in", "4 simple steps"],
  subheading:
    "Create your store, add products, get orders on WhatsApp and manage your customers, all from one place.",
  drawDuration: 8, // seconds to fill, about 2s per step
  exitDuration: 8, // seconds to empty (same as drawDuration)
  holdDelay: 1.4,
  hoverSpeed: 0.6, // timeline speed while hovering (1 = normal)
  enterSpan: 0.85, // how much of a segment an illustration takes to build
  exitSpan: 0.85, // how much of a segment it takes to dismantle
};

/* ---------------- helpers ---------------- */
const iso = (x: number, y: number, z = 0): [number, number] => [
  (x - y) * 0.866,
  (x + y) * 0.5 - z,
];
const str = (p: number[][]) => p.map((q) => q.join(",")).join(" ");
const clamp = (v: number) => Math.max(0, Math.min(1, v));
// overshoots a little before settling: gives pieces weight and bounce
const easeOutBack = (t: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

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

/* Dashed isometric ground grid + outline + corner crosshairs.
   A blue scan line sweeps across it while the step builds. */
function Grid({
  half = 125,
  step = 25,
  show = 1,
  build = 0,
}: {
  half?: number;
  step?: number;
  show?: number;
  build?: number;
}) {
  const ticks: number[] = [];
  for (let v = -half; v <= half; v += step) ticks.push(v);
  const lines = ticks
    .map(
      (v) =>
        `M${iso(-half, v)}L${iso(half, v)}M${iso(v, -half)}L${iso(v, half)}`,
    )
    .join("");
  const corners: [number, number][] = [
    [-half, -half],
    [half, -half],
    [half, half],
    [-half, half],
  ];
  const sweep = -half + 2 * half * build;
  const sweepOpacity = Math.sin(Math.PI * clamp(build));
  return (
    <g fill="none" style={{ opacity: show }}>
      <path d={lines} stroke={DIM} strokeWidth={1} strokeDasharray="2 5" />
      <polygon
        points={str(corners.map(([x, y]) => iso(x, y)))}
        stroke={GREY}
        strokeWidth={1}
        strokeDasharray="6 5"
        opacity={0.55}
      />
      {corners.map(([x, y]) => {
        const [px, py] = iso(x, y);
        return (
          <path
            key={`${x}${y}`}
            stroke={GREY}
            strokeWidth={1}
            d={`M${px - 6},${py}H${px + 6}M${px},${py - 6}V${py + 6}`}
          />
        );
      })}
      {[0, 10, 22].map((o, i) => {
        const v = Math.min(half, Math.max(-half, sweep - o));
        return (
          <path
            key={o}
            d={`M${iso(v, -half)}L${iso(v, half)}`}
            stroke={BLUE}
            strokeWidth={1.4 - i * 0.4}
            strokeDasharray="4 3"
            opacity={sweepOpacity * (1 - i * 0.4)}
          />
        );
      })}
    </g>
  );
}

/* A block. `show` goes 0 to 1 and is eased with an overshoot.
   grow: extrudes up from the ground. drop / dx / dy: arrives from that offset. */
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
  grow = false,
  drop = 0,
  dx = 0,
  dy = 0,
  lift = 0,
  ripple = false,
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
  grow?: boolean;
  drop?: number;
  dx?: number;
  dy?: number;
  lift?: number; // how far this layer floats up on hover / press (exploded view)
  ripple?: boolean;
  children?: React.ReactNode;
}) {
  const t = clamp(show);
  if (t <= 0) return null;
  const e = easeOutBack(t);
  const he = grow ? Math.max(0.01, h * e) : h;
  const [tx, ty] = iso(dx * (1 - e), dy * (1 - e), drop * (1 - e));

  const ring = [
    [x + w - r, y + d - r, 0],
    [x + r, y + d - r, 90],
    [x + r, y + r, 180],
    [x + w - r, y + r, 270],
  ].flatMap(([cx, cy, a]) =>
    [0, 22.5, 45, 67.5, 90].map((s) => {
      const q = ((a + s) * Math.PI) / 180;
      return [cx + r * Math.cos(q), cy + r * Math.sin(q)];
    }),
  );
  const at = (level: number) => ring.map(([u, v]) => iso(u, v, level));

  // ripple spreads over the surface it lands on
  const rp = clamp((t - 0.5) / 0.5);
  const ringPts =
    ripple && rp > 0 && rp < 1
      ? Array.from({ length: 36 }, (_, i) => {
          const q = (i / 36) * Math.PI * 2;
          const rad = Math.max(w, d) * 0.5 + rp * 45;
          return iso(
            x + w / 2 + rad * Math.cos(q),
            y + d / 2 + rad * Math.sin(q),
            z,
          );
        })
      : null;

  return (
    <>
      {t < 1 && (
        <polygon
          points={str(at(z))}
          fill="none"
          stroke={BLUE}
          strokeDasharray="3 3"
          style={{ opacity: Math.sin(Math.PI * t) * 0.8 }}
        />
      )}
      {ringPts && (
        <polygon
          points={str(ringPts)}
          fill="none"
          stroke={BLUE}
          strokeWidth={1.2}
          style={{ opacity: (1 - rp) * 0.55 }}
        />
      )}
      <g
        transform={`translate(${tx} ${ty})`}
        stroke={color}
        style={{ opacity: clamp(t * 3) }}
      >
        <g
          style={{
            transform: `translateY(calc(var(--hot, 0) * -${lift}px))`,
            transition: "transform .5s cubic-bezier(.2,.8,.2,1)",
          }}
        >
          <g className="transition-transform duration-300 hover:-translate-y-2">
            <polygon points={str(hull([...at(z), ...at(z + he)]))} />
            <polygon points={str(at(z + he))} />
            {children && (
              <g
                transform={`translate(0 ${grow ? h - he : 0})`}
                style={{ opacity: grow ? clamp((t - 0.55) / 0.45) : 1 }}
              >
                {children}
              </g>
            )}
          </g>
        </g>
      </g>
    </>
  );
}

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

// text that types itself out as p goes 0 to 1
const Label = ({
  x,
  y,
  z,
  children,
  p = 1,
  color = "#1c1d22",
}: {
  x: number;
  y: number;
  z: number;
  children: string;
  p?: number;
  color?: string;
}) => (
  <text
    transform={`matrix(.866 .5 -.866 .5 ${iso(x, y, z)})`}
    fill={color}
    stroke="none"
    fontSize="12"
  >
    {children.slice(0, Math.ceil(children.length * clamp(p)))}
  </text>
);

/* ------------- illustrations: each builds as s(k) goes 0 to 1 ------------- */
type Build = (k: number) => number;

const Store = (s: Build) => (
  <>
    {/* ground plate */}
    <Solid x={-105} y={-90} w={210} d={180} h={10} r={18} show={s(-1)} grow />

    {/* shop body: lit windows with mullions, door with handle */}
    <Solid
      x={-75}
      y={-60}
      w={150}
      d={90}
      h={80}
      z={10}
      r={6}
      show={s(0)}
      grow
      ripple
      lift={8}
    >
      {[-58, -12, 22].map((x, i) => {
        const door = i === 1;
        const w = door ? 24 : 36;
        const [lo, hi] = door ? [10, 50] : [22, 48];
        const o = s(1.0 + [0, 0.4, 0.2][i]);
        const mx = x + w / 2;
        const mz = (lo + hi) / 2;
        return (
          <g key={x} style={{ opacity: o }}>
            <polygon
              stroke={door ? GREY : DIM}
              fill={door ? "#f4f8ff" : "#eaf2ff"}
              points={str([
                iso(x, 30, hi),
                iso(x + w, 30, hi),
                iso(x + w, 30, lo),
                iso(x, 30, lo),
              ])}
            />
            {door ? (
              <path
                stroke={BLUE}
                strokeWidth={2}
                d={`M${iso(x + w - 6, 30, 26)}L${iso(x + w - 6, 30, 33)}`}
              />
            ) : (
              <path
                stroke={DIM}
                fill="none"
                d={`M${iso(mx, 30, hi)}L${iso(mx, 30, lo)}M${iso(x, 30, mz)}L${iso(x + w, 30, mz)}`}
              />
            )}
          </g>
        );
      })}
    </Solid>

    {/* blue welcome path to the door */}
    <Solid
      x={-14}
      y={34}
      w={28}
      d={54}
      h={2}
      z={10}
      r={4}
      color={BLUE}
      show={s(1.0)}
      grow
    />

    {/* planter + bush on the left */}
    <Solid
      x={-95}
      y={56}
      w={26}
      d={26}
      h={12}
      z={10}
      r={5}
      show={s(1.5)}
      grow
      lift={6}
    />
    <Solid
      x={-92}
      y={59}
      w={20}
      d={20}
      h={22}
      z={22}
      r={10}
      show={s(1.9)}
      drop={30}
      lift={14}
    />

    {/* parcels waiting out front: orders are coming in */}
    <Solid
      x={45}
      y={58}
      w={34}
      d={26}
      h={18}
      z={10}
      r={3}
      show={s(2.2)}
      grow
      lift={8}
    >
      <path
        fill="none"
        stroke={BLUE}
        d={`M${iso(62, 58, 28)}L${iso(62, 84, 28)}`}
      />
    </Solid>
    <Solid
      x={52}
      y={62}
      w={20}
      d={16}
      h={12}
      z={28}
      r={3}
      color={BLUE}
      show={s(2.6)}
      drop={40}
      lift={16}
    />

    {/* striped awning over the entrance */}
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <Solid
        key={i}
        x={-75 + i * 25}
        y={30}
        w={25}
        d={26}
        h={4}
        z={58}
        r={3}
        color={i % 2 ? GREY : BLUE}
        show={s(1.2 + i * 0.12)}
        drop={30}
        lift={12}
      />
    ))}

    {/* roof */}
    <Solid
      x={-85}
      y={-60}
      w={170}
      d={112}
      h={10}
      z={90}
      show={s(2.1)}
      drop={90}
      ripple
      lift={18}
    />

    {/* billboard posts + floating URL sign */}
    {[-52, 46].map((x) => (
      <Solid
        key={x}
        x={x}
        y={-18}
        w={6}
        d={6}
        h={40}
        z={100}
        r={3}
        show={s(2.6)}
        grow
        lift={24}
      />
    ))}
    <Solid
      x={-70}
      y={-30}
      w={140}
      d={28}
      h={8}
      z={140}
      r={14}
      color={BLUE}
      show={s(2.9)}
      drop={110}
      lift={34}
    >
      <Label x={-55} y={-12} z={148} p={s(3.4)}>
        yourstore.ordexe.app
      </Label>
    </Solid>
  </>
);

const Catalog = (s: Build) => (
  <>
    <Solid x={-105} y={-105} w={210} d={210} h={10} r={18} show={s(-1)} grow />
    {Array.from({ length: 9 }, (_, k) => {
      const x = -90 + (k % 3) * 64;
      const y = -90 + Math.floor(k / 3) * 64;
      const h = 20 + ((k * 7) % 4) * 11;
      const hero = k === 4;
      return (
        <Solid
          key={k}
          x={x}
          y={y}
          w={50}
          d={50}
          h={h}
          z={10}
          show={s(hero ? 3.1 : k * 0.34)}
          grow
          ripple={hero}
          lift={hero ? 22 : 8}
          color={hero ? BLUE : GREY}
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

const Chat = (s: Build) => (
  <>
    <Solid x={-60} y={-100} w={120} d={200} h={14} r={22} show={s(-1)} grow />
    <Solid x={-20} y={-92} w={40} d={8} h={2} z={14} r={4} show={s(-1)} />
    {[0, 1, 2, 3].map((k) => {
      const x = k === 3 ? -20 : -46;
      const y = -72 + k * 41;
      const z = 30 + k * 6;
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
          show={s(k * 0.9)}
          // customer messages slide in from the left, our reply from the right
          dx={k === 3 ? 80 : -80}
          drop={24}
          lift={8 + k * 7}
          color={k === 3 ? BLUE : GREY}
        >
          <Lines x={x + 12} y={y + 11} z={z + 8} len={38} />
        </Solid>
      );
    })}
  </>
);

const Customers = (s: Build) => (
  <>
    <Solid x={-105} y={-105} w={210} d={210} h={10} r={18} show={s(-1)} grow />
    {[0, 1, 2].map((k) => {
      const y = -82 + k * 60;
      return (
        <g key={k}>
          <Solid
            x={-85}
            y={y}
            w={170}
            d={46}
            h={8}
            z={14}
            r={12}
            show={s(k * 0.8)}
            dx={110}
            lift={6 + k * 4}
            color={k === 1 ? BLUE : GREY}
          >
            <Lines x={-25} y={y + 17} z={22} len={80} />
          </Solid>
          {/* avatar */}
          <Solid
            x={-72}
            y={y + 8}
            w={30}
            d={30}
            h={16}
            z={24}
            r={15}
            show={s(k * 0.8 + 0.5)}
            drop={40}
            lift={14 + k * 4}
            color={k === 1 ? BLUE : GREY}
          />
        </g>
      );
    })}
    <Solid
      x={-30}
      y={-20}
      w={120}
      d={28}
      h={8}
      z={95}
      r={14}
      color={BLUE}
      show={s(3)}
      drop={100}
      lift={34}
    >
      <Label x={-15} y={-2} z={103} p={s(3.4)}>
        Repeat buyer
      </Label>
    </Solid>
  </>
);

const STEPS = [
  {
    title: "Create your store",
    short: "Store",
    text: "Sign up and get your own store link in minutes.",
    art: Store,
  },
  {
    title: "Add products",
    short: "Products",
    text: "Photos, variants, prices and stock in one catalog.",
    art: Catalog,
  },
  {
    title: "Get orders on WhatsApp",
    short: "Orders",
    text: "Items, total and customer details arrive ready to confirm.",
    art: Chat,
  },
  {
    title: "Manage your customers",
    short: "Customers",
    text: "See who ordered, what they bought and who came back.",
    art: Customers,
  },
];

// illustration canvas: wide enough for the ground grid
const VB = { x: -230, y: -215, w: 460, h: 350 };

/* One illustration + its grid. Used once per column on desktop and once in the
   single mobile stage, so ids have to be unique per instance. */
function Art({
  step,
  b,
  id,
  className,
  align,
}: {
  step: (typeof STEPS)[number];
  b: number;
  id: string;
  className?: string;
  align: string;
}) {
  const gid = `${id}-g`;
  const mid = `${id}-m`;
  return (
    <svg
      aria-hidden
      viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`}
      preserveAspectRatio={align}
      className={className}
      fill="#fff"
      strokeWidth={1.4}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        <radialGradient id={gid}>
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.72" stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </radialGradient>
        <mask
          id={mid}
          maskUnits="userSpaceOnUse"
          x={-260}
          y={-200}
          width={520}
          height={400}
        >
          <rect
            x={-260}
            y={-200}
            width={520}
            height={400}
            fill={`url(#${gid})`}
          />
        </mask>
      </defs>
      {/* <g mask={`url(#${mid})`}>
        <Grid show={clamp(b * 8)} build={b} />
      </g> */}
      {/* each piece gets a long window so the motion reads as a sequence */}
      {step.art((k) => clamp((b * 6.4 - 1 - k) / 1.6))}
    </svg>
  );
}

type Progress = { b: number[]; on: boolean[]; out: boolean };
const EMPTY: Progress = {
  b: [0, 0, 0, 0],
  on: [false, false, false, false],
  out: false,
};

export default function HeroSteps() {
  const uid = useId().replace(/:/g, "");
  const root = useRef<HTMLElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const track = useRef<SVGPathElement>(null);
  const progress = useRef<SVGPathElement>(null);
  const controls = useRef({
    seek: (_: number) => {},
    hover: (_: boolean) => {},
  });
  const drag = useRef<number | null>(null);

  // how built each illustration is (0 to 1), which dots are lit, and whether
  // the line is currently emptying
  const [prog, setProg] = useState<Progress>(EMPTY);
  const [hot, setHot] = useState(-1); // desktop hover
  const [pressed, setPressed] = useState(false); // mobile press-and-hold
  const [reduced, setReduced] = useState(false);
  const [pick, setPick] = useState(0); // only used with reduced motion

  useGSAP(
    () => {
      const wrapEl = wrap.current!;
      const line = progress.current!;
      // len: real length of the drawn line. total: len plus a virtual run-out
      // after the last dot on mobile, so the last step gets as much time as
      // the others.
      const geo = { len: 0, total: 0, anchors: [] as number[] };
      const state = { p: 0 }; // 0→1 fills, 1→2 empties, both left to right

      const buildPath = () => {
        const wr = wrapEl.getBoundingClientRect();
        const W = wrapEl.offsetWidth;
        const pts = Array.from(wrapEl.querySelectorAll(".hero-dot"), (el) => {
          const r = el.getBoundingClientRect();
          return {
            x: r.left - wr.left + r.width / 2,
            y: r.top - wr.top + r.height / 2,
          };
        });
        const desktop = window.matchMedia("(min-width: 1024px)").matches;
        const y = pts[0].y;
        const gap = desktop ? 0 : pts[1].x - pts[0].x;

        // Desktop: full-width line. Mobile/tablet: line from first to last dot.
        const d = desktop
          ? `M 0 ${y} H ${W}`
          : `M ${pts[0].x} ${y} H ${pts[3].x}`;

        track.current!.setAttribute("d", d);
        line.setAttribute("d", d);
        geo.len = line.getTotalLength();
        geo.total = geo.len + gap;
        line.style.strokeDasharray = `${geo.len}`;

        // path length closest to each dot
        const samples = Array.from({ length: 501 }, (_, i) => {
          const l = (geo.len * i) / 500;
          const p = line.getPointAtLength(l);
          return { x: p.x, y: p.y, l };
        });
        geo.anchors = pts.map(
          (a) =>
            samples.reduce((best, s) =>
              Math.hypot(s.x - a.x, s.y - a.y) <
              Math.hypot(best.x - a.x, best.y - a.y)
                ? s
                : best,
            ).l,
        );
      };

      const segment = (i: number) =>
        (geo.anchors[i + 1] ?? geo.total) - geo.anchors[i];

      /* ---- THE SYNC: everything is derived from the line's position ---- */
      const render = () => {
        const head = Math.min(state.p, 1) * geo.total;
        const tail = Math.max(state.p - 1, 0) * geo.total;
        line.style.strokeDashoffset =
          state.p <= 1
            ? `${geo.len - Math.min(head, geo.len)}`
            : `${-Math.min(tail, geo.len)}`;

        const b = geo.anchors.map((a, i) => {
          const enter = clamp((head - a) / (segment(i) * CONFIG.enterSpan));
          const exit = clamp((tail - a) / (segment(i) * CONFIG.exitSpan));
          return Math.round(enter * (1 - exit) * 100) / 100;
        });
        // a dot is lit once the fill reaches it and goes dark the instant
        // the emptying line passes it
        const on = geo.anchors.map((a) => head > a && tail <= a);
        const out = state.p > 1;

        setProg((prev) =>
          prev.b.join() === b.join() &&
          prev.on.join() === on.join() &&
          prev.out === out
            ? prev
            : { b, on, out },
        );
      };

      buildPath();
      const ro = new ResizeObserver(() => {
        buildPath();
        render();
      });
      ro.observe(wrapEl);

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        state.p = 1;
        line.style.strokeDashoffset = "0";
        setReduced(true);
        setProg({
          b: [1, 1, 1, 1],
          on: [true, true, true, true],
          out: false,
        });
        return () => ro.disconnect();
      }

      const master = gsap.timeline({
        repeat: -1,
        repeatDelay: CONFIG.holdDelay,
        onUpdate: render,
      });
      master
        .to(state, { p: 1, duration: CONFIG.drawDuration, ease: "none" })
        .to(
          state,
          { p: 2, duration: CONFIG.exitDuration, ease: "none" },
          `+=${CONFIG.holdDelay}`,
        );

      let visible = true;
      let hovering = false;
      // offscreen: pause. hovering: ease down to a gentle slow-down instead of stopping.
      const sync = () => {
        master.paused(!visible);
        gsap.to(master, {
          timeScale: hovering ? CONFIG.hoverSpeed : 1,
          duration: 0.6,
          ease: "power2.out",
          overwrite: true,
        });
      };

      controls.current = {
        // jump to the moment this step is fully built
        seek: (i) => {
          const at = geo.anchors[i] + segment(i) * 0.9;
          master.time((at / geo.total) * CONFIG.drawDuration);
        },
        hover: (on) => {
          hovering = on;
          sync();
        },
      };

      ScrollTrigger.create({
        trigger: root.current,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => {
          visible = self.isActive;
          sync();
        },
      });

      return () => ro.disconnect();
    },
    { scope: root },
  );

  /* ---- mobile stage: show the one step that is currently animating ---- */
  const building = prog.b.findIndex((v) => v > 0 && v < 1);
  const visibleIdx = prog.b.reduce((a, v, i) => (v > 0 ? i : a), -1);
  const firstIdx = prog.b.findIndex((v) => v > 0);
  const auto =
    building !== -1
      ? building
      : prog.out
        ? Math.max(firstIdx, 0)
        : Math.max(visibleIdx, 0);
  const active = reduced ? pick : auto;

  const goTo = (i: number) => {
    const n = Math.max(0, Math.min(STEPS.length - 1, i));
    if (reduced) setPick(n);
    else controls.current.seek(n);
  };

  const step = STEPS[active];

  return (
    <section
      id="hero"
      ref={root}
      className="relative flex min-h-svh flex-col overflow-hidden bg-neutral-50 lg:h-svh"
    >
      <style>{`
        @keyframes heroStage { from { opacity: 0 } to { opacity: 1 } }
        .hero-stage { animation: heroStage .45s ease both }
        @media (prefers-reduced-motion: reduce) { .hero-stage { animation: none } }
      `}</style>

      {/* soft light behind the copy */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_40%_at_50%_28%,#3b8bff14,transparent_70%)]"
      />

      {/* ---------- copy: centred, takes the free middle space on desktop ---------- */}
      <div className="relative z-10 flex flex-col items-center justify-center px-6 py-12 text-center lg:h-1/2 lg:py-[4vh]">
        <h1 className="text-balance text-5xl font-light leading-[0.98] tracking-tight text-neutral-900 sm:text-6xl lg:whitespace-nowrap lg:text-[length:clamp(2.5rem,min(7.5vh,5vw),5.5rem)]">
          {CONFIG.heading[0]} <br className="lg:hidden" />
          {CONFIG.heading[1]}
        </h1>
        <p className="mt-5 max-w-xl text-base leading-snug text-neutral-700 sm:text-lg lg:mt-[2.2vh] lg:text-[length:clamp(15px,2.3vh,19px)]">
          {CONFIG.subheading}
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 lg:mt-[3vh]">
          <a
            href="#"
            className="rounded-lg bg-[#3b8bff] px-5 py-3 text-sm font-medium text-white shadow-[0_6px_16px_-6px_#3b8bff] transition hover:bg-[#2f7cf0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b8bff]"
          >
            Create your store
          </a>
          <a
            href="#hero"
            className="text-sm text-neutral-800 underline decoration-neutral-300 underline-offset-4 transition hover:decoration-neutral-800"
          >
            See how it works
          </a>
        </div>
      </div>

      {/* ---------- timeline (+ illustrations on desktop) ---------- */}
      <div className="relative flex flex-1 flex-col justify-center border-t border-neutral-200/80 py-8 lg:h-1/2 lg:flex-none lg:py-[3vh]">
        {/* blueprint grid: 2 major + 2 minor line layers, fades in from the top edge */}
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
        <div ref={wrap} className="relative z-10 px-6 lg:px-0">
          <svg
            aria-hidden
            className="pointer-events-none absolute inset-0 size-full overflow-visible"
            fill="none"
          >
            <path ref={track} stroke="#d9dbd3" strokeWidth={1.5} />
            <path ref={progress} stroke={BLUE} strokeWidth={1.5} />
          </svg>

          <ol className="relative m-0 grid list-none grid-cols-4 gap-2 p-0 lg:gap-6 lg:pl-[8%] lg:pr-[4%]">
            {STEPS.map((s, i) => {
              const on = prog.on[i];
              return (
                <li
                  key={s.title}
                  onPointerEnter={(e) => {
                    if (e.pointerType !== "mouse") return;
                    controls.current.hover(true);
                    setHot(i);
                  }}
                  onPointerLeave={() => {
                    controls.current.hover(false);
                    setHot(-1);
                  }}
                  onClick={() => goTo(i)}
                  style={{ "--hot": hot === i ? 1 : 0 } as React.CSSProperties}
                  className="relative cursor-pointer pt-6 text-center lg:pt-0 lg:text-left"
                >
                  <span
                    aria-hidden
                    className={`hero-dot absolute left-1/2 top-2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 transition-[background-color,border-color,box-shadow] duration-300 lg:left-2 ${
                      on
                        ? "border-[#3b8bff] bg-[#3b8bff] shadow-[0_0_0_8px_#3b8bff33]"
                        : "border-[#c4c7bd] bg-neutral-50"
                    }`}
                  />
                  <h3
                    className={`font-light tracking-tight transition-colors ${
                      i === active ? "text-neutral-900" : "text-neutral-400"
                    } ${on ? "lg:text-neutral-900" : "lg:text-neutral-400"} text-xs sm:text-base lg:mt-8 lg:text-[clamp(17px,2vh,22px)]`}
                  >
                    <button
                      type="button"
                      className="text-inherit focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3b8bff] lg:text-left"
                    >
                      {/* <span className="lg:hidden">{s.short}</span> */}
                      <span className="lg:inline">{s.title}</span>
                    </button>
                  </h3>

                  {/* desktop: one illustration per column */}
                  <Art
                    step={s}
                    b={prog.b[i]}
                    id={`${uid}-d${i}`}
                    align="xMinYMid meet"
                    className="-ml-2 mt-1 hidden w-full overflow-visible lg:block lg:max-h-[27vh]"
                  />
                </li>
              );
            })}
          </ol>
        </div>

        {/* ---------- mobile / tablet: one big illustration at a time ---------- */}
        <div className="relative z-10 mx-auto mt-6 w-full max-w-md px-6 sm:max-w-lg lg:hidden">
          <div
            key={active}
            className="hero-stage touch-pan-y select-none"
            style={{ "--hot": pressed ? 1 : 0 } as React.CSSProperties}
            onPointerDown={(e) => {
              drag.current = e.clientX;
              setPressed(true);
            }}
            onPointerUp={(e) => {
              setPressed(false);
              if (drag.current !== null) {
                const dx = e.clientX - drag.current;
                if (Math.abs(dx) > 50) goTo(active + (dx < 0 ? 1 : -1));
              }
              drag.current = null;
            }}
            onPointerCancel={() => {
              setPressed(false);
              drag.current = null;
            }}
            onPointerLeave={() => {
              setPressed(false);
              drag.current = null;
            }}
          >
            <Art
              step={step}
              b={prog.b[active]}
              id={`${uid}-m`}
              align="xMidYMid meet"
              className="w-full overflow-visible"
            />
          </div>

          <div key={`t${active}`} className="hero-stage mt-1 text-center">
            <p className="text-sm font-medium text-[#3b8bff]">
              Step {active + 1} of {STEPS.length}
            </p>
            <h2 className="mt-1 text-2xl font-light tracking-tight text-neutral-900">
              {step.title}
            </h2>
            <p className="mx-auto mt-1.5 max-w-xs text-sm leading-snug text-neutral-600">
              {step.text}
            </p>
          </div>
          <p className="mt-4 text-center text-xs text-neutral-400">
            Swipe to change step. Press and hold to pull the layers apart.
          </p>
        </div>
      </div>
    </section>
  );
}
