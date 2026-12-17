"use client";

import { useEffect, useState, type ReactNode } from "react";

const ACCENT = "#3b8bff";
const EDGE = "#5b5d64";
const EASE =
  "transition-all duration-700 ease-[cubic-bezier(.32,.72,0,1)] motion-reduce:transition-none";

/* ---------- isometric drawing ---------- */

const point = (x: number, y: number, z: number) =>
  `${200 + (x - y) * 0.866},${175 + (x + y) * 0.5 - z}`;

const shape = (...p: [number, number, number][]) =>
  p.map((v) => point(...v)).join(" ");

type BoxProps = {
  x: number;
  y: number;
  w: number;
  d: number;
  h: number;
  z?: number;
  lift?: number;
  active?: boolean;
  hidden?: boolean;
  children?: ReactNode;
};

function Box({
  x,
  y,
  w,
  d,
  h,
  z = 0,
  lift = 0,
  active,
  hidden,
  children,
}: BoxProps) {
  const X = x + w,
    Y = y + d,
    Z = z + h;
  return (
    <g
      className={EASE}
      style={{ transform: `translateY(${-lift}px)`, opacity: hidden ? 0 : 1 }}
      fill="#000"
      stroke={active ? ACCENT : EDGE}
    >
      <polygon points={shape([x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z])} />
      <polygon points={shape([X, y, z], [X, Y, z], [X, Y, Z], [X, y, Z])} />
      <polygon points={shape([x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z])} />
      {children}
    </g>
  );
}

const Line = ({
  a,
  b,
}: {
  a: [number, number, number];
  b: [number, number, number];
}) => <polyline points={shape(a, b)} fill="none" />;

/* ---------- figures ---------- */

// Items, total and customer details land on the phone, then get confirmed
const Orders = (step: number) => (
  <>
    <Box x={-65} y={-95} w={130} d={190} h={12} />
    {[0, 1, 2].map((i) => {
      const y = -75 + i * 55;
      const on = step >= i;
      return (
        <Box
          key={i}
          x={-45}
          y={y}
          w={90}
          d={40}
          h={8}
          z={12}
          lift={on ? 22 : 0}
          hidden={!on}
          active={step === i || step === 3}
        >
          <Line a={[-32, y + 14, 20]} b={[28, y + 14, 20]} />
          <Line a={[-32, y + 27, 20]} b={[6, y + 27, 20]} />
        </Box>
      );
    })}
    <polyline
      points="276,104 287,115 309,88"
      fill="none"
      stroke={ACCENT}
      strokeWidth={3}
      className={EASE}
      style={{ opacity: step === 3 ? 1 : 0 }}
    />
  </>
);

// One category at a time lifts out of the catalog
const Catalog = (step: number) => (
  <>
    <Box x={-90} y={-90} w={180} d={180} h={8} />
    {[0, 1, 2].flatMap((row) =>
      [0, 1, 2].map((col) => {
        const x = -75 + col * 55,
          y = -75 + row * 55,
          h = 22 + ((row + col) % 3) * 10;
        return (
          <Box
            key={`${row}-${col}`}
            x={x}
            y={y}
            w={40}
            d={40}
            h={h}
            z={8}
            lift={step === col ? 30 : 0}
            active={step === col}
          >
            <Line a={[x + 20, y, 8 + h]} b={[x + 20, y + 40, 8 + h]} />
          </Box>
        );
      }),
    )}
  </>
);

// A coupon hops between delivery options with different fees
const Delivery = (step: number) => (
  <>
    <Box x={-105} y={-45} w={210} d={90} h={8} />
    {[0, 1, 2].map((i) => {
      const x = -90 + i * 65,
        h = 25 + i * 28,
        on = step === i;
      return (
        <g key={i}>
          <Box
            x={x}
            y={-25}
            w={50}
            d={50}
            h={h}
            z={8}
            lift={on ? 10 : 0}
            active={on}
          />
          <Box
            x={x + 5}
            y={-18}
            w={40}
            d={36}
            h={5}
            z={h + 30}
            lift={on ? 14 : 0}
            hidden={!on}
            active
          >
            <Line a={[x + 14, 9, h + 35]} b={[x + 36, -9, h + 35]} />
          </Box>
        </g>
      );
    })}
  </>
);

// The store pulls apart into page, banner, sections and menu, under its own address
const Domain = (step: number) => (
  <>
    <Box x={-80} y={-80} w={160} d={160} h={8} active={step === 0} />
    <Box
      x={-65}
      y={-20}
      w={60}
      d={85}
      h={6}
      z={10}
      lift={step * 14}
      active={step > 0}
    />
    <Box
      x={5}
      y={-20}
      w={60}
      d={85}
      h={6}
      z={10}
      lift={step * 14}
      active={step > 0}
    />
    <Box
      x={-65}
      y={-65}
      w={130}
      d={35}
      h={6}
      z={16}
      lift={step * 24}
      active={step > 1}
    />
    <Box
      x={-65}
      y={45}
      w={130}
      d={20}
      h={5}
      z={22}
      lift={step * 32}
      active={step > 2}
    />
    <text
      x="200"
      y="300"
      textAnchor="middle"
      fontSize="15"
      fill={step === 3 ? ACCENT : "#8a8f98"}
    >
      {step === 3 ? "yourbrand.com on Pro" : "yourstore.ordexe.app"}
    </text>
  </>
);

/* ---------- interaction ---------- */

function Figure({
  draw,
  steps,
  label,
}: {
  draw: (step: number) => ReactNode;
  steps: number;
  label: string;
}) {
  const [step, setStep] = useState(0);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (held || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const id = setInterval(() => setStep((s) => (s + 1) % steps), 1600);
    return () => clearInterval(id);
  }, [held, steps]);

  return (
    <svg
      viewBox="0 0 400 320"
      role="img"
      aria-label={label}
      tabIndex={0}
      className="mx-auto w-full max-w-md cursor-pointer touch-pan-y select-none outline-offset-4 focus-visible:outline focus-visible:outline-[#3b8bff]"
      strokeWidth={1}
      strokeLinejoin="round"
      strokeLinecap="round"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const i = Math.floor(((e.clientX - r.left) / r.width) * steps);
        setHeld(true);
        setStep(Math.max(0, Math.min(steps - 1, i)));
      }}
      onPointerLeave={() => setHeld(false)}
      onBlur={() => setHeld(false)}
      onKeyDown={(e) => {
        const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!dir) return;
        e.preventDefault();
        setHeld(true);
        setStep((s) => (s + dir + steps) % steps);
      }}
    >
      {draw(step)}
    </svg>
  );
}

/* ---------- section ---------- */

const FEATURES = [
  {
    title: "Orders straight to WhatsApp.",
    text: "Shoppers check out on your store and the order arrives in your WhatsApp with the items, total and customer details, ready to confirm. Every order is also saved in your dashboard.",
    draw: Orders,
    steps: 4,
  },
  {
    title: "Your catalog, organized.",
    text: "Add products with photos, variants, prices and stock, group them into categories, and import or export your catalog as CSV.",
    draw: Catalog,
    steps: 3,
  },
  {
    title: "Discounts and delivery your way.",
    text: "Create coupon codes, automatic order value discounts and free delivery offers, and set delivery options with their own fees.",
    draw: Delivery,
    steps: 3,
  },
  {
    title: "Your store, your domain.",
    text: "Every store gets its own address at yourstore.ordexe.app. Customize the banner, sections and menu on any plan, and connect a domain you own on Pro.",
    draw: Domain,
    steps: 4,
  },
];

export default function FeaturesSection() {
  return (
    <section className="flex min-h-screen items-center bg-black px-6 py-20 text-white">
      <div className="mx-auto grid w-full max-w-6xl gap-px bg-white/10 md:grid-cols-2">
        {FEATURES.map((f) => (
          <article key={f.title} className="bg-black p-8 lg:p-12">
            <Figure draw={f.draw} steps={f.steps} label={f.title} />
            <h3 className="mt-6 text-2xl font-medium tracking-tight">
              {f.title}
            </h3>
            <p className="mt-3 max-w-prose leading-relaxed text-white/60">
              {f.text}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
