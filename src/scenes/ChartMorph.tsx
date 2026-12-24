"use client";

import { ContactShadows } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/*
 * Hero scene: sixteen glossy blocks that rebuild themselves into one chart after another: scattered raw data,
 * a bar chart, a thick 3D trend line and a segmented donut, on a loop. Studio lighting comes from a generated
 * room environment (no downloads), and a soft contact shadow grounds it on the page; the canvas is transparent so
 * it sits straight on the site. The cursor tilts it; tapping a block spins it; the charts change on their own loop.
 * Shapes are decorative, not data.
 */

const N = 16;
// The site's periwinkle, ultramarine and coral, a shade deeper so the blocks hold their own on white.
const LOW = new THREE.Color("#7d8cf2");
const PERI = new THREE.Color("#5f70e6");
const HIGH = new THREE.Color("#2a3ac4");
const CORAL = new THREE.Color("#ee6a40");
const UP = new THREE.Vector3(0, 1, 0);
const smooth = (x: number) => {
  const t = THREE.MathUtils.clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
};

// Scratch objects reused every frame (one scene on the page, so module scope is fine).
const dummy = new THREE.Object3D();
const q = new THREE.Quaternion();
const c = new THREE.Color();

type Form = { p: THREE.Vector3[]; q: THREE.Quaternion[]; s: THREE.Vector3[]; c: THREE.Color[] };

/** Every chart form, built once from a seeded random source so it looks the same on every visit. */
function buildForms(): Form[] {
  let seed = 5;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const forms: Form[] = [];
  const make = (f: (i: number, o: { p: THREE.Vector3; q: THREE.Quaternion; s: THREE.Vector3; c: THREE.Color }) => void) => {
    const form: Form = { p: [], q: [], s: [], c: [] };
    for (let i = 0; i < N; i++) {
      const o = { p: new THREE.Vector3(), q: new THREE.Quaternion(), s: new THREE.Vector3(1, 1, 1), c: new THREE.Color() };
      f(i, o);
      form.p.push(o.p);
      form.q.push(o.q);
      form.s.push(o.s);
      form.c.push(o.c);
    }
    forms.push(form);
  };
  const e = new THREE.Euler();
  const BASE = -1.25; // the floor the bars stand on

  // 0 · raw data: blocks of mixed sizes, scattered and tilted.
  make((i, o) => {
    const sz = 0.45 + rnd() * 0.4;
    o.p.set((rnd() * 2 - 1) * 3.6, BASE + 0.4 + rnd() * 2.4, (rnd() * 2 - 1) * 1.2);
    o.q.setFromEuler(e.set(rnd() * Math.PI, rnd() * Math.PI, rnd() * Math.PI));
    o.s.set(sz, sz, sz);
    o.c.copy(rnd() < 0.15 ? CORAL : LOW).lerp(PERI, rnd() * 0.5);
  });

  // 1 · bar chart: a rising trend with some wobble; the last bar is the coral peak.
  make((i, o) => {
    const h = 0.5 + (i / (N - 1)) * 2.6 + Math.sin(i * 1.7) * 0.3;
    o.p.set(-3.75 + i * 0.5, BASE + h / 2, 0);
    o.s.set(0.44, h, 0.62);
    o.c.copy(i === N - 1 ? CORAL : LOW.clone().lerp(HIGH, i / (N - 2)));
  });

  // 2 · trend: the blocks lie end to end along a rising, rippled curve, making a thick 3D line.
  const curve = (x: number) => -0.75 + ((x + 4) / 8) * 2.2 + 0.38 * Math.sin(1.3 * x);
  make((i, o) => {
    const a = -4 + i * 0.5;
    const b = a + 0.5;
    const ya = curve(a);
    const yb = curve(b);
    o.p.set((a + b) / 2, (ya + yb) / 2, 0);
    o.q.setFromEuler(e.set(0, 0, Math.atan2(yb - ya, b - a)));
    o.s.set(Math.hypot(b - a, yb - ya) + 0.05, 0.32, 0.8);
    o.c.copy(i === N - 1 ? CORAL : HIGH);
  });

  // 3 · share: a segmented donut, standing up, in three runs of colour.
  make((i, o) => {
    const R = 1.85;
    const th = Math.PI / 2 - ((i + 0.5) / N) * Math.PI * 2;
    o.p.set(R * Math.cos(th), R * Math.sin(th) + 0.45, 0);
    o.q.setFromEuler(e.set(0, 0, th - Math.PI / 2));
    o.s.set(((2 * Math.PI * R) / N) * 0.92, 0.9, 0.85);
    o.c.copy(i < 7 ? HIGH : i < 12 ? PERI : CORAL);
  });
  return forms;
}

function Morph({ reduced, mobile }: { reduced: boolean; mobile: boolean }) {
  const { gl, camera, size, invalidate, get } = useThree();
  const mesh = useRef<THREE.InstancedMesh>(null);
  const root = useRef<THREE.Group>(null);
  const forms = useMemo(() => buildForms(), []);
  const geometry = useMemo(() => new RoundedBoxGeometry(1, 1, 1, mobile ? 2 : 4, 0.09), [mobile]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  // Studio reflections from a generated room, so the glossy blocks look lit rather than flat.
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

  // Frame it: back the camera off until the chart's width fits the canvas.
  useEffect(() => {
    const aspect = size.width / size.height;
    const vis = 2 * 11 * Math.tan(THREE.MathUtils.degToRad(17)) * aspect;
    const f = Math.max(1, (aspect < 1 ? 8.6 : 9.0) / vis); // portrait phones frame tighter
    camera.position.set(0, 1.6 * f, 11 * f);
    camera.lookAt(0, 0.6, 0);
    invalidate();
  }, [camera, size, invalidate]);

  const state = useRef({ from: 0, to: reduced ? 1 : 0, p: 1, next: 1.2 });
  const pointer = useRef({ x: 0, y: 0, live: 0 });
  const tilt = useRef({ x: 0, y: 0 });

  // Each block's spin, 0 to 1; 1 means at rest.
  const spin = useRef(new Float32Array(N).fill(1));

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
    return () => {
      window.removeEventListener("pointermove", move);
      document.body.style.cursor = "";
    };
  }, [gl]);


  useFrame((st, dt) => {
    const m = mesh.current;
    if (!m || !root.current) return;
    const step = Math.min(dt, 0.1);
    const t = st.clock.elapsedTime;
    const s = state.current;

    if (!reduced) {
      if (s.p < 1) {
        s.p = Math.min(1, s.p + step / 1.8);
        if (s.p === 1) s.next = t + 3.2;
      } else if (t > s.next) {
        s.from = s.to;
        s.to = (s.to + 1) % forms.length;
        s.p = 0;
        s.next = Infinity;
      }
    }

    let spinning = false;
    const A = forms[s.from];
    const B = forms[s.to];
    for (let i = 0; i < N; i++) {
      // Blocks move one after another; each lifts a little on the way, like being picked up and placed.
      const k = smooth((s.p - (i / N) * 0.35) / 0.65);
      const bob = reduced ? 0 : Math.sin(t * 1.1 + i * 0.8) * 0.04;
      dummy.position.lerpVectors(A.p[i], B.p[i], k);
      dummy.position.y += Math.sin(k * Math.PI) * 0.6 + bob;
      dummy.position.z += Math.sin(k * Math.PI) * 0.5;
      dummy.quaternion.copy(q.copy(A.q[i]).slerp(B.q[i], k));
      dummy.scale.lerpVectors(A.s[i], B.s[i], k);
      const sp = spin.current[i];
      if (sp < 1) {
        // A tapped block hops and makes one full turn, easing out.
        spin.current[i] = Math.min(1, sp + step / 0.9);
        dummy.quaternion.premultiply(q.setFromAxisAngle(UP, (1 - (1 - sp) ** 3) * Math.PI * 2));
        dummy.position.y += Math.sin(sp * Math.PI) * 0.35;
        spinning = true;
      }
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
      m.setColorAt(i, c.copy(A.c[i]).lerp(B.c[i], k));
    }
    if (spinning && reduced) invalidate(); // on-demand rendering still plays a tapped spin
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere(); // keep tap hit-testing in step with the moving blocks
    if (m.instanceColor) m.instanceColor.needsUpdate = true;

    // Slow turn, and a gentle lean toward the cursor while it is near.
    const near = performance.now() - pointer.current.live < 2000;
    const a = 1 - Math.exp(-step * 2.5);
    tilt.current.x += ((near ? pointer.current.x : 0) - tilt.current.x) * a;
    tilt.current.y += ((near ? pointer.current.y : 0) - tilt.current.y) * a;
    root.current.rotation.y = (reduced ? -0.22 : Math.sin(t * 0.25) * 0.22) + tilt.current.x * 0.3;
    root.current.rotation.x = -tilt.current.y * 0.1;
  });

  return (
    <>
      <group ref={root}>
        <instancedMesh
          ref={mesh}
          args={[geometry, undefined, N]}
          frustumCulled={false}
          onClick={(e) => {
            e.stopPropagation();
            if (e.instanceId === undefined) return;
            spin.current[e.instanceId] = 0;
            invalidate();
          }}
          onPointerOver={() => (document.body.style.cursor = "pointer")}
          onPointerOut={() => (document.body.style.cursor = "")}
        >
          {mobile ? (
            <meshStandardMaterial roughness={0.3} metalness={0.05} envMapIntensity={1.1} />
          ) : (
            <meshPhysicalMaterial roughness={0.28} metalness={0.05} clearcoat={0.7} clearcoatRoughness={0.18} envMapIntensity={1.1} />
          )}
        </instancedMesh>
      </group>
      <ContactShadows
        position={[0, -1.27, 0]}
        scale={[14, 8]}
        opacity={0.34}
        blur={2.6}
        far={4.5}
        resolution={mobile ? 256 : 512}
        color="#1d2a6e"
        frames={reduced ? 1 : Infinity}
      />
    </>
  );
}

export default function ChartMorph({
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
      camera={{ position: [0, 1.6, 11], fov: 34 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance", toneMapping: THREE.NeutralToneMapping }}
      onCreated={() => requestAnimationFrame(onReady)}
    >
      <ambientLight intensity={0.25} />
      <directionalLight position={[4, 8, 6]} intensity={1.1} color="#fff6ef" />
      <Morph reduced={reduced} mobile={mobile} />
    </Canvas>
  );
}
