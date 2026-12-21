"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Billboard, Environment, Html, Lightformer } from "@react-three/drei";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { heroTech } from "@/data/site";
import { logoPaths } from "@/data/logos";
import { COMPOSITION_RADIUS, layoutFor, PITCH_LIMIT, ZOOM_MAX, ZOOM_MIN, type HeroControls } from "./heroLayout";

type Tech = (typeof heroTech)[number];
type Props = {
  mobile: boolean;
  reduced: boolean;
  active: boolean;
  eventSource: RefObject<HTMLElement | null>;
  controlsRef: RefObject<HeroControls>;
  onReady: () => void;
};

const FOV = 32;

export default function HeroScene({ mobile, reduced, active, eventSource, controlsRef, onReady }: Props) {
  return (
    <Canvas
      dpr={mobile ? [1, 1.5] : [1, 2]}
      camera={{ position: [0, 0, 14], fov: FOV }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      frameloop={!active ? "never" : reduced ? "demand" : "always"}
      eventSource={eventSource as RefObject<HTMLElement>}
      eventPrefix="client"
      raycaster={{ params: { Mesh: {}, Line: { threshold: 0.14 }, LOD: {}, Points: { threshold: 0.1 }, Sprite: {} } }}
      onCreated={({ gl }) => {
        gl.setClearColor("#0b1220");
        onReady();
      }}
    >
      <Scene mobile={mobile} reduced={reduced} controlsRef={controlsRef} />
      {!mobile && (
        <EffectComposer>
          <Bloom mipmapBlur intensity={0.45} luminanceThreshold={0.9} luminanceSmoothing={0.2} />
        </EffectComposer>
      )}
    </Canvas>
  );
}

/* Small seeded PRNG: stable particle layout without impure render-time randomness. */
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function Scene({ mobile, reduced, controlsRef }: { mobile: boolean; reduced: boolean; controlsRef: RefObject<HeroControls> }) {
  const { size, camera, invalidate } = useThree();
  const layout = layoutFor(size.width, size.height);
  const rig = useRef<THREE.Group>(null);
  const zoom = useRef(1);

  useEffect(() => {
    controlsRef.current.invalidate = invalidate;
  }, [controlsRef, invalidate]);

  /**
   * The composition always sits at the world origin and the camera looks straight at it, so orbits stay
   * concentric with no perspective skew. A view offset (lens shift) then places it on screen per breakpoint.
   */
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.setViewOffset(size.width, size.height, size.width / 2 - layout.x, size.height / 2 - layout.y, size.width, size.height);
    cam.updateProjectionMatrix();
    invalidate();
  }, [camera, size.width, size.height, layout.x, layout.y, invalidate]);

  const baseDistance = (COMPOSITION_RADIUS * (size.height / 2)) / (Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * layout.r);

  useFrame((state, dt) => {
    const c = controlsRef.current;
    const k = Math.min(1, dt * 60);

    if (!c.dragging && !reduced) {
      if (c.resetting) {
        c.yaw += (0 - c.yaw) * 0.08 * k;
        c.pitch += (0 - c.pitch) * 0.08 * k;
        c.zoom += (1 - c.zoom) * 0.08 * k;
        if (Math.abs(c.yaw) + Math.abs(c.pitch) + Math.abs(c.zoom - 1) < 0.002) c.resetting = false;
      } else {
        // Inertia after release, settling into a slow idle drift.
        c.yaw += c.vYaw * k + dt * 0.05;
        c.pitch = THREE.MathUtils.clamp(c.pitch + c.vPitch * k, -PITCH_LIMIT, PITCH_LIMIT);
        const decay = Math.pow(0.93, k);
        c.vYaw *= decay;
        c.vPitch *= decay;
      }
    }
    if (reduced && c.resetting) {
      c.yaw = c.pitch = 0;
      c.zoom = 1;
      c.resetting = false;
    }
    const r = rig.current;
    if (r && (r.rotation.x !== c.pitch || r.rotation.y !== c.yaw)) {
      r.rotation.set(c.pitch, c.yaw, 0);
      // Billboards updated earlier this frame against the old rotation; on-demand rendering needs one more pass.
      if (reduced) state.invalidate();
    }

    // Eased dolly-in on load (skipped for reduced motion), then the visitor's zoom.
    const intro = reduced ? 1 : 1 + 0.25 * Math.pow(1 - Math.min(1, state.clock.elapsedTime / 2.6), 3);
    zoom.current += (THREE.MathUtils.clamp(c.zoom, ZOOM_MIN, ZOOM_MAX) - zoom.current) * (reduced ? 1 : 0.12 * k);
    state.camera.position.set(0, 0, (baseDistance * intro) / zoom.current);
    state.camera.lookAt(0, 0, 0);
  });

  return (
    <>
      <ambientLight intensity={0.12} />
      <directionalLight position={[3, 4, 5]} intensity={0.6} color="#dfe8f5" />
      <pointLight position={[-3, -1, 2.5]} intensity={10} distance={12} color="#367deb" />
      <Environment resolution={mobile ? 64 : 256} frames={1}>
        <Lightformer form="rect" intensity={1.5} color="#ffffff" position={[0, 5, -2]} scale={[10, 2, 1]} />
        <Lightformer form="rect" intensity={3} color="#367deb" position={[-5, 0, 1]} rotation-y={Math.PI / 2} scale={[6, 4, 1]} />
        <Lightformer form="rect" intensity={2.2} color="#65a5ff" position={[5, -1, -1]} rotation-y={-Math.PI / 2} scale={[4, 6, 1]} />
        <Lightformer form="circle" intensity={2.2} color="#e88745" position={[2.5, -3, 3]} scale={0.7} />
      </Environment>

      {/* One rig: core, rings and logos share a single origin and rotate together. */}
      <group ref={rig}>
        <Core reduced={reduced} />
        {ORBITS.map((o, i) => (
          <Orbit key={i} {...o} disc={layout.disc} controlsRef={controlsRef} />
        ))}
      </group>
      <Particles count={mobile ? 380 : 1100} reduced={reduced} />
    </>
  );
}

/* ---------- Core: faceted metal body inside two counter-rotating lattices ---------- */

function Core({ reduced }: { reduced: boolean }) {
  const body = useRef<THREE.Mesh>(null);
  const inner = useRef<THREE.LineSegments>(null);
  const outer = useRef<THREE.Group>(null);

  const { innerEdges, outerEdges, nodes } = useMemo(() => {
    const outerGeo = new THREE.IcosahedronGeometry(1.55, 1);
    const pos = outerGeo.attributes.position;
    const seen = new Map<string, THREE.Vector3>();
    for (let i = 0; i < pos.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(pos, i);
      seen.set(v.toArray().map((n) => n.toFixed(3)).join(), v);
    }
    // A handful of lattice joints carry the orange signal.
    const nodes = [...seen.values()].filter((_, i) => i % 7 === 3);
    return {
      innerEdges: new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.18, 0)),
      outerEdges: new THREE.EdgesGeometry(outerGeo),
      nodes,
    };
  }, []);

  useFrame((_, dt) => {
    if (reduced) return;
    if (body.current) {
      body.current.rotation.y += dt * 0.12;
      body.current.rotation.x += dt * 0.04;
    }
    if (inner.current) inner.current.rotation.y -= dt * 0.09;
    if (outer.current) {
      outer.current.rotation.y += dt * 0.035;
      outer.current.rotation.z += dt * 0.015;
    }
  });

  return (
    <group rotation={[0.35, 0.4, 0]}>
      <mesh ref={body}>
        <icosahedronGeometry args={[0.88, 0]} />
        <meshPhysicalMaterial color="#c8d2df" metalness={1} roughness={0.28} clearcoat={0.6} clearcoatRoughness={0.2} flatShading envMapIntensity={0.95} />
      </mesh>
      <lineSegments ref={inner} geometry={innerEdges}>
        <lineBasicMaterial color="#65a5ff" transparent opacity={0.75} toneMapped={false} />
      </lineSegments>
      <group ref={outer}>
        <lineSegments geometry={outerEdges}>
          <lineBasicMaterial color="#367deb" transparent opacity={0.28} />
        </lineSegments>
        {nodes.map((v, i) => (
          <mesh key={i} position={v}>
            <sphereGeometry args={[0.032, 12, 12]} />
            <meshBasicMaterial color="#e88745" toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* ---------- Particles: a sparse shell around the composition ---------- */

function Particles({ count, reduced }: { count: number; reduced: boolean }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const r = rng(7);
    const a = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const rad = 4.6 + r() * 6;
      const th = r() * Math.PI * 2;
      const ph = Math.acos(2 * r() - 1);
      a[i * 3] = rad * Math.sin(ph) * Math.cos(th);
      a[i * 3 + 1] = rad * Math.cos(ph) * 0.6;
      a[i * 3 + 2] = rad * Math.sin(ph) * Math.sin(th) - 3;
    }
    return a;
  }, [count]);

  useFrame((_, dt) => {
    if (!reduced && ref.current) ref.current.rotation.y += dt * 0.012;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.024} color="#65a5ff" transparent opacity={0.5} sizeAttenuation depthWrite={false} />
    </points>
  );
}

/* ---------- Orbits: three concentric rings, three evenly spaced logos each ---------- */

type OrbitDef = { label: string; radius: number; tilt: [number, number, number]; speed: number; items: Tech[]; phase: number };

const ORBITS: OrbitDef[] = [
  { label: "Analysis · Python, SQL, Pandas", radius: 2.35, tilt: [0.5, 0, 0.12], speed: 0.14, items: [heroTech[0], heroTech[1], heroTech[2]], phase: 0 },
  { label: "BI & data · Power BI, Excel, MySQL", radius: 3.0, tilt: [-0.36, 0, -0.18], speed: -0.1, items: [heroTech[3], heroTech[4], heroTech[5]], phase: Math.PI / 3 },
  { label: "Engineering · React, Node.js, Git", radius: 3.55, tilt: [0.22, 0, -0.32], speed: 0.07, items: [heroTech[6], heroTech[7], heroTech[8]], phase: (2 * Math.PI) / 3 },
];

function Orbit({ label, radius, tilt, speed, items, phase, disc, controlsRef }: OrbitDef & { disc: number; controlsRef: RefObject<HeroControls> }) {
  const spin = useRef<THREE.Group>(null);
  const factor = useRef(1);
  const [ringHover, setRingHover] = useState(false);
  const [logoHover, setLogoHover] = useState(false);
  const lit = ringHover || logoHover;

  const ring = useMemo(() => {
    const pts = Array.from({ length: 161 }, (_, i) => {
      const a = (i / 160) * Math.PI * 2;
      return new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius);
    });
    return new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: "#65a5ff", transparent: true, opacity: 0.14 }),
    );
  }, [radius]);

  const ringRef = useRef<THREE.Line>(null);
  useEffect(() => {
    const m = ringRef.current?.material as THREE.LineBasicMaterial | undefined;
    if (!m) return;
    m.opacity = lit ? 0.55 : 0.14;
    m.color.set(lit ? "#8fbdff" : "#65a5ff");
    controlsRef.current.invalidate();
  }, [lit, controlsRef]);

  useFrame((_, dt) => {
    if (!spin.current) return;
    // A lit orbit eases almost to a stop so its logos are easy to read and click.
    factor.current += ((lit ? 0.08 : 1) - factor.current) * Math.min(1, dt * 4);
    spin.current.rotation.y += dt * speed * factor.current;
  });

  return (
    <group rotation={tilt}>
      <primitive
        ref={ringRef}
        object={ring}
        onPointerOver={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          setRingHover(true);
        }}
        onPointerOut={() => setRingHover(false)}
      />
      {ringHover && (
        <Html position={[radius, 0, 0]} center zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
          <span className="whitespace-nowrap rounded-[6px] border border-line bg-bg-2 px-2 py-1 font-mono text-[11px] text-soft">{label}</span>
        </Html>
      )}
      <group ref={spin} rotation-y={phase}>
        {items.map((t, i) => {
          const a = (i / items.length) * Math.PI * 2;
          return (
            <group key={t.name} position={[Math.cos(a) * radius, 0, Math.sin(a) * radius]}>
              <TechDisc tech={t} size={disc} controlsRef={controlsRef} onHover={setLogoHover} />
            </group>
          );
        })}
      </group>
    </group>
  );
}

const tmp = new THREE.Vector3();

function TechDisc({
  tech,
  size,
  controlsRef,
  onHover,
}: {
  tech: Tech;
  size: number;
  controlsRef: RefObject<HeroControls>;
  onHover: (v: boolean) => void;
}) {
  const mesh = useRef<THREE.Mesh>(null);
  const [hover, setHover] = useState(false);
  const texture = useMemo(() => makeTexture(tech), [tech]);

  useFrame((_, dt) => {
    const s = hover ? 1.2 : 1;
    mesh.current?.scale.lerp(tmp.set(s, s, s), Math.min(1, dt * 8));
  });

  const set = (v: boolean) => {
    setHover(v);
    onHover(v);
    controlsRef.current.overLogo = v;
    controlsRef.current.invalidate();
  };

  return (
    <Billboard>
      <mesh
        ref={mesh}
        onPointerOver={(e) => {
          e.stopPropagation();
          set(true);
        }}
        onPointerOut={() => set(false)}
        onClick={(e) => {
          e.stopPropagation();
          if (controlsRef.current.moved) return; // the press was a drag, not a click
          set(false);
          window.location.hash = `skill-${tech.skill}`;
        }}
      >
        <circleGeometry args={[size / 2, 48]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
      {hover && (
        <Html center position={[0, size * 0.95, 0]} zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
          <span className="whitespace-nowrap rounded-[6px] border border-line bg-bg-2 px-2 py-1 font-mono text-[11px] text-ink">{tech.name}</span>
        </Html>
      )}
    </Billboard>
  );
}

/* ---------- Logo plates ---------- */

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

// Slightly different slate-blue plate per technology, all opaque.
const PLATES = ["#22324c", "#1f3150", "#243552", "#20304a", "#263854", "#1e2f4b", "#23344f", "#25395a", "#213450"];

/** Opaque plate: slate disc, fine blue rim, brand mark (or wordmark) at a consistent optical size. */
function makeTexture(t: Tech) {
  const S = 256;
  const plate = PLATES[heroTech.indexOf(t)] ?? PLATES[0];
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const x = c.getContext("2d")!;

  x.fillStyle = plate;
  x.fillRect(0, 0, S, S); // full fill: no transparent fringe at the circle edge
  const g = x.createRadialGradient(S * 0.32, S * 0.26, 6, S / 2, S / 2, S / 2);
  g.addColorStop(0, "rgba(255,255,255,0.09)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, S, S);
  x.beginPath();
  x.arc(S / 2, S / 2, S / 2 - 5, 0, Math.PI * 2);
  x.lineWidth = 6;
  x.strokeStyle = "#3f679f";
  x.stroke();

  if ("logo" in t) {
    const { hex, path } = logoPaths[t.logo];
    // Brand colour where it reads on the plate; the brand's white (monochrome) mark otherwise.
    const fill = contrast(hex, plate) >= 3 ? hex : "#f1f5fa";
    const s = (S * 0.48) / 24;
    x.save();
    x.translate(S / 2 - 12 * s, S / 2 - 12 * s);
    x.scale(s, s);
    x.fillStyle = fill;
    x.fill(new Path2D(path));
    x.restore();
  } else {
    const css = getComputedStyle(document.documentElement);
    const family = (t.name === "SQL" ? css.getPropertyValue("--font-geist-mono") : css.getPropertyValue("--font-space-grotesk")) || "sans-serif";
    x.fillStyle = t.color;
    // Two-word names stack; every wordmark is fitted to the same optical width so all plates carry equal weight.
    const lines = t.text.split(" ");
    let px = 92;
    do x.font = `700 ${--px}px ${family}, ui-sans-serif, sans-serif`;
    while (Math.max(...lines.map((l) => x.measureText(l).width)) > S * 0.56 && px > 30);
    x.textAlign = "center";
    x.textBaseline = "middle";
    const lh = px * 0.95;
    lines.forEach((l, i) => x.fillText(l, S / 2, S / 2 + 4 + (i - (lines.length - 1) / 2) * lh));
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
