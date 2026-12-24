"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Billboard, Environment, Html, Lightformer } from "@react-three/drei";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { heroTech } from "@/data/site";
import { logoPaths } from "@/data/logos";
import { COMPOSITION_RADIUS, layoutFor, type GlobeSpin } from "./heroLayout";

type Tech = (typeof heroTech)[number];
type Props = {
  mobile: boolean;
  reduced: boolean;
  active: boolean;
  eventSource: RefObject<HTMLElement | null>;
  spinRef: RefObject<GlobeSpin>;
  onReady: () => void;
};

const FOV = 32;

export default function HeroScene({
  mobile,
  reduced,
  active,
  eventSource,
  spinRef,
  onReady,
}: Props) {
  return (
    <Canvas
      dpr={mobile ? [1, 1.5] : [1, 2]}
      camera={{ position: [0, 0, 14], fov: FOV }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      frameloop={!active ? "never" : reduced ? "demand" : "always"}
      eventSource={eventSource as RefObject<HTMLElement>}
      eventPrefix="client"
      onCreated={({ gl }) => {
        gl.setClearColor("#0b0e13"); // page background only; model materials are untouched
        onReady();
      }}
    >
      <Scene mobile={mobile} reduced={reduced} spinRef={spinRef} />
      {!mobile && (
        <EffectComposer>
          <Bloom
            mipmapBlur
            intensity={0.45}
            luminanceThreshold={0.9}
            luminanceSmoothing={0.2}
          />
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

function Scene({
  mobile,
  reduced,
  spinRef,
}: {
  mobile: boolean;
  reduced: boolean;
  spinRef: RefObject<GlobeSpin>;
}) {
  const { size, camera, invalidate } = useThree();
  const layout = layoutFor(size.width, size.height);
  const rig = useRef<THREE.Group>(null);

  useEffect(() => {
    spinRef.current.invalidate = invalidate;
  }, [spinRef, invalidate]);

  /**
   * The composition always sits at the world origin and the camera looks straight at it, so the rings stay
   * concentric with no perspective skew. A view offset (lens shift) places it on screen per breakpoint.
   */
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.setViewOffset(
      size.width,
      size.height,
      size.width / 2 - layout.x,
      size.height / 2 - layout.y,
      size.width,
      size.height,
    );
    cam.updateProjectionMatrix();
    invalidate();
  }, [camera, size.width, size.height, layout.x, layout.y, invalidate]);

  const distance =
    (COMPOSITION_RADIUS * (size.height / 2)) /
    (Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * layout.r);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    // Eased dolly-in on load, then a slow sway of the whole system for a sense of depth.
    const intro = reduced
      ? 1
      : 1 + 0.25 * Math.pow(1 - Math.min(1, t / 2.6), 3);
    state.camera.position.set(0, 0, distance * intro);
    state.camera.lookAt(0, 0, 0);
    if (rig.current && !reduced) {
      rig.current.rotation.x = Math.sin(t * 0.11) * 0.05;
      rig.current.rotation.y = Math.sin(t * 0.07) * 0.14;
    }
  });

  return (
    <>
      <ambientLight intensity={0.12} />
      <directionalLight position={[3, 4, 5]} intensity={0.6} color="#dfe8f5" />
      <pointLight
        position={[-3, -1, 2.5]}
        intensity={10}
        distance={12}
        color="#367deb"
      />
      <Environment resolution={mobile ? 64 : 256} frames={1}>
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#ffffff"
          position={[0, 5, -2]}
          scale={[10, 2, 1]}
        />
        <Lightformer
          form="rect"
          intensity={3}
          color="#367deb"
          position={[-5, 0, 1]}
          rotation-y={Math.PI / 2}
          scale={[6, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#65a5ff"
          position={[5, -1, -1]}
          rotation-y={-Math.PI / 2}
          scale={[4, 6, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          color="#c49a6c"
          position={[3, 3, 3]}
          scale={[3, 1.2, 1]}
        />
        <Lightformer
          form="circle"
          intensity={2.2}
          color="#e88745"
          position={[2.5, -3, 3]}
          scale={0.7}
        />
      </Environment>

      {/* One rig: core, rings and logos share a single origin. */}
      <group ref={rig}>
        <Core reduced={reduced} spinRef={spinRef} />
        {ORBITS.map((o, i) => (
          <Orbit
            key={i}
            {...o}
            disc={layout.disc}
            reduced={reduced}
            mobile={mobile}
            spinRef={spinRef}
          />
        ))}
      </group>
      <Particles count={mobile ? 380 : 1100} reduced={reduced} />
    </>
  );
}

/* ---------- Core: faceted metal body inside two counter-rotating lattices ---------- */

function Core({
  reduced,
  spinRef,
}: {
  reduced: boolean;
  spinRef: RefObject<GlobeSpin>;
}) {
  const globe = useRef<THREE.Group>(null);
  const body = useRef<THREE.Mesh>(null);
  const inner = useRef<THREE.LineSegments>(null);
  const outer = useRef<THREE.Group>(null);

  const { innerEdges, outerEdges, nodes } = useMemo(() => {
    const outerGeo = new THREE.IcosahedronGeometry(1.55, 1);
    const pos = outerGeo.attributes.position;
    const seen = new Map<string, THREE.Vector3>();
    for (let i = 0; i < pos.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(pos, i);
      seen.set(
        v
          .toArray()
          .map((n) => n.toFixed(3))
          .join(),
        v,
      );
    }
    // A handful of lattice joints carry the orange signal.
    const nodes = [...seen.values()].filter((_, i) => i % 7 === 3);
    return {
      innerEdges: new THREE.EdgesGeometry(
        new THREE.IcosahedronGeometry(1.18, 0),
      ),
      outerEdges: new THREE.EdgesGeometry(outerGeo),
      nodes,
    };
  }, []);

  useFrame((state, dt) => {
    // Globe: apply the visitor's drag, then let any release momentum ease out like a spun classroom globe.
    const s = spinRef.current;
    const g = globe.current;
    if (g) {
      const k = Math.min(3, dt * 60);
      let ax = s.pendX;
      let ay = s.pendY;
      s.pendX = s.pendY = 0;
      if (!s.dragging && !reduced) {
        ax += s.vx * k;
        ay += s.vy * k;
        const decay = Math.pow(0.955, k);
        s.vx = Math.abs(s.vx) < 1e-5 ? 0 : s.vx * decay;
        s.vy = Math.abs(s.vy) < 1e-5 ? 0 : s.vy * decay;
      }
      if (ax || ay) {
        // Rotate about the viewer's axes, so the surface always follows the pointer, whatever the current orientation.
        g.quaternion
          .premultiply(qa.setFromAxisAngle(Y_AXIS, ay))
          .premultiply(qa.setFromAxisAngle(X_AXIS, ax));
        if (reduced) state.invalidate();
      }
    }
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
    <group ref={globe}>
      <group rotation={[0.35, 0.4, 0]}>
        <mesh ref={body}>
          <icosahedronGeometry args={[0.88, 0]} />
          <meshPhysicalMaterial
            color="#dce3ec"
            metalness={1}
            roughness={0.28}
            clearcoat={0.6}
            clearcoatRoughness={0.2}
            flatShading
            envMapIntensity={0.95}
          />
        </mesh>
        <lineSegments ref={inner} geometry={innerEdges}>
          <lineBasicMaterial
            color="#65a5ff"
            transparent
            opacity={0.75}
            toneMapped={false}
          />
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
    </group>
  );
}

const qa = new THREE.Quaternion();
const X_AXIS = new THREE.Vector3(1, 0, 0);
const Y_AXIS = new THREE.Vector3(0, 1, 0);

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
      <pointsMaterial
        size={0.024}
        color="#65a5ff"
        transparent
        opacity={0.5}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

/* ---------- Orbits: three concentric tilted rings, each turning at its own pace ---------- */

type OrbitDef = {
  radius: number;
  tilt: [number, number, number];
  speed: number;
  items: Tech[];
  phase: number;
};

// Different radii, tilts, speeds and directions. 14 logos split 4 / 5 / 5 so the arc between neighbours
// stays about the same on every ring (2π·r / n ≈ 3.7, 3.8, 4.5 world units); each ring spaces its own evenly.
const ORBITS: OrbitDef[] = [
  {
    radius: 2.35,
    tilt: [0.5, 0, 0.12],
    speed: 0.16,
    items: [heroTech[0], heroTech[1], heroTech[2], heroTech[11]], // Python, SQL, Pandas, NumPy
    phase: 0,
  },
  {
    radius: 3.0,
    tilt: [-0.36, 0, -0.18],
    speed: -0.115,
    items: [heroTech[3], heroTech[9], heroTech[4], heroTech[5], heroTech[13]], // Power BI, Jupyter, Excel, MySQL, Postman
    phase: Math.PI / 3,
  },
  {
    radius: 3.55,
    tilt: [0.22, 0, -0.32],
    speed: 0.08,
    items: [heroTech[6], heroTech[8], heroTech[7], heroTech[10], heroTech[12]], // React, Git, Node.js, GitHub, VS Code
    phase: (2 * Math.PI) / 3,
  },
];

function Orbit({
  radius,
  tilt,
  speed,
  items,
  phase,
  disc,
  reduced,
  mobile,
  spinRef,
}: OrbitDef & {
  disc: number;
  reduced: boolean;
  mobile: boolean;
  spinRef: RefObject<GlobeSpin>;
}) {
  const plane = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const signal = useRef<THREE.Mesh>(null);
  const hoveredRef = useRef(false);
  const pace = useRef(1);
  const angle = useRef(phase);

  const ring = useMemo(() => {
    const pts = Array.from({ length: 161 }, (_, i) => {
      const a = (i / 160) * Math.PI * 2;
      return new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius);
    });
    return new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({
        color: "#65a5ff",
        transparent: true,
        opacity: 0.16,
      }),
    );
  }, [radius]);

  useFrame((state, dt) => {
    if (reduced) return;
    const t = state.clock.elapsedTime;
    // Ease toward a slower pace while a logo on this ring is hovered, so it can be read and clicked.
    pace.current +=
      ((hoveredRef.current ? 0.3 : 1) - pace.current) * Math.min(1, dt * 3);
    // A slight, slow breathing in speed keeps the motion from feeling mechanical.
    angle.current +=
      dt * speed * pace.current * (1 + 0.14 * Math.sin(t * 0.23 + phase * 2));
    if (spin.current) spin.current.rotation.y = angle.current;
    // The ring plane precesses a few degrees, adding depth without changing its character.
    if (plane.current) {
      plane.current.rotation.x = tilt[0] + Math.sin(t * 0.09 + phase) * 0.035;
      plane.current.rotation.z = tilt[2] + Math.cos(t * 0.07 + phase) * 0.03;
    }
    // A faint data signal runs the ring the other way, a little faster than the logos.
    if (signal.current) {
      const a = -t * Math.abs(speed) * 2.4 + phase * 3;
      signal.current.position.set(
        Math.cos(a) * radius,
        0,
        Math.sin(a) * radius,
      );
    }
  });

  return (
    <group ref={plane} rotation={tilt}>
      <primitive object={ring} />
      {!mobile && (
        <mesh ref={signal} position={[radius, 0, 0]}>
          <sphereGeometry args={[0.035, 10, 10]} />
          <meshBasicMaterial color="#8fbdff" toneMapped={false} />
        </mesh>
      )}
      <group ref={spin} rotation-y={phase}>
        {items.map((t, i) => {
          const a = (i / items.length) * Math.PI * 2;
          return (
            <group
              key={t.name}
              position={[Math.cos(a) * radius, 0, Math.sin(a) * radius]}
            >
              <TechDisc
                tech={t}
                size={disc}
                radius={radius}
                hoveredRef={hoveredRef}
                spinRef={spinRef}
              />
            </group>
          );
        })}
      </group>
    </group>
  );
}

const world = new THREE.Vector3();

function TechDisc({
  tech,
  size,
  radius,
  hoveredRef,
  spinRef,
}: {
  tech: Tech;
  size: number;
  radius: number;
  hoveredRef: RefObject<boolean>;
  spinRef: RefObject<GlobeSpin>;
}) {
  const mesh = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  const hoverScale = useRef(1);
  const [hover, setHover] = useState(false);
  const invalidate = useThree((s) => s.invalidate);
  const texture = useMemo(
    () => makeTexture(tech, invalidate),
    [tech, invalidate],
  );

  useFrame((_, dt) => {
    const m = mesh.current;
    if (!m) return;
    // Depth cue: plates on the near side of their ring are a touch larger and brighter than on the far side.
    m.getWorldPosition(world);
    const near = THREE.MathUtils.clamp((world.z + radius) / (2 * radius), 0, 1);
    hoverScale.current +=
      ((hover ? 1.2 : 1) - hoverScale.current) * Math.min(1, dt * 8);
    m.scale.setScalar((0.9 + 0.16 * near) * hoverScale.current);
    mat.current?.color.setScalar(hover ? 1 : 0.62 + 0.38 * near);
  });

  const set = (v: boolean) => {
    setHover(v);
    hoveredRef.current = v;
    document.getElementById("home")!.style.cursor = v ? "pointer" : "";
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
          if (spinRef.current.moved || spinRef.current.dragging) return; // that press was a globe drag
          set(false);
          window.location.hash = `skill-${tech.skill}`;
        }}
      >
        <circleGeometry args={[size / 2, 48]} />
        <meshBasicMaterial ref={mat} map={texture} toneMapped={false} />
      </mesh>
      {hover && (
        <Html
          center
          position={[0, size * 0.95, 0]}
          zIndexRange={[20, 0]}
          style={{ pointerEvents: "none" }}
        >
          <span className="select-none whitespace-nowrap rounded-[6px] border border-line bg-bg-2 px-2 py-1 font-mono text-[11px] text-ink">
            {tech.name}
          </span>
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
const PLATES = [
  "#22324c",
  "#1f3150",
  "#243552",
  "#20304a",
  "#263854",
  "#1e2f4b",
  "#23344f",
  "#25395a",
  "#213450",
  "#22334e",
  "#1f324d",
  "#243653",
  "#20314c",
  "#233551",
];
const S = 256;
const MARK = S * 0.56; // every mark fits the same box, so all plates carry equal visual weight

/** Opaque plate: slate disc and fine blue rim, with the brand mark centred inside. */
function makeTexture(t: Tech, invalidate: () => void) {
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

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  if ("logo" in t) {
    const { hex, path } = logoPaths[t.logo];
    // Brand colour where it reads on the plate; the brand's white (monochrome) mark otherwise.
    const s = MARK / 24;
    x.save();
    x.translate(S / 2 - 12 * s, S / 2 - 12 * s);
    x.scale(s, s);
    x.fillStyle = contrast(hex, plate) >= 3 ? hex : "#f1f5fa";
    x.fill(new Path2D(path));
    x.restore();
  } else {
    // Full-colour official SVG, drawn once it loads, contained in the same box and centred.
    const img = new Image();
    img.onload = () => {
      const k = MARK / Math.max(img.naturalWidth, img.naturalHeight);
      const w = img.naturalWidth * k;
      const h = img.naturalHeight * k;
      x.drawImage(img, (S - w) / 2, (S - h) / 2, w, h);
      tex.needsUpdate = true;
      invalidate();
    };
    img.src = t.src;
  }
  return tex;
}
