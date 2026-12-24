"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/*
 * Hero scene: a living bar chart. A square field of soft, rounded bars rises and falls in slow waves, and a
 * swell follows the pointer (or wanders on its own when there is none). Bars are coloured by height, from mist
 * white through periwinkle to ultramarine, with a few coral "outliers". One InstancedMesh, so it is one draw call.
 */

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
    return s;
  }, [n]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const color = useMemo(() => new THREE.Color(), []);
  const ray = useMemo(() => new THREE.Raycaster(), []);
  const floor = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []);
  const hit = useMemo(() => new THREE.Vector3(), []);
  const swell = useRef(new THREE.Vector2(0, 0));
  const target = useMemo(() => new THREE.Vector2(), []);
  const last = useRef({ x: 0, y: 0, t: 0 });

  useEffect(() => () => geometry.dispose(), [geometry]);

  // Track the cursor (or a finger) across the page, mapped into this canvas's normalised device coordinates.
  // Touch listeners are passive, so a tap or drag on the terrain moves the swell without blocking page scroll.
  useEffect(() => {
    const at = (x: number, y: number) => {
      const r = gl.domElement.getBoundingClientRect();
      pointer.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
    };
    const move = (e: PointerEvent) => e.pointerType === "mouse" && at(e.clientX, e.clientY);
    const touch = (e: TouchEvent) => e.touches[0] && at(e.touches[0].clientX, e.touches[0].clientY);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("touchstart", touch, { passive: true });
    window.addEventListener("touchmove", touch, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("touchstart", touch);
      window.removeEventListener("touchmove", touch);
    };
  }, [gl, pointer]);

  useFrame((state, dt) => {
    const m = mesh.current;
    if (!m) return;
    const t = reduced ? 1.6 : state.clock.elapsedTime;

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
    swell.current.lerp(target.set(tx, tz), reduced ? 1 : 1 - Math.exp(-Math.min(dt, 0.1) * 3.6));

    let i = 0;
    for (let a = 0; a < n; a++) {
      for (let b = 0; b < n; b++, i++) {
        const x = a * gap - half;
        const z = b * gap - half;
        const wave = (Math.sin(x * 0.55 + t * 0.7) * Math.cos(z * 0.45 - t * 0.5) + 1) * 0.5;
        const d2 = (x - swell.current.x) ** 2 + (z - swell.current.y) ** 2;
        const bump = Math.exp(-d2 / 2.0);
        const h = 0.12 + wave * 0.85 + bump * 1.8;
        dummy.position.set(x, 0, z);
        dummy.scale.set(1, h, 1);
        dummy.updateMatrix();
        m.setMatrixAt(i, dummy.matrix);

        const k = THREE.MathUtils.clamp((h - 0.2) / 1.7, 0, 1);
        if (outliers.has(i)) color.copy(CORAL);
        else if (k < 0.45) color.copy(BASE).lerp(MID, k / 0.45);
        else color.copy(MID).lerp(TOP, (k - 0.45) / 0.55);
        m.setColorAt(i, color);
      }
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;

    if (group.current && !reduced) group.current.rotation.y = -0.78 + Math.sin(t * 0.08) * 0.12 + pointer.x * 0.05;
  });

  return (
    <group ref={group} rotation={[0, -0.78, 0]}>
      <instancedMesh ref={mesh} args={[geometry, undefined, n * n]} frustumCulled={false}>
        <meshStandardMaterial roughness={0.42} metalness={0.05} />
      </instancedMesh>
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
