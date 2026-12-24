"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { Line2 } from "three-stdlib";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/*
 * Hero scene: a living bar chart. A square field of soft, rounded bars rises and falls in slow waves, and a
 * swell follows the pointer (or wanders on its own when there is none). A tap or click sends a ripple ring
 * out from that spot, and a sideways swipe spins the field (vertical swipes still scroll the page). Bars are coloured by height, from mist
 * white through periwinkle to ultramarine, with a few coral "outliers". One InstancedMesh, so it is one draw call.
 * Chart details make it read as data: a trend line riding the bar tops along one row and a tag on one
 * outlier. All decorative: no values are shown.
 */

/** A text label drawn into a texture, shown as a sprite that always faces the camera (no DOM, no extra React roots). */
function useLabel(text: string, color: string, pill: boolean) {
  return useMemo(() => {
    const px = 2; // draw at 2x for crisp text
    const c = document.createElement("canvas");
    const g = c.getContext("2d")!;
    const font = `600 ${26 * px}px "Plus Jakarta Sans", system-ui, sans-serif`;
    g.font = font;
    const w = Math.ceil(g.measureText(text).width) + (pill ? 44 : 8) * px;
    const h = (pill ? 52 : 36) * px;
    c.width = w;
    c.height = h;
    g.font = font;
    if (pill) {
      g.fillStyle = "rgba(255,255,255,0.94)";
      g.beginPath();
      g.roundRect(0, 0, w, h, h / 2);
      g.fill();
    }
    g.fillStyle = color;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(text, w / 2, h / 2 + px);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return { tex, aspect: w / h };
  }, [text, color, pill]);
}

function Label({ text, color, pill = false, height }: { text: string; color: string; pill?: boolean; height: number }) {
  const { tex, aspect } = useLabel(text, color, pill);
  useEffect(() => () => tex.dispose(), [tex]);
  return (
    <sprite scale={[height * aspect, height, 1]} renderOrder={2}>
      <spriteMaterial map={tex} transparent depthTest={false} />
    </sprite>
  );
}

const BASE = new THREE.Color("#f3f5fd");
const MID = new THREE.Color("#b4c0ff");
const TOP = new THREE.Color("#3b4ee8");
const CORAL = new THREE.Color("#ff8a65");

function Field({ n, reduced, mobile }: { n: number; reduced: boolean; mobile: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const group = useRef<THREE.Group>(null);
  const { camera, gl } = useThree();
  const pointer = useMemo(() => new THREE.Vector2(0, 0), []);
  const gap = mobile ? 0.6 : 0.5;
  const half = ((n - 1) * gap) / 2;
  const row = Math.round(n * 0.5); // the row the trend line follows
  const tagA = Math.round(n * 0.64);
  const tagB = Math.round(n * 0.36);
  const tagged = tagA * n + tagB; // the outlier that carries a tag
  const line = useRef<Line2>(null);
  const tag = useRef<THREE.Group>(null);
  const linePts = useMemo(() => new Float32Array(n * 3), [n]);
  const initialLine = useMemo(() => Array.from({ length: n }, (_, a) => [a * gap - half, 0.2, row * gap - half] as [number, number, number]), [n, gap, half, row]);

  const geometry = useMemo(() => {
    // Phones get wider bars on a coarser grid and fewer bevel segments: same look, far less work per frame.
    const w = mobile ? 0.44 : 0.36;
    const g = new RoundedBoxGeometry(w, 1, w, mobile ? 1 : 2, 0.06);
    g.translate(0, 0.5, 0); // grow upward from the floor
    return g;
  }, [mobile]);
  const outliers = useMemo(() => {
    const s = new Set<number>();
    for (let i = 0; i < Math.round(n * n * 0.012); i++) s.add(Math.floor(Math.random() * n * n));
    s.add(tagged);
    return s;
  }, [n, tagged]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const color = useMemo(() => new THREE.Color(), []);
  const ray = useMemo(() => new THREE.Raycaster(), []);
  const floor = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []);
  const hit = useMemo(() => new THREE.Vector3(), []);
  const swell = useRef(new THREE.Vector2(0, 0));
  const target = useMemo(() => new THREE.Vector2(), []);
  const ripples = useRef<{ x: number; z: number; t: number }[]>([]);
  const spin = useRef({ v: 0, off: 0 });
  const now = useRef(0);
  const last = useRef({ x: 0, y: 0, t: 0 });

  useEffect(() => () => geometry.dispose(), [geometry]);

  // Track the cursor (or a finger) across the page, mapped into this canvas's normalised device coordinates.
  // Touch listeners are passive, so a tap or drag on the terrain moves the swell without blocking page scroll.
  useEffect(() => {
    const ndc = new THREE.Vector2();
    const p = new THREE.Vector3();
    const inside = (x: number, y: number) => {
      const r = gl.domElement.getBoundingClientRect();
      return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    };
    const at = (x: number, y: number) => {
      const r = gl.domElement.getBoundingClientRect();
      pointer.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
    };
    // Ripple from the floor point under (x, y); at most four rings at once.
    const ripple = (x: number, y: number) => {
      const r = gl.domElement.getBoundingClientRect();
      ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      if (!ray.ray.intersectPlane(floor, p) || !group.current) return;
      group.current.worldToLocal(p);
      ripples.current = [...ripples.current.slice(-3), { x: p.x, z: p.z, t: now.current }];
    };
    let tx = 0;
    let ty = 0;
    let sx = 0;
    let sy = 0;
    let axis: "" | "x" | "y" = ""; // a gesture is locked to one direction once it has moved 12px
    const move = (e: PointerEvent) => e.pointerType === "mouse" && at(e.clientX, e.clientY);
    const down = (e: PointerEvent) => e.pointerType === "mouse" && inside(e.clientX, e.clientY) && ripple(e.clientX, e.clientY);
    const start = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t || !inside(t.clientX, t.clientY)) return;
      tx = sx = t.clientX;
      ty = sy = t.clientY;
      axis = "";
      at(tx, ty);
      ripple(tx, ty);
    };
    const drag = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      const dx = t.clientX - tx;
      tx = t.clientX;
      ty = t.clientY;
      if (!axis && Math.hypot(tx - sx, ty - sy) > 12) axis = Math.abs(tx - sx) > Math.abs(ty - sy) * 1.3 ? "x" : "y";
      // Only a deliberate sideways swipe spins the field; while the page scrolls, the terrain stays put.
      if (axis === "x") spin.current.v = THREE.MathUtils.clamp(spin.current.v + dx * 0.006, -1.6, 1.6);
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("touchstart", start, { passive: true });
    window.addEventListener("touchmove", drag, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("touchstart", start);
      window.removeEventListener("touchmove", drag);
    };
  }, [gl, pointer, camera, ray, floor]);

  useFrame((state, dt) => {
    const m = mesh.current;
    if (!m) return;
    const t = reduced ? 1.6 : state.clock.elapsedTime;
    now.current = state.clock.elapsedTime;
    const step = Math.min(dt, 0.1);
    // v is radians per second, so the spin feels the same at any frame rate, and it coasts to a stop.
    spin.current.off += spin.current.v * step;
    spin.current.v *= Math.exp(-step * 2.2);
    const rings = ripples.current.filter((r) => now.current - r.t < 3);
    ripples.current = rings;

    // Pointer on the floor plane; if it has not moved for a while, the swell wanders by itself.
    const moved = pointer.x !== last.current.x || pointer.y !== last.current.y;
    if (moved) last.current = { x: pointer.x, y: pointer.y, t };
    let tx = Math.sin(t * 0.35) * 2.4;
    let tz = 0.6 + Math.cos(t * 0.27) * 1.4;
    if (t - last.current.t < 6 && Math.abs(pointer.y) < 1.2) {
      ray.setFromCamera(pointer, camera);
      if (ray.ray.intersectPlane(floor, hit) && group.current) {
        group.current.worldToLocal(hit);
        tx = THREE.MathUtils.clamp(hit.x, -half, half);
        tz = THREE.MathUtils.clamp(hit.z, -half, half);
      }
    }
    // Frame-rate independent easing, so the swell glides at the same speed on a 60 Hz phone or a 120 Hz screen.
    swell.current.lerp(target.set(tx, tz), reduced ? 1 : 1 - Math.exp(-Math.min(dt, 0.1) * (mobile ? 2 : 3.6)));

    let i = 0;
    for (let a = 0; a < n; a++) {
      for (let b = 0; b < n; b++, i++) {
        const x = a * gap - half;
        const z = b * gap - half;
        const wave = (Math.sin(x * 0.55 + t * 0.7) * Math.cos(z * 0.45 - t * 0.5) + 1) * 0.5;
        const d2 = (x - swell.current.x) ** 2 + (z - swell.current.y) ** 2;
        const bump = Math.exp(-d2 / 2.0);
        let ring = 0;
        for (const r of rings) {
          const age = now.current - r.t;
          const dr = Math.sqrt((x - r.x) ** 2 + (z - r.z) ** 2) - age * 2.4;
          ring += Math.exp(-age * 1.3) * Math.exp(-(dr * dr) / 0.3);
        }
        const h = 0.12 + wave * 0.85 + bump * 1.8 + ring * 1.5;
        dummy.position.set(x, 0, z);
        dummy.scale.set(1, h, 1);
        dummy.updateMatrix();
        m.setMatrixAt(i, dummy.matrix);

        const k = THREE.MathUtils.clamp((h - 0.2) / 1.7, 0, 1);
        if (outliers.has(i)) color.copy(CORAL);
        else if (k < 0.45) color.copy(BASE).lerp(MID, k / 0.45);
        else color.copy(MID).lerp(TOP, (k - 0.45) / 0.55);
        m.setColorAt(i, color);

        if (b === row) linePts.set([x, h + 0.12, z], a * 3);
        if (i === tagged) tag.current?.position.set(x, h + 0.45, z);
      }
    }
    line.current?.geometry.setPositions(linePts);
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;

    if (group.current && !reduced) group.current.rotation.y = -0.78 + Math.sin(t * 0.08) * 0.12 + pointer.x * 0.05 + spin.current.off;
  });

  return (
    <group ref={group} rotation={[0, -0.78, 0]}>
      <instancedMesh ref={mesh} args={[geometry, undefined, n * n]} frustumCulled={false}>
        {/* Lambert: per-vertex light, far cheaper to compile and draw than PBR, and matte bars don't need PBR. */}
        <meshLambertMaterial />
      </instancedMesh>

      <Line ref={line} points={initialLine} color="#1d2a8f" lineWidth={mobile ? 3 : 4} />

      <group ref={tag}>
        <Label text="Outlier flagged" color="#c2461f" pill height={mobile ? 0.62 : 0.5} />
      </group>
    </group>
  );
}

export default function DataTerrain({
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
      dpr={[1, mobile ? 1.25 : 2]}
      style={{ touchAction: "pan-y" }}
      frameloop={reduced ? "demand" : active ? "always" : "never"}
      camera={{ position: [0, 9, 11], fov: mobile ? 44 : 30 }}
      gl={{ antialias: !mobile, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ camera }) => {
        camera.lookAt(0, 0, 0.6);
        requestAnimationFrame(onReady);
      }}
    >
      <ambientLight intensity={0.35} />
      <hemisphereLight args={["#ffffff", "#d3dcf7", 1.25]} />
      <directionalLight position={[5, 9, 4]} intensity={1.6} color="#fff3ea" />
      <directionalLight position={[-6, 4, -3]} intensity={0.55} color="#c9d6ff" />
      <Field n={mobile ? 16 : 30} reduced={reduced} mobile={mobile} />
    </Canvas>
  );
}
