"use client";

import { ContactShadows } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/*
 * Hero scene: a silver laptop, built in code, whose screen cycles through dashboards for the three featured
 * analytics projects. Every figure on screen is a real finding from src/data; chart shapes without published
 * values are labelled "illustrative". Studio reflections come from a generated room (no downloads), a contact
 * shadow grounds it on the page, and the canvas is transparent. The cursor tilts it.
 */

const SW = 1024;
const SH = 640;
const INK = "#101828";
const SOFT = "#5b6577";
const ACCENT = "#3b4ee8";
const PERI = "#a9b8ff";
const CORAL = "#ff8a65";
const TECH = "#c2461f";

type Screen = {
  title: string;
  stack: string;
  kpis: [string, string][];
  chart: string;
  finding: string;
  draw: (x: CanvasRenderingContext2D, g: number, box: [number, number, number, number]) => void;
};

const ease = (t: number) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;

function rrect(x: CanvasRenderingContext2D, l: number, t: number, w: number, h: number, r: number, fill: string) {
  x.beginPath();
  x.roundRect(l, t, w, h, r);
  x.fillStyle = fill;
  x.fill();
}

const SCREENS: Screen[] = [
  {
    title: "Retail Sales and Profitability",
    stack: "MySQL · Excel · Power BI",
    kpis: [
      ["9,994", "sales records validated"],
      ["2.5%", "Furniture margin"],
      [">20%", "discounts lost money"],
    ],
    chart: "Profit by discount band · illustrative",
    finding: "Sales discounted above 20% lost money overall.",
    draw(x, g, [l, t, w, h]) {
      // Profit falls as discounts deepen, and turns negative past 20%.
      const v = [0.9, 0.75, 0.55, 0.3, -0.35, -0.6, -0.8];
      const zero = t + h * 0.58;
      const bw = w / v.length;
      x.fillStyle = "#e4e7f0";
      x.fillRect(l, zero, w, 2);
      v.forEach((y, i) => {
        const k = ease(g * 1.6 - i * 0.09);
        const bh = Math.abs(y) * h * 0.52 * k;
        const top = y > 0 ? zero - bh : zero + 2;
        rrect(x, l + i * bw + bw * 0.18, top, bw * 0.64, bh, 6, y > 0 ? (i < 2 ? ACCENT : PERI) : CORAL);
      });
    },
  },
  {
    title: "Saudi Beverage Sales",
    stack: "Python · Pandas · Power BI · synthetic data",
    kpis: [
      ["SAR 22.2M", "revenue · 7 regions"],
      ["77%", "from Makkah, Riyadh, Eastern"],
      ["36.9%", "Wholesale margin, the lowest"],
    ],
    chart: "Revenue by region · illustrative",
    finding: "Three regions drive 77% of revenue.",
    draw(x, g, [l, t, w, h]) {
      const v = [1, 0.86, 0.74, 0.22, 0.18, 0.14, 0.1];
      const bh = h / v.length;
      v.forEach((s, i) => {
        const k = ease(g * 1.6 - i * 0.08);
        rrect(x, l, t + i * bh + bh * 0.2, w * 0.96, bh * 0.6, 6, "#eef0f7");
        rrect(x, l, t + i * bh + bh * 0.2, Math.max(1, w * 0.96 * s * k), bh * 0.6, 6, i < 3 ? ACCENT : PERI);
      });
    },
  },
  {
    title: "E-Commerce Delivery Performance",
    stack: "SQL · Python · Pandas · Streamlit",
    kpis: [
      ["~99K", "marketplace orders"],
      ["8.1%", "arrived late"],
      ["9.3 of 12.6", "days spent in carrier transit"],
    ],
    chart: "Average review score by days late",
    finding: "Ratings fall from 4.29 to about 1.7 stars when orders are over a week late.",
    draw(x, g, [l, t, w, h]) {
      // Real endpoints (4.29 on time, ~1.7 over a week late); the path between them is illustrative.
      const pts = [4.29, 4.1, 3.6, 2.9, 2.3, 1.7];
      const px = (i: number) => l + 30 + (i / (pts.length - 1)) * (w - 70);
      const py = (s: number) => t + 16 + (1 - (s - 1) / 4) * (h - 40);
      x.fillStyle = "#e4e7f0";
      for (let s = 1; s <= 5; s++) x.fillRect(l, py(s), w, 1);
      const k = ease(g * 1.3);
      const n = (pts.length - 1) * k;
      x.beginPath();
      x.moveTo(px(0), py(pts[0]));
      for (let i = 1; i <= Math.floor(n); i++) x.lineTo(px(i), py(pts[i]));
      const f = n - Math.floor(n);
      if (f > 0 && Math.floor(n) < pts.length - 1) {
        const a = Math.floor(n);
        x.lineTo(px(a) + (px(a + 1) - px(a)) * f, py(pts[a]) + (py(pts[a + 1]) - py(pts[a])) * f);
      }
      x.strokeStyle = ACCENT;
      x.lineWidth = 6;
      x.lineJoin = x.lineCap = "round";
      x.stroke();
      x.font = `700 22px ${FONT()}`;
      x.fillStyle = ACCENT;
      x.fillText("4.29", px(0) - 10, py(pts[0]) - 16);
      if (k > 0.98) {
        x.beginPath();
        x.arc(px(pts.length - 1), py(1.7), 9, 0, Math.PI * 2);
        x.fillStyle = CORAL;
        x.fill();
        x.fillStyle = TECH;
        x.fillText("~1.7", px(pts.length - 1) - 30, py(1.7) - 20);
      }
      x.font = `500 18px ${FONT()}`;
      x.fillStyle = SOFT;
      x.fillText("on time", px(0) - 20, t + h + 4);
      x.fillText("over a week late", px(pts.length - 1) - 120, t + h + 4);
    },
  },
];

const FONT = () =>
  typeof document === "undefined" ? "sans-serif" : getComputedStyle(document.body).fontFamily || "sans-serif";

/** Paints one dashboard frame; g runs 0 to 1 as its charts draw in. */
function paint(x: CanvasRenderingContext2D, s: Screen, g: number) {
  const f = FONT();
  x.fillStyle = "#f6f7fb";
  x.fillRect(0, 0, SW, SH);
  // Title bar
  x.fillStyle = "#ffffff";
  x.fillRect(0, 0, SW, 74);
  x.fillStyle = "#e6e9f2";
  x.fillRect(0, 74, SW, 2);
  rrect(x, 32, 24, 26, 26, 7, ACCENT);
  x.fillStyle = INK;
  x.font = `800 28px ${f}`;
  x.fillText(s.title, 74, 47);
  x.font = `500 18px ${f}`;
  x.fillStyle = SOFT;
  x.textAlign = "right";
  x.fillText(s.stack, SW - 32, 46);
  x.textAlign = "left";

  // KPI tiles
  const tw = (SW - 64 - 32) / 3;
  s.kpis.forEach(([v, label], i) => {
    const l = 32 + i * (tw + 16);
    rrect(x, l, 96, tw, 112, 14, "#ffffff");
    x.globalAlpha = ease(g * 2 - i * 0.2);
    x.fillStyle = i === 1 ? TECH : ACCENT;
    x.font = `800 40px ${f}`;
    x.fillText(v, l + 22, 152);
    x.fillStyle = SOFT;
    x.font = `500 18px ${f}`;
    x.fillText(label, l + 22, 184);
    x.globalAlpha = 1;
  });

  // Chart card
  const cl = 32;
  const ct = 228;
  const cw = 600;
  const ch = SH - ct - 32;
  rrect(x, cl, ct, cw, ch, 14, "#ffffff");
  x.fillStyle = INK;
  x.font = `700 20px ${f}`;
  x.fillText(s.chart, cl + 22, ct + 38);
  s.draw(x, g, [cl + 24, ct + 62, cw - 48, ch - 96]);

  // Finding card
  const fl = cl + cw + 16;
  const fw = SW - fl - 32;
  rrect(x, fl, ct, fw, ch, 14, "#ffffff");
  rrect(x, fl + 22, ct + 24, 92, 30, 15, "#fff1ec");
  x.fillStyle = TECH;
  x.font = `700 16px ${f}`;
  x.fillText("Key finding", fl + 34, ct + 45);
  x.fillStyle = INK;
  x.font = `700 26px ${f}`;
  x.globalAlpha = ease(g * 1.4 - 0.3);
  let line = "";
  let y = ct + 100;
  for (const word of s.finding.split(" ")) {
    const test = line ? `${line} ${word}` : word;
    if (x.measureText(test).width > fw - 44) {
      x.fillText(line, fl + 22, y);
      line = word;
      y += 36;
    } else line = test;
  }
  x.fillText(line, fl + 22, y);
  x.globalAlpha = 1;
}

/** Repaints the laptop screen and flags its texture for upload. */
function redraw(screen: { ctx: CanvasRenderingContext2D; tex: THREE.CanvasTexture }, i: number, g: number) {
  paint(screen.ctx, SCREENS[i], g);
  screen.tex.needsUpdate = true;
}

/** A dark keyboard deck: rows of keys on the aluminium. */
function keyboardTexture() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 380;
  const x = c.getContext("2d")!;
  x.fillStyle = "#c9ced8";
  x.fillRect(0, 0, c.width, c.height);
  const rows = [14, 14, 13, 12, 11];
  const kw = 66;
  rows.forEach((n, r) => {
    const pad = (c.width - n * kw) / 2;
    for (let i = 0; i < n; i++) rrect(x, pad + i * kw + 4, 14 + r * 66, kw - 8, 56, 8, "#2a3040");
  });
  rrect(x, 290, 14 + 5 * 66, 444, 28, 8, "#2a3040");
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function Laptop({ reduced, mobile }: { reduced: boolean; mobile: boolean }) {
  const { gl, camera, size, invalidate, get } = useThree();
  const root = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0, live: 0 });
  const tilt = useRef({ x: 0, y: 0 });
  const show = useRef({ i: 0, g: reduced ? 1 : 0, next: 0 });

  const geo = useMemo(
    () => ({
      base: new RoundedBoxGeometry(3.3, 0.12, 2.25, 3, 0.05),
      lid: new RoundedBoxGeometry(3.3, 2.1, 0.07, 3, 0.03),
    }),
    [],
  );
  const screen = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = SW;
    c.height = SH;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return { ctx: c.getContext("2d")!, tex: t };
  }, []);
  const keys = useMemo(() => keyboardTexture(), []);
  useEffect(
    () => () => {
      geo.base.dispose();
      geo.lid.dispose();
      screen.tex.dispose();
      keys.dispose();
    },
    [geo, screen, keys],
  );

  // First frame, painted once the site font is ready.
  useEffect(() => {
    let live = true;
    document.fonts.ready.then(() => {
      if (!live) return;
      redraw(screen, 0, show.current.g);
      invalidate();
    });
    return () => {
      live = false;
    };
  }, [screen, invalidate]);

  // Studio reflections from a generated room, so the aluminium reads as metal.
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    const scene = get().scene;
    scene.environment = env;
    invalidate();
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, get, invalidate]);

  // Frame it: a three-quarter product shot, backed off until the laptop fits the canvas.
  useEffect(() => {
    const aspect = size.width / size.height;
    const d = Math.max(7.4, 8.8 / aspect);
    const dir = new THREE.Vector3(0, 0.36, 1).normalize();
    camera.position.copy(dir.multiplyScalar(d)).add(new THREE.Vector3(0, 0.95, 0));
    camera.lookAt(0, 0.95, 0);
    invalidate();
  }, [camera, size, invalidate]);

  useEffect(() => {
    const el = gl.domElement;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      pointer.current = {
        x: THREE.MathUtils.clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1),
        y: THREE.MathUtils.clamp(-((e.clientY - r.top) / r.height) * 2 + 1, -1, 1),
        live: performance.now(),
      };
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [gl]);

  useFrame((st, dt) => {
    if (!root.current) return;
    const step = Math.min(dt, 0.1);
    const t = st.clock.elapsedTime;
    const s = show.current;
    if (!reduced) {
      if (s.g < 1) {
        s.g = Math.min(1, s.g + step / 1.4);
        redraw(screen, s.i, s.g);
        if (s.g === 1) s.next = t + 5;
      } else if (t > s.next) {
        s.i = (s.i + 1) % SCREENS.length;
        s.g = 0;
      }
    }

    const near = performance.now() - pointer.current.live < 2000;
    const a = 1 - Math.exp(-step * 2.5);
    tilt.current.x += ((near ? pointer.current.x : 0) - tilt.current.x) * a;
    tilt.current.y += ((near ? pointer.current.y : 0) - tilt.current.y) * a;
    root.current.rotation.y = -0.32 + (reduced ? 0 : Math.sin(t * 0.3) * 0.1) + tilt.current.x * 0.22;
    root.current.rotation.x = -tilt.current.y * 0.06;
    root.current.position.y = reduced ? 0 : Math.sin(t * 0.8) * 0.03;
  });

  const metal = mobile ? (
    <meshStandardMaterial color="#d6dbe4" metalness={0.75} roughness={0.32} envMapIntensity={1.2} />
  ) : (
    <meshPhysicalMaterial color="#d6dbe4" metalness={0.75} roughness={0.3} clearcoat={0.4} clearcoatRoughness={0.3} envMapIntensity={1.2} />
  );

  return (
    <>
      <group ref={root}>
        {/* Base, keyboard deck and trackpad */}
        <mesh geometry={geo.base}>{metal}</mesh>
        <mesh position={[0, 0.061, -0.42]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[2.86, 1.06]} />
          <meshStandardMaterial map={keys} roughness={0.6} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.061, 0.62]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[1.2, 0.68]} />
          <meshStandardMaterial color="#c3c8d3" metalness={0.6} roughness={0.25} />
        </mesh>
        {/* Lid on its hinge, opened just past upright */}
        <group position={[0, 0.06, -1.1]} rotation-x={-0.24}>
          <mesh geometry={geo.lid} position={[0, 1.05, 0]}>
            {metal}
          </mesh>
          <mesh position={[0, 1.05, 0.036]}>
            <planeGeometry args={[3.22, 2.02]} />
            <meshStandardMaterial color="#141a28" roughness={0.15} metalness={0.3} />
          </mesh>
          <mesh position={[0, 1.07, 0.037]}>
            <planeGeometry args={[3.04, 1.9]} />
            <meshBasicMaterial map={screen.tex} toneMapped={false} />
          </mesh>
        </group>
      </group>
      <ContactShadows
        position={[0, -0.07, 0]}
        scale={[9, 6]}
        opacity={0.4}
        blur={2.4}
        far={3}
        resolution={mobile ? 256 : 512}
        color="#1d2a6e"
        frames={reduced ? 1 : Infinity}
      />
    </>
  );
}

export default function LaptopScene({
  mobile,
  reduced,
  active,
  onReady,
}: {
  mobile: boolean;
  reduced: boolean;
  active: boolean;
  onReady: () => void;
}) {
  return (
    <Canvas
      dpr={[1, mobile ? 1.5 : 2]}
      style={{ touchAction: "pan-y" }}
      frameloop={reduced ? "demand" : active ? "always" : "never"}
      camera={{ position: [0, 3, 7], fov: 30 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance", toneMapping: THREE.NeutralToneMapping }}
      onCreated={() => requestAnimationFrame(onReady)}
    >
      <ambientLight intensity={0.3} />
      <directionalLight position={[3, 6, 5]} intensity={1} color="#fff6ef" />
      <Laptop reduced={reduced} mobile={mobile} />
    </Canvas>
  );
}
