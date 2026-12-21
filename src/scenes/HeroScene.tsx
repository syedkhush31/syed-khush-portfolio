"use client";

import { useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Billboard, Environment, Html, Lightformer } from "@react-three/drei";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { heroTech } from "@/data/site";
import { logoPaths } from "@/data/logos";

type Tech = (typeof heroTech)[number];
type Props = {
  mobile: boolean;
  reduced: boolean;
  active: boolean;
  eventSource: RefObject<HTMLElement | null>;
  onReady: () => void;
};

export default function HeroScene({ mobile, reduced, active, eventSource, onReady }: Props) {
  return (
    <Canvas
      dpr={mobile ? [1, 1.5] : [1, 2]}
      camera={{ position: [0, 0, reduced ? 9 : 11], fov: 35 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      frameloop={!active ? "never" : reduced ? "demand" : "always"}
      eventSource={eventSource as RefObject<HTMLElement>}
      eventPrefix="client"
      onCreated={({ gl }) => {
        gl.setClearColor("#0b1220");
        onReady();
      }}
    >
      <Scene mobile={mobile} reduced={reduced} />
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

function Scene({ mobile, reduced }: { mobile: boolean; reduced: boolean }) {
  const { size } = useThree();
  const wide = size.width >= 1024;
  const tablet = size.width >= 768 && !wide;
  const position: [number, number, number] = wide ? [2.8, 0.1, 0] : tablet ? [1.75, 1.7, 0] : [0.15, 1.5, 0];
  const scale = wide ? 0.86 : tablet ? 0.6 : 0.56;
  const hoveredRef = useRef(false);

  // Eased dolly-in on load, then a gentle pointer-follow. Nothing moves with reduced motion.
  useFrame((state, dt) => {
    if (reduced) return;
    const t = Math.min(1, state.clock.elapsedTime / 2.6);
    const cam = state.camera;
    cam.position.z = 11 - 2 * (1 - Math.pow(1 - t, 3));
    const k = Math.min(1, dt * 1.8);
    cam.position.x += (state.pointer.x * 0.45 - cam.position.x) * k;
    cam.position.y += (state.pointer.y * 0.25 - cam.position.y) * k;
    cam.lookAt(0, 0, 0);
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

      <group position={position} scale={scale}>
        <Core reduced={reduced} />
        {ORBITS.map((o, i) => (
          <Orbit key={i} {...o} reduced={reduced} hoveredRef={hoveredRef} />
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
    const outerGeo = new THREE.IcosahedronGeometry(1.8, 1);
    const pos = outerGeo.attributes.position;
    const seen = new Map<string, THREE.Vector3>();
    for (let i = 0; i < pos.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(pos, i);
      seen.set(v.toArray().map((n) => n.toFixed(3)).join(), v);
    }
    // A handful of lattice joints carry the orange signal.
    const nodes = [...seen.values()].filter((_, i) => i % 7 === 3);
    return {
      innerEdges: new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.38, 0)),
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
        <icosahedronGeometry args={[1.02, 0]} />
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
            <sphereGeometry args={[0.035, 12, 12]} />
            <meshBasicMaterial color="#e88745" toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* ---------- Particles ---------- */

function Particles({ count, reduced }: { count: number; reduced: boolean }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const r = rng(7);
    const a = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const rad = 3 + r() * 6;
      const th = r() * Math.PI * 2;
      const ph = Math.acos(2 * r() - 1);
      a[i * 3] = rad * Math.sin(ph) * Math.cos(th) + 1.5;
      a[i * 3 + 1] = rad * Math.cos(ph) * 0.55;
      a[i * 3 + 2] = rad * Math.sin(ph) * Math.sin(th) - 2;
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
      <pointsMaterial size={0.022} color="#65a5ff" transparent opacity={0.5} sizeAttenuation depthWrite={false} />
    </points>
  );
}

/* ---------- Orbits ---------- */

const ORBITS: { radius: number; tilt: [number, number, number]; speed: number; items: Tech[]; phase: number }[] = [
  { radius: 2.3, tilt: [0.42, 0, 0.2], speed: 0.16, items: heroTech.slice(0, 3), phase: 0.3 },
  { radius: 2.95, tilt: [-0.32, 0, -0.3], speed: -0.11, items: heroTech.slice(3, 6), phase: 1.4 },
  { radius: 3.6, tilt: [0.6, 0, 0.06], speed: 0.075, items: heroTech.slice(6, 9), phase: 2.2 },
];

function Orbit({
  radius,
  tilt,
  speed,
  items,
  phase,
  reduced,
  hoveredRef,
}: (typeof ORBITS)[number] & { reduced: boolean; hoveredRef: RefObject<boolean> }) {
  const spin = useRef<THREE.Group>(null);
  const factor = useRef(1);

  const ring = useMemo(() => {
    const pts = Array.from({ length: 129 }, (_, i) => {
      const a = (i / 128) * Math.PI * 2;
      return new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius);
    });
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    return new THREE.Line(geo, new THREE.LineBasicMaterial({ color: "#65a5ff", transparent: true, opacity: 0.1 }));
  }, [radius]);

  useFrame((_, dt) => {
    if (reduced || !spin.current) return;
    // Orbits ease almost to a stop while a logo is hoveredRef, so it's easy to read and click.
    factor.current += ((hoveredRef.current ? 0.12 : 1) - factor.current) * Math.min(1, dt * 4);
    spin.current.rotation.y += dt * speed * factor.current;
  });

  return (
    <group rotation={tilt}>
      <primitive object={ring} />
      <group ref={spin} rotation-y={phase}>
        {items.map((t, i) => {
          const a = (i / items.length) * Math.PI * 2;
          return (
            <group key={t.name} position={[Math.cos(a) * radius, 0, Math.sin(a) * radius]}>
              <TechDisc tech={t} hoveredRef={hoveredRef} />
            </group>
          );
        })}
      </group>
    </group>
  );
}

const SIZE = 0.5;
const tmp = new THREE.Vector3();

function TechDisc({ tech, hoveredRef }: { tech: Tech; hoveredRef: RefObject<boolean> }) {
  const mesh = useRef<THREE.Mesh>(null);
  const [hover, setHover] = useState(false);
  const texture = useMemo(() => makeTexture(tech), [tech]);

  useFrame((_, dt) => {
    const s = hover ? 1.22 : 1;
    mesh.current?.scale.lerp(tmp.set(s, s, s), Math.min(1, dt * 8));
  });

  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHover(true);
    hoveredRef.current = true;
    document.body.style.cursor = "pointer";
  };
  const out = () => {
    setHover(false);
    hoveredRef.current = false;
    document.body.style.cursor = "";
  };

  return (
    <Billboard>
      <mesh
        ref={mesh}
        onPointerOver={over}
        onPointerOut={out}
        onClick={(e) => {
          e.stopPropagation();
          out();
          window.location.hash = `skill-${tech.skill}`;
        }}
      >
        <circleGeometry args={[SIZE / 2, 48]} />
        <meshBasicMaterial map={texture} transparent toneMapped={false} />
      </mesh>
      {hover && (
        <Html center position={[0, SIZE * 0.95, 0]} zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
          <span className="whitespace-nowrap rounded-[6px] border border-line bg-bg-2/90 px-2 py-1 font-mono text-[11px] text-ink">{tech.name}</span>
        </Html>
      )}
    </Billboard>
  );
}

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Draws a logo plate to a canvas texture: dark slate disc, fine blue rim, brand mark or wordmark. */
function makeTexture(t: Tech) {
  const S = 256;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const x = c.getContext("2d")!;

  const g = x.createRadialGradient(S * 0.35, S * 0.28, 8, S / 2, S / 2, S / 2);
  g.addColorStop(0, "#24354f");
  g.addColorStop(1, "#101a2b");
  x.beginPath();
  x.arc(S / 2, S / 2, S / 2 - 4, 0, Math.PI * 2);
  x.fillStyle = g;
  x.fill();
  x.lineWidth = 4;
  x.strokeStyle = "rgba(101,165,255,0.5)";
  x.stroke();

  if ("logo" in t) {
    const { hex, path } = logoPaths[t.logo];
    const s = (S * 0.46) / 24;
    x.save();
    x.translate(S / 2 - 12 * s, S / 2 - 12 * s);
    x.scale(s, s);
    x.fillStyle = luminance(hex) < 0.1 ? "#f1f5fa" : hex;
    x.fill(new Path2D(path));
    x.restore();
  } else {
    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-space-grotesk") || "sans-serif";
    x.fillStyle = t.color;
    x.font = `700 ${t.text.length > 4 ? 46 : 70}px ${family}, ui-sans-serif, sans-serif`;
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillText(t.text, S / 2, S / 2 + 3);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
