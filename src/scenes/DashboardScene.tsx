"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/*
 * Hero scene: an analytics dashboard pulled apart in 3D. A white base board holds four floating layers:
 * a bar chart, a line chart, a donut and a KPI card. On load the layers rise off the board and the charts
 * draw themselves; afterwards they float gently. The cursor tilts the board, a click or tap pulls the
 * layers further apart, and a sideways swipe on a phone turns it (it settles back). Chart values are
 * decorative shapes, not data.
 */

const ACCENT = "#3b4ee8";
const PERI = "#a9b8ff";
const CORAL = "#ff8a65";
const SKELETON = "#dde2f3";
const ease = (x: number) => 1 - Math.pow(1 - THREE.MathUtils.clamp(x, 0, 1), 3);

// Layer layout on the board (x, z), its floating height, card size, and when it rises.
const LAYERS = [
  { key: "bars", x: -1.85, z: 0.8, y: 0.55, w: 5.9, d: 3.6, at: 0.1 },
  { key: "line", x: -1.4, z: -2.05, y: 1.35, w: 6.8, d: 1.7, at: 0.3 },
  { key: "donut", x: 3.4, z: 1.25, y: 0.9, w: 2.9, d: 2.9, at: 0.45 },
  { key: "kpi", x: 3.4, z: -1.9, y: 1.75, w: 2.9, d: 1.5, at: 0.6 },
] as const;

const BAR_H = [0.5, 0.8, 0.65, 1.1, 0.95, 1.35, 1.2, 1.6, 1.45, 1.85, 1.7, 2.2];
const LINE_V = [0.15, 0.35, 0.25, 0.5, 0.42, 0.62, 0.52, 0.78, 0.7, 0.95];
const MINI_H = [0.22, 0.34, 0.28, 0.5];

function Board({ reduced, mobile }: { reduced: boolean; mobile: boolean }) {
  const { gl, camera, size } = useThree();

  // Frame the board for this canvas: back the camera off on narrow screens so the whole board fits;
  // portrait phones look down more steeply, which keeps the board tall enough to read.
  useEffect(() => {
    const aspect = size.width / size.height;
    const portrait = aspect < 1;
    const target = new THREE.Vector3(0, portrait ? 0.3 : 1.5, portrait ? -0.2 : -0.4);
    const dir = portrait ? new THREE.Vector3(0, 13.5, 9.5) : new THREE.Vector3(0, 6.5, 10.9);
    const f = portrait ? Math.max(1, 0.98 / aspect) : Math.max(1, 1.95 / aspect);
    camera.position.copy(target).addScaledVector(dir, f);
    camera.lookAt(target);
  }, [camera, size]);
  const root = useRef<THREE.Group>(null);
  const layers = useRef<(THREE.Group | null)[]>([]);
  const shadows = useRef<(THREE.Mesh | null)[]>([]);
  const bars = useRef<THREE.InstancedMesh>(null);
  const mini = useRef<THREE.InstancedMesh>(null);
  const line = useRef<THREE.Mesh>(null);
  const lineEnd = useRef<THREE.Mesh>(null);
  const donut = useRef<THREE.Group>(null);
  const pointer = useRef(new THREE.Vector2());
  const tilt = useRef(new THREE.Vector2());
  const spin = useRef({ v: 0, off: 0 });
  const burst = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const geo = useMemo(() => {
    const seg = mobile ? 1 : 2;
    const card = new RoundedBoxGeometry(1, 0.1, 1, seg, 0.04);
    const bar = new RoundedBoxGeometry(0.3, 1, 0.55, seg, 0.05);
    bar.translate(0, 0.5, 0);
    const miniBar = new RoundedBoxGeometry(0.16, 1, 0.16, 1, 0.03);
    miniBar.translate(0, 0.5, 0);
    const pts = LINE_V.map((v, i) => new THREE.Vector3(-3.0 + i * 0.68, 0.2 + v * 0.9, 0));
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.TubeGeometry(curve, mobile ? 90 : 160, 0.065, mobile ? 6 : 10);
    const end = pts[pts.length - 1];
    return { card, bar, miniBar, tube, end };
  }, [mobile]);

  const shadowTex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d")!;
    const r = g.createRadialGradient(32, 32, 4, 32, 32, 32);
    r.addColorStop(0, "rgba(38,52,140,0.5)");
    r.addColorStop(1, "rgba(38,52,140,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }, []);

  useEffect(
    () => () => {
      Object.values(geo).forEach((g) => g instanceof THREE.BufferGeometry && g.dispose());
      shadowTex.dispose();
    },
    [geo, shadowTex],
  );

  // Bar colours: periwinkle deepening to ultramarine, the last (tallest) bar coral.
  useEffect(() => {
    const c = new THREE.Color();
    BAR_H.forEach((_, i) => {
      if (i === BAR_H.length - 1) c.set(CORAL);
      else c.set(PERI).lerp(new THREE.Color(ACCENT), i / (BAR_H.length - 2));
      bars.current?.setColorAt(i, c);
    });
    if (bars.current?.instanceColor) bars.current.instanceColor.needsUpdate = true;
  }, []);

  // Cursor tilts the board; click or tap pulls the layers apart; a sideways swipe turns it.
  useEffect(() => {
    const el = gl.domElement;
    const inside = (x: number, y: number) => {
      const r = el.getBoundingClientRect();
      return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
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
    const down = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && inside(e.clientX, e.clientY)) burst.current = 1;
    };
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
      if (tracking && !axis) burst.current = 1; // a tap, not a scroll or swipe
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
    const step = Math.min(dt, 0.1);
    const t = reduced ? 10 : state.clock.elapsedTime; // reduced motion: the finished pose, no drift
    const k = 1 - Math.exp(-step * 3);

    burst.current *= Math.exp(-step * 1.4);
    const spread = 1 + ease(burst.current) * 0.55;

    // Layers rise off the board one after another, then float.
    LAYERS.forEach((L, i) => {
      const g = layers.current[i];
      if (!g) return;
      const p = ease((t - L.at) / 1.1);
      const bob = reduced ? 0 : Math.sin(t * 0.7 + i * 1.7) * 0.06 * p;
      g.position.y = 0.06 + (L.y * spread - 0.06) * p + bob;
      const s = shadows.current[i];
      if (s) (s.material as THREE.MeshBasicMaterial).opacity = (0.08 + 0.28 * p) / (1 + (g.position.y - 0.3) * 0.5);
    });

    // Bars grow once their card has risen, then breathe slightly.
    const b = bars.current;
    if (b) {
      BAR_H.forEach((h, i) => {
        const p = ease((t - 0.9 - i * 0.06) / 0.8);
        const breathe = reduced ? 1 : 1 + Math.sin(t * 1.1 + i * 0.6) * 0.04;
        dummy.position.set((i - 5.5) * 0.45, 0.05, -0.2);
        dummy.scale.set(1, Math.max(0.001, h * p * breathe), 1);
        dummy.updateMatrix();
        b.setMatrixAt(i, dummy.matrix);
      });
      b.instanceMatrix.needsUpdate = true;
    }
    const m = mini.current;
    if (m) {
      MINI_H.forEach((h, i) => {
        const p = ease((t - 1.6 - i * 0.08) / 0.6);
        dummy.position.set(0.55 + i * 0.26, 0.05, 0.05);
        dummy.scale.set(1, Math.max(0.001, h * p), 1);
        dummy.updateMatrix();
        m.setMatrixAt(i, dummy.matrix);
      });
      m.instanceMatrix.needsUpdate = true;
    }

    // The trend line draws itself from left to right.
    if (line.current) {
      const idx = line.current.geometry.index!.count;
      const p = ease((t - 1.1) / 1.4);
      line.current.geometry.setDrawRange(0, Math.floor((idx * p) / 3) * 3);
      if (lineEnd.current) lineEnd.current.scale.setScalar(Math.max(0.001, ease((t - 2.3) / 0.4)));
    }
    if (donut.current) {
      const p = ease((t - 1.2) / 1.0);
      donut.current.scale.setScalar(Math.max(0.001, p));
      donut.current.rotation.y = reduced ? 0.4 : -1.5 * (1 - p) + t * 0.15;
    }

    // Tilt toward the cursor; a swipe turns the board and it eases back to rest.
    spin.current.off += spin.current.v * step;
    spin.current.v *= Math.exp(-step * 2.4);
    spin.current.off *= Math.exp(-step * 0.9);
    tilt.current.lerp(pointer.current, k);
    if (root.current) {
      const idle = reduced ? 0 : Math.sin(t * 0.12) * 0.08;
      root.current.rotation.y = -0.16 + idle + tilt.current.x * 0.16 + spin.current.off;
      root.current.rotation.x = -tilt.current.y * 0.06;
    }
  });

  const cardMat = <meshLambertMaterial color="#ffffff" />;

  return (
    <group ref={root}>
      {/* Base board with faint chart gridlines */}
      <mesh geometry={geo.card} scale={[10.6, 1.6, 6.6]} position={[0, -0.08, 0]}>
        <meshLambertMaterial color="#f4f6fc" />
      </mesh>
      {[-2.4, -1.2, 0, 1.2, 2.4].map((z) => (
        <mesh key={z} position={[0, 0.002, z]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[10, 0.025]} />
          <meshBasicMaterial color="#dfe4f6" />
        </mesh>
      ))}

      {/* Soft shadows each floating card casts on the board */}
      {LAYERS.map((L, i) => (
        <mesh
          key={`s-${L.key}`}
          ref={(el) => {
            shadows.current[i] = el;
          }}
          position={[L.x + 0.25, 0.006, L.z + 0.35]}
          rotation-x={-Math.PI / 2}
        >
          <planeGeometry args={[L.w * 1.35, L.d * 1.45]} />
          <meshBasicMaterial map={shadowTex} transparent depthWrite={false} opacity={0} />
        </mesh>
      ))}

      {LAYERS.map((L, i) => (
        <group
          key={L.key}
          ref={(el) => {
            layers.current[i] = el;
          }}
          position={[L.x, 0.06, L.z]}
        >
          <mesh geometry={geo.card} scale={[L.w, 1, L.d]}>
            {cardMat}
          </mesh>

          {L.key === "bars" && (
            <>
              <instancedMesh ref={bars} args={[geo.bar, undefined, BAR_H.length]} frustumCulled={false}>
                <meshLambertMaterial />
              </instancedMesh>
              {/* axis line under the bars */}
              <mesh position={[0, 0.056, 0.35]}>
                <boxGeometry args={[5.3, 0.01, 0.03]} />
                <meshBasicMaterial color={SKELETON} />
              </mesh>
              <mesh position={[-2.1, 0.056, 1.25]}>
                <boxGeometry args={[1.4, 0.01, 0.12]} />
                <meshBasicMaterial color={SKELETON} />
              </mesh>
            </>
          )}

          {L.key === "line" && (
            <>
              <mesh ref={line} geometry={geo.tube} position={[0, 0.05, 0]}>
                <meshLambertMaterial color={ACCENT} />
              </mesh>
              <mesh ref={lineEnd} position={[geo.end.x, geo.end.y + 0.05, 0]}>
                <sphereGeometry args={[0.15, 16, 12]} />
                <meshLambertMaterial color={CORAL} />
              </mesh>
            </>
          )}

          {L.key === "donut" && (
            <group ref={donut} position={[0, 0.3, 0]}>
              {[
                { c: ACCENT, a: 0, len: 0.46 },
                { c: PERI, a: 0.47, len: 0.3 },
                { c: CORAL, a: 0.78, len: 0.21 },
              ].map((s) => (
                <mesh key={s.c} rotation={[-Math.PI / 2, 0, s.a * Math.PI * 2]}>
                  <torusGeometry args={[0.85, 0.24, mobile ? 8 : 14, mobile ? 24 : 48, s.len * Math.PI * 2]} />
                  <meshLambertMaterial color={s.c} />
                </mesh>
              ))}
            </group>
          )}

          {L.key === "kpi" && (
            <>
              <mesh position={[-0.6, 0.1, -0.2]}>
                <boxGeometry args={[1.2, 0.1, 0.42]} />
                <meshLambertMaterial color={ACCENT} />
              </mesh>
              <mesh position={[-0.75, 0.06, 0.35]}>
                <boxGeometry args={[0.9, 0.02, 0.12]} />
                <meshBasicMaterial color={SKELETON} />
              </mesh>
              <instancedMesh ref={mini} args={[geo.miniBar, undefined, MINI_H.length]} frustumCulled={false}>
                <meshLambertMaterial color={PERI} />
              </instancedMesh>
            </>
          )}
        </group>
      ))}
    </group>
  );
}

export default function DashboardScene({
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
      camera={{ position: [0, 8, 10.5], fov: mobile ? 40 : 36 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={() => requestAnimationFrame(onReady)}
    >
      <ambientLight intensity={0.5} />
      <hemisphereLight args={["#ffffff", "#cfd8f6", 1.1]} />
      <directionalLight position={[4, 10, 6]} intensity={1.5} color="#fff4ec" />
      <directionalLight position={[-6, 4, -3]} intensity={0.5} color="#c9d6ff" />
      <Board reduced={reduced} mobile={mobile} />
    </Canvas>
  );
}
