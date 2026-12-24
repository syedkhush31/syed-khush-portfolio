"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/*
 * Hero scene: a polar bar chart on a white plinth that sorts itself. The bars start in raw order, then glide
 * around the ring to their sorted slots and form a rising spiral, hold, and drift back: messy data becoming
 * ordered. It loops on its own; a click or tap sorts or unsorts at once. The cursor tilts the plinth, and a
 * sideways swipe on touch spins it. Bars are coloured by value (periwinkle to ultramarine, top three coral).
 * Values are decorative, not data.
 */

const LOW = new THREE.Color("#c7cffd");
const HIGH = new THREE.Color("#3b4ee8");
const CORAL = new THREE.Color("#ff8a65");
const R = 2.75; // ring radius
const smooth = (x: number) => {
  const t = THREE.MathUtils.clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
};

/** Seeded values, so the chart looks the same on every visit; each bar's sorted slot is its rank. */
function makeData(n: number) {
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const v = Array.from({ length: n }, () => 0.35 + Math.pow(rnd(), 1.4) * 1.9);
  const order = v.map((_, i) => i).sort((a, b) => v[a] - v[b]);
  const rank = new Array<number>(n);
  order.forEach((i, k) => (rank[i] = k));
  return { v, rank };
}

function Chart({ n, reduced }: { n: number; reduced: boolean }) {
  const { gl, camera, size } = useThree();
  const mesh = useRef<THREE.InstancedMesh>(null);
  const root = useRef<THREE.Group>(null);
  const pointer = useRef(new THREE.Vector2());
  const tilt = useRef(new THREE.Vector2());
  const spin = useRef({ v: 0, off: 0 });
  const sort = useRef({ target: reduced ? 1 : 0, p: reduced ? 1 : 0, next: 2.2 });
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const data = useMemo(() => makeData(n), [n]);

  const geometry = useMemo(() => {
    const g = new RoundedBoxGeometry(0.17, 1, 0.3, 2, 0.06);
    g.translate(0, 0.5, 0);
    return g;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);

  const shadowTex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    const r = g.createRadialGradient(64, 64, 20, 64, 64, 64);
    r.addColorStop(0, "rgba(40,54,140,0.32)");
    r.addColorStop(1, "rgba(40,54,140,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);
  useEffect(() => () => shadowTex.dispose(), [shadowTex]);

  // Colour by value, so the sorted spiral reads as a smooth gradient with a coral peak.
  useEffect(() => {
    const m = mesh.current;
    if (!m) return;
    const c = new THREE.Color();
    data.v.forEach((v, i) => {
      if (data.rank[i] >= n - 3) c.copy(CORAL);
      else c.copy(LOW).lerp(HIGH, data.rank[i] / (n - 4));
      m.setColorAt(i, c);
    });
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [data, n]);

  // Frame the plinth for this canvas: back off on narrow screens, look down more on portrait phones.
  useEffect(() => {
    const aspect = size.width / size.height;
    const portrait = aspect < 1;
    const target = new THREE.Vector3(0, portrait ? 0.7 : 0.85, 0);
    const dir = portrait ? new THREE.Vector3(0, 6.2, 8.4) : new THREE.Vector3(0, 4.6, 9.2);
    const f = portrait ? Math.max(1, 1.3 / aspect) : Math.max(1, 1.55 / aspect);
    camera.position.copy(target).addScaledVector(dir, f);
    camera.lookAt(target);
  }, [camera, size]);

  // Cursor tilts; click or tap sorts/unsorts; a sideways swipe spins (vertical swipes still scroll the page).
  useEffect(() => {
    const el = gl.domElement;
    const inside = (x: number, y: number) => {
      const r = el.getBoundingClientRect();
      return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    };
    const toggle = () => {
      sort.current.target = sort.current.target ? 0 : 1;
      sort.current.next = Infinity; // set when the move finishes
    };
    let sx = 0;
    let sy = 0;
    let tx = 0;
    let axis: "" | "x" | "y" = "";
    let tracking = false;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      pointer.current.set(
        THREE.MathUtils.clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1),
        THREE.MathUtils.clamp(-((e.clientY - r.top) / r.height) * 2 + 1, -1, 1),
      );
    };
    const down = (e: PointerEvent) => e.pointerType === "mouse" && inside(e.clientX, e.clientY) && toggle();
    const start = (e: TouchEvent) => {
      const t = e.touches[0];
      tracking = !!t && inside(t.clientX, t.clientY);
      if (!tracking) return;
      sx = tx = t.clientX;
      sy = t.clientY;
      axis = "";
    };
    const drag = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!tracking || !t) return;
      const dx = t.clientX - tx;
      tx = t.clientX;
      if (!axis && Math.hypot(t.clientX - sx, t.clientY - sy) > 12)
        axis = Math.abs(t.clientX - sx) > Math.abs(t.clientY - sy) * 1.3 ? "x" : "y";
      if (axis === "x") spin.current.v = THREE.MathUtils.clamp(spin.current.v + dx * 0.005, -1.4, 1.4);
    };
    const end = () => {
      if (tracking && !axis) toggle(); // a tap, not a scroll or swipe
      tracking = false;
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

  useFrame((state, dt) => {
    const m = mesh.current;
    if (!m) return;
    const step = Math.min(dt, 0.1);
    const t = state.clock.elapsedTime;
    const S = sort.current;

    // Move toward the target order over ~2.4s; when there, hold, then flip on a timer (the loop).
    if (!reduced) {
      const dir = Math.sign(S.target - S.p);
      S.p = THREE.MathUtils.clamp(S.p + dir * step * 0.42, 0, 1);
      if (dir !== 0 && S.p === S.target) S.next = t + (S.target ? 4.5 : 2.5);
      if (t > S.next) {
        S.target = S.target ? 0 : 1;
        S.next = Infinity;
      }
    }

    const TAU = Math.PI * 2;
    for (let i = 0; i < n; i++) {
      // Each bar starts a little after the previous one, so the sort sweeps around the ring.
      const k = smooth(S.p * 1.6 - (data.rank[i] / n) * 0.6);
      let from = (i / n) * TAU;
      let to = (data.rank[i] / n) * TAU;
      if (to - from > Math.PI) from += TAU;
      else if (from - to > Math.PI) to += TAU;
      const a = from + (to - from) * k;
      // Bars in transit step out of the ring (or in, by direction), so they pass instead of colliding.
      const lane = Math.sin(k * Math.PI) * (to > from ? 0.55 : -0.45);
      const r = R + lane;
      const breathe = reduced ? 1 : 1 + Math.sin(t * 1.3 + i * 0.7) * 0.03;
      dummy.position.set(Math.cos(a) * r, 0.12, Math.sin(a) * r);
      dummy.rotation.set(0, -a, 0);
      dummy.scale.set(1, data.v[i] * breathe, 1);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;

    spin.current.off += spin.current.v * step;
    spin.current.v *= Math.exp(-step * 2.2);
    tilt.current.lerp(pointer.current, 1 - Math.exp(-step * 3));
    if (root.current) {
      root.current.rotation.y = (reduced ? 0.6 : t * 0.09) + spin.current.off + tilt.current.x * 0.25;
      root.current.rotation.x = -tilt.current.y * 0.08;
    }
  });

  return (
    <group ref={root}>
      {/* soft contact shadow under the plinth */}
      <mesh position={[0, -0.12, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[10.5, 10.5]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
      </mesh>
      {/* plinth */}
      <mesh position={[0, 0.01, 0]}>
        <cylinderGeometry args={[3.75, 3.78, 0.22, 96]} />
        <meshStandardMaterial color="#fbfcff" roughness={0.7} />
      </mesh>
      {/* gridlines: the chart's value rings */}
      {[1.55, 3.5].map((rad) => (
        <mesh key={rad} position={[0, 0.125, 0]} rotation-x={-Math.PI / 2}>
          <ringGeometry args={[rad - 0.012, rad + 0.012, 128]} />
          <meshBasicMaterial color="#d9dff5" />
        </mesh>
      ))}
      {/* centre hub: a low disc with an accent ring */}
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[1.15, 1.2, 0.18, 64]} />
        <meshStandardMaterial color="#f3f5fd" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.3, 0]} rotation-x={-Math.PI / 2}>
        <torusGeometry args={[0.72, 0.07, 16, 96]} />
        <meshStandardMaterial color="#3b4ee8" roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.3, 0]}>
        <sphereGeometry args={[0.16, 24, 16]} />
        <meshStandardMaterial color="#ff8a65" roughness={0.4} />
      </mesh>
      <instancedMesh ref={mesh} args={[geometry, undefined, n]} frustumCulled={false}>
        <meshStandardMaterial roughness={0.45} metalness={0.05} />
      </instancedMesh>
    </group>
  );
}

export default function SortChart({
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
      camera={{ position: [0, 5, 9], fov: 34 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={() => requestAnimationFrame(onReady)}
    >
      <hemisphereLight args={["#ffffff", "#d6ddf7", 1.35]} />
      <directionalLight position={[4, 9, 5]} intensity={1.7} color="#fff4ec" />
      <directionalLight position={[-6, 3, -4]} intensity={0.6} color="#c9d6ff" />
      <Chart n={mobile ? 36 : 48} reduced={reduced} />
    </Canvas>
  );
}
