"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

/*
 * Hero scene: a cloud of soft data points that morphs between chart forms: raw scattered data, a bar chart,
 * a trend surface and a donut. The cursor (or a finger) pushes points aside; a click or tap moves on to the
 * next form, and the chips under the canvas pick one. One THREE.Points object, so it is one draw call.
 * The shapes are decorative, not data.
 */

export const SHAPES = ["Raw data", "Bar chart", "Trend", "Share"] as const;

const LOW = new THREE.Color("#9eabf8");
const MID = new THREE.Color("#5f70f0");
const HIGH = new THREE.Color("#3b4ee8");
const DEEP = new THREE.Color("#1d2a8f");
const CORAL = new THREE.Color("#ff8a65");
const smooth = (x: number) => {
  const t = THREE.MathUtils.clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
};

/** Builds every form's positions and colours once, from a seeded random source (same look on every visit). */
function buildForms(n: number, W: number, bars: number) {
  let s = 11;
  const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(2 * Math.PI * rnd());
  const pos = Array.from({ length: 4 }, () => new Float32Array(n * 3));
  const col = Array.from({ length: 4 }, () => new Float32Array(n * 3));
  const c = new THREE.Color();
  const put = (f: number, i: number, x: number, y: number, z: number, color: THREE.Color) => {
    pos[f].set([x, y, z], i * 3);
    col[f].set([color.r, color.g, color.b], i * 3);
  };

  // Bar heights: a rising trend with some wobble; the last bar is the coral peak.
  const H = Array.from({ length: bars }, (_, b) => 0.7 + (b / (bars - 1)) * 2.7 + Math.sin(b * 1.9) * 0.35);
  const total = H.reduce((a, h) => a + h, 0);
  const slot = (2 * W) / bars;
  const R = Math.min(2.1, W * 0.62);

  for (let i = 0; i < n; i++) {
    // 0 · raw: three loose clusters plus scattered noise and a few coral outliers.
    const k = i % 3;
    const centre = [
      [-W * 0.55, 0.35, -0.4],
      [W * 0.05, -0.45, 0.5],
      [W * 0.58, 0.75, -0.2],
    ][k];
    if (rnd() < 0.14) {
      put(0, i, (rnd() * 2 - 1) * W, (rnd() * 2 - 1) * 1.9, (rnd() * 2 - 1) * 1.6, rnd() < 0.15 ? CORAL : LOW);
    } else {
      c.copy([LOW, MID, HIGH][k]);
      put(0, i, centre[0] + gauss() * 0.75, centre[1] + gauss() * 0.5, centre[2] + gauss() * 0.6, c);
    }

    // 1 · bar chart: points fill the bars, more points in taller bars.
    let pick = rnd() * total;
    let b = 0;
    while (b < bars - 1 && pick > H[b]) pick -= H[b++];
    const bx = -W + slot * (b + 0.5);
    if (b === bars - 1) c.copy(CORAL);
    else c.copy(LOW).lerp(HIGH, b / (bars - 2));
    put(1, i, bx + (rnd() - 0.5) * slot * 0.55, -1.85 + rnd() * H[b], (rnd() - 0.5) * 0.6, c);

    // 2 · trend: a rising rippled surface, with a crisp deep-blue line along its spine.
    const u = (rnd() * 2 - 1) * W;
    const onLine = rnd() < 0.1;
    const v = onLine ? 0 : (rnd() * 2 - 1) * 1.5;
    const y = -1.3 + ((u + W) / (2 * W)) * 2.5 + 0.45 * Math.sin(u * 1.25) * Math.cos(v * 1.05);
    if (onLine) c.copy(DEEP);
    else c.copy(LOW).lerp(HIGH, THREE.MathUtils.clamp((y + 1.3) / 3, 0, 1));
    put(2, i, u, y + (onLine ? 0.06 : 0), v, c);

    // 3 · share: a donut in three segments, with small gaps between them.
    let f = rnd();
    while (Math.abs(f - 0.46) < 0.012 || Math.abs(f - 0.76) < 0.012 || f > 0.988) f = rnd();
    const th = Math.PI / 2 - f * Math.PI * 2;
    const ph = rnd() * Math.PI * 2;
    const rr = R + 0.5 * Math.cos(ph);
    put(3, i, rr * Math.cos(th), rr * Math.sin(th) - 0.05, 0.5 * Math.sin(ph), f < 0.46 ? HIGH : f < 0.76 ? MID : CORAL);
  }
  const delay = Float32Array.from({ length: n }, () => rnd());
  const swirl = Float32Array.from({ length: n * 3 }, () => (rnd() * 2 - 1) * 0.9);
  return { pos, col, delay, swirl };
}

function Cloud({
  shape,
  onShape,
  mobile,
  reduced,
}: {
  shape: number;
  onShape: (s: number) => void;
  mobile: boolean;
  reduced: boolean;
}) {
  const { gl, camera, size, invalidate } = useThree();
  const points = useRef<THREE.Points>(null);
  const root = useRef<THREE.Group>(null);
  const aspect = size.width / size.height;
  const portrait = aspect < 1;
  const W = portrait ? 3.1 : 4.6;
  const n = mobile ? 2400 : 5200;
  const forms = useMemo(() => buildForms(n, W, portrait ? 8 : 12), [n, W, portrait]);

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(forms.pos[0].slice(), 3));
    g.setAttribute("color", new THREE.BufferAttribute(forms.col[0].slice(), 3));
    return g;
  }, [forms]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  const dot = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d")!;
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, "rgba(255,255,255,1)");
    r.addColorStop(0.55, "rgba(255,255,255,0.95)");
    r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  useEffect(() => () => dot.dispose(), [dot]);

  // Morph state: from one form to another; offsets push points away from the pointer.
  const M = useRef({ from: 0, to: 0, p: 1, next: 1.6, last: shape });
  const offRef = useRef<Float32Array | null>(null); // per-point push away from the pointer
  // Where the points are when a new morph starts (so switching mid-morph does not jump).
  const snap = useMemo(() => ({ p: new Float32Array(n * 3), c: new Float32Array(n * 3) }), [n]);
  const pointer = useRef({ ndc: new THREE.Vector2(), live: 0 });
  const tilt = useRef(new THREE.Vector2());
  const shapeRef = useRef(shape);
  const onShapeRef = useRef(onShape);
  useEffect(() => {
    onShapeRef.current = onShape;
  }, [onShape]);

  useEffect(() => {
    shapeRef.current = shape;
    const m = M.current;
    if (shape === m.to) return;
    const g = points.current?.geometry;
    if (g) {
      snap.p.set(g.attributes.position.array as Float32Array);
      snap.c.set(g.attributes.color.array as Float32Array);
      m.from = -1; // start from where the points are now
    } else m.from = m.to;
    m.to = shape;
    m.p = reduced ? 1 : 0;
    m.next = Infinity;
    invalidate();
  }, [shape, reduced, invalidate, snap]);

  // Frame the cloud: back the camera off until the form's width fits the canvas.
  useEffect(() => {
    const vis = 2 * 11 * Math.tan(THREE.MathUtils.degToRad(18)) * aspect;
    const f = Math.max(1, (2 * W + 0.8) / vis);
    camera.position.set(0, 0.6 * f, 11 * f);
    camera.lookAt(0, 0, 0);
  }, [camera, aspect, W]);

  useEffect(() => {
    const el = gl.domElement;
    const inside = (x: number, y: number) => {
      const r = el.getBoundingClientRect();
      return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    };
    const at = (x: number, y: number) => {
      const r = el.getBoundingClientRect();
      pointer.current.ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
      pointer.current.live = inside(x, y) ? performance.now() : 0;
    };
    const next = () => onShapeRef.current((shapeRef.current + 1) % SHAPES.length);
    let sx = 0;
    let sy = 0;
    let moved = false;
    let onCanvas = false;
    const move = (e: PointerEvent) => e.pointerType === "mouse" && at(e.clientX, e.clientY);
    // Only a press on the canvas itself counts (not on the chips or text laid over it).
    const down = (e: PointerEvent) => e.pointerType === "mouse" && e.target === el && next();
    const start = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      sx = t.clientX;
      sy = t.clientY;
      moved = false;
      onCanvas = e.target === el;
      at(t.clientX, t.clientY);
    };
    const drag = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      if (Math.hypot(t.clientX - sx, t.clientY - sy) > 10) moved = true;
      at(t.clientX, t.clientY);
    };
    const end = (e: TouchEvent) => {
      const t = e.changedTouches[0];
      if (t && !moved && onCanvas) next(); // a tap on the canvas, not a scroll
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("touchstart", start, { passive: true });
    window.addEventListener("touchmove", drag, { passive: true });
    window.addEventListener("touchend", end, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("touchstart", start);
      window.removeEventListener("touchmove", drag);
      window.removeEventListener("touchend", end);
    };
  }, [gl]);

  const ray = useMemo(() => new THREE.Raycaster(), []);
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), []);
  const hit = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, dt) => {
    const pts = points.current;
    if (!pts || !root.current) return;
    const step = Math.min(dt, 0.1);
    const t = state.clock.elapsedTime;
    const m = M.current;

    if (!reduced) {
      if (m.p < 1) {
        m.p = Math.min(1, m.p + step / 1.9);
        if (m.p === 1) m.next = t + 3.4;
      } else if (t > m.next) {
        m.next = Infinity;
        onShapeRef.current((shapeRef.current + 1) % SHAPES.length); // the auto loop
      }
    }

    // Pointer on the z=0 plane, in the cloud's own space; far away when the pointer is not over the canvas.
    let mx = 1e3;
    let my = 1e3;
    if (!reduced && performance.now() - pointer.current.live < 1500) {
      ray.setFromCamera(pointer.current.ndc, camera);
      if (ray.ray.intersectPlane(plane, hit)) {
        root.current.worldToLocal(hit);
        mx = hit.x;
        my = hit.y;
      }
    }

    const A = m.from < 0 ? snap.p : forms.pos[m.from];
    const B = forms.pos[m.to];
    const CA = m.from < 0 ? snap.c : forms.col[m.from];
    const CB = forms.col[m.to];
    const P = pts.geometry.attributes.position.array as Float32Array;
    const C = pts.geometry.attributes.color.array as Float32Array;
    if (offRef.current?.length !== n * 3) offRef.current = new Float32Array(n * 3);
    const off = offRef.current;
    const ease = 1 - Math.exp(-step * 7);
    const R = portrait ? 1.3 : 1.6;
    for (let i = 0; i < n; i++) {
      const k = smooth((m.p - forms.delay[i] * 0.35) / 0.65);
      const lift = Math.sin(k * Math.PI);
      const j = i * 3;
      let x = A[j] + (B[j] - A[j]) * k + forms.swirl[j] * lift;
      let y = A[j + 1] + (B[j + 1] - A[j + 1]) * k + forms.swirl[j + 1] * lift;
      const z = A[j + 2] + (B[j + 2] - A[j + 2]) * k + forms.swirl[j + 2] * lift;
      if (!reduced) {
        x += Math.sin(t * 0.9 + i) * 0.02;
        y += Math.cos(t * 0.7 + i * 1.3) * 0.02;
      }
      // Push away from the pointer, easing in and out so the cloud parts and closes softly.
      const dx = x - mx;
      const dy = y - my;
      const d = Math.sqrt(dx * dx + dy * dy);
      let tx = 0;
      let ty = 0;
      let tz = 0;
      if (d < R) {
        const f = (1 - d / R) ** 2 * 1.3;
        tx = (dx / (d + 1e-4)) * f;
        ty = (dy / (d + 1e-4)) * f;
        tz = f * 0.8;
      }
      off[j] += (tx - off[j]) * ease;
      off[j + 1] += (ty - off[j + 1]) * ease;
      off[j + 2] += (tz - off[j + 2]) * ease;
      P[j] = x + off[j];
      P[j + 1] = y + off[j + 1];
      P[j + 2] = z + off[j + 2];
      C[j] = CA[j] + (CB[j] - CA[j]) * k;
      C[j + 1] = CA[j + 1] + (CB[j + 1] - CA[j + 1]) * k;
      C[j + 2] = CA[j + 2] + (CB[j + 2] - CA[j + 2]) * k;
    }
    pts.geometry.attributes.position.needsUpdate = true;
    pts.geometry.attributes.color.needsUpdate = true;

    // Gentle sway, and a slight lean toward the cursor.
    const target = performance.now() - pointer.current.live < 1500 ? pointer.current.ndc : { x: 0, y: 0 };
    tilt.current.x += (target.x - tilt.current.x) * (1 - Math.exp(-step * 2));
    tilt.current.y += (target.y - tilt.current.y) * (1 - Math.exp(-step * 2));
    root.current.rotation.y = (reduced ? -0.25 : Math.sin(t * 0.16) * 0.3) + tilt.current.x * 0.18;
    root.current.rotation.x = 0.16 - tilt.current.y * 0.08;
  });

  return (
    <group ref={root}>
      <points ref={points} geometry={geometry} frustumCulled={false}>
        <pointsMaterial
          map={dot}
          vertexColors
          size={mobile ? 0.15 : 0.12}
          sizeAttenuation
          transparent
          alphaTest={0.02}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

export default function DataMorph({
  mobile,
  reduced,
  active,
  shape,
  onShape,
  onReady,
}: {
  mobile: boolean;
  reduced: boolean;
  active: boolean;
  shape: number;
  onShape: (s: number) => void;
  onReady: () => void;
}) {
  return (
    <Canvas
      dpr={[1, mobile ? 1.5 : 2]}
      style={{ touchAction: "pan-y" }}
      frameloop={reduced ? "demand" : active ? "always" : "never"}
      camera={{ position: [0, 0.6, 11], fov: 36 }}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      onCreated={() => requestAnimationFrame(onReady)}
    >
      <Cloud shape={shape} onShape={onShape} mobile={mobile} reduced={reduced} />
    </Canvas>
  );
}
