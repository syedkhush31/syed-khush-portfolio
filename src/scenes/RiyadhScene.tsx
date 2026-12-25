"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/*
 * Hero scene: Riyadh as an architectural model whose city blocks are data bars. Three landmarks (Kingdom Centre,
 * Al Faisaliah and the PIF Tower, all stylised and built in code) stand in a field of buildings that rises out of
 * the ground on load. Buildings lift and turn blue under the cursor; a click or tap sends a ring through the city.
 * Distance fades to transparent rather than to a fog colour, so the city dissolves into the page itself.
 * Building heights are decorative, not data.
 */

const HIGH = new THREE.Color("#3b4ee8");
const CORAL = new THREE.Color("#ff7f57");
const PALETTE = ["#e9ecf8", "#dbe1f8", "#f3f3f8", "#c3cdf7", "#e2e6f6", "#cfd8fa", "#f5dccf"].map((h) => new THREE.Color(h));
const PERI = new THREE.Color("#8f9ffa");

const PITCH = 0.95; // one city block
const AVENUE = 0.6; // extra gap every fifth block
const at = (i: number) => i * PITCH + Math.floor(i / 5) * AVENUE;
const avenue = (k: number) => at(5 * k) - (PITCH + AVENUE) / 2;

const KINGDOM: [number, number] = [0.9, -1.6];
const FAISALIAH: [number, number] = [-3.1, 0.2];
const PIF: [number, number] = [4.1, -4.2];

type Block = { x: number; z: number; w: number; d: number; h: number; c: THREE.Color; delay: number };

/** The city plan, from a seeded random source so it is the same on every visit. */
function buildCity(cols: number): Block[] {
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const out: Block[] = [];
  // Nearest row first, so the GPU can skip whatever the front buildings hide.
  for (let j = 8; j >= -17; j--) {
    for (let i = -cols; i <= cols; i++) {
      const x = at(i);
      const z = at(j);
      if ([KINGDOM, FAISALIAH, PIF].some(([a, b]) => Math.hypot(x - a, z - b) < 1.35)) continue;
      if (rnd() < 0.06) continue; // a few open plots
      // Tallest along the central business spine, low at the front so nothing blocks the view.
      const core = Math.exp(-((x - 0.8) ** 2) / 60 - (z + 4) ** 2 / 70);
      const front = THREE.MathUtils.clamp((5 - z) / 6, 0.22, 1);
      const blocking = [KINGDOM, FAISALIAH, PIF].some(([a, b]) => z > b && Math.abs(x - a) < 1.3);
      const h = Math.min(blocking ? 1.1 : 9, 0.25 + (0.35 + rnd() ** 1.9 * 4) * core * front);
      const w = 0.5 + rnd() * 0.26;
      const d = 0.5 + rnd() * 0.26;
      const r = rnd();
      const c = r < 0.01 ? CORAL : r < 0.11 ? PERI : r < 0.13 ? HIGH : PALETTE[Math.floor(rnd() * PALETTE.length)];
      const delay = Math.hypot(x, z) * 0.045;
      if (h > 1.3) {
        // Taller buildings get a podium and a set-back tower.
        out.push({ x, z, w: 0.78, d: 0.78, h: h * 0.3, c, delay }, { x, z, w: w * 0.8, d: d * 0.8, h, c, delay });
      } else out.push({ x, z, w, d, h, c, delay });
    }
  }
  return out;
}

// Canvas height in pixels, for fading the bottom edge in the shader (a CSS mask costs a re-composite every frame).
const canvasHeight = { value: 1 };

/** Adds floors, mullions, a darker base and the fade into the page to a material. */
function facade<M extends THREE.Material>(m: M, windows = true, tower = false) {
  m.transparent = true;
  // three keys shader programs on the callback's source text, which is the same for every variant here
  m.customProgramCacheKey = () => `facade-${windows}-${tower}`;
  m.onBeforeCompile = (s) => {
    s.uniforms.uHeight = canvasHeight;
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vW; varying vec3 vO;")
      .replace(
        "#include <project_vertex>",
        `#include <project_vertex>
        vec4 wp = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          wp = instanceMatrix * wp;
        #endif
        vW = (modelMatrix * wp).xyz; vO = normal;`,
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec3 vW; varying vec3 vO; uniform float uHeight;
        float pane(float v) { // 1 inside a pane, 0 on a frame; settles to a flat tone once too fine to draw
          float w = fwidth(v);
          float p = smoothstep(0.16 - w, 0.16 + w, 0.5 - abs(fract(v) - 0.5));
          return mix(p, 0.68, clamp(w * 2.0 - 0.4, 0.0, 1.0));
        }`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        ${
          windows
            ? `if (abs(vO.y) < 0.6) {
          float u = abs(vO.x) > abs(vO.z) ? vW.z : vW.x;
          float g = pane(vW.y * 6.0) * pane(u * 6.0);
          diffuseColor.rgb *= mix(vec3(1.0), vec3(${tower ? "0.72, 0.78, 0.92" : "0.62, 0.69, 0.90"}), g);
          ${tower ? "diffuseColor.rgb = mix(diffuseColor.rgb * 0.62, mix(diffuseColor.rgb, vec3(0.62, 0.74, 1.0), 0.55), smoothstep(0.0, 7.0, vW.y));" : ""}
          diffuseColor.rgb *= mix(0.55, 1.0, smoothstep(0.0, 1.1, vW.y));
        }`
            : ""
        }
        diffuseColor.a *= 1.0 - smoothstep(15.0, 27.0, distance(vW.xz, vec2(0.0, 9.0)));
        diffuseColor.a *= smoothstep(0.0, 0.2, gl_FragCoord.y / uHeight);`,
      );
  };
  return m;
}

/** Kingdom Centre: a slim slab with the arched opening under its sky bridge. */
function kingdomGeometry() {
  const s = new THREE.Shape();
  s.moveTo(-0.7, 0);
  s.quadraticCurveTo(-1.12, 3.4, -0.8, 7);
  s.lineTo(0.8, 7);
  s.quadraticCurveTo(1.12, 3.4, 0.7, 0);
  s.closePath();
  const o = new THREE.Path();
  o.moveTo(-0.62, 6.78);
  o.bezierCurveTo(-0.56, 5.7, -0.36, 4.75, 0, 4.7);
  o.bezierCurveTo(0.36, 4.75, 0.56, 5.7, 0.62, 6.78);
  o.closePath();
  s.holes.push(o);
  return new THREE.ExtrudeGeometry(s, { depth: 0.6, bevelSize: 0.08, bevelThickness: 0.12, bevelSegments: 3, curveSegments: 24 }).translate(0, 0, -0.3);
}

/** PIF Tower: a tapering crystal of diamond facets with a slanted crown. */
function pifGeometry() {
  const g = new THREE.CylinderGeometry(0.42, 0.78, 8, 6, 8);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const ring = Math.round(p.getY(i) + 4);
    if (ring % 2) {
      const a = Math.PI / 6;
      const x = p.getX(i);
      const z = p.getZ(i);
      p.setX(i, x * Math.cos(a) - z * Math.sin(a));
      p.setZ(i, x * Math.sin(a) + z * Math.cos(a));
    }
    if (ring === 8) p.setY(i, p.getY(i) + p.getX(i) * 0.8);
  }
  const flat = g.toNonIndexed().translate(0, 4, 0);
  flat.computeVertexNormals();
  g.dispose();
  return flat;
}

// Scratch objects reused every frame (one scene on the page, so module scope is fine).
const mat4 = new THREE.Matrix4();
const col = new THREE.Color();
const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const hit = new THREE.Vector3();
const easeOut = (x: number) => 1 - (1 - THREE.MathUtils.clamp(x, 0, 1)) ** 4;

function City({ reduced, mobile }: { reduced: boolean; mobile: boolean }) {
  const { gl, camera, size, invalidate, get } = useThree();
  const blocks = useMemo(() => buildCity(mobile ? 10 : 17), [mobile]);
  const mesh = useRef<THREE.InstancedMesh>(null);
  const cars = useRef<THREE.InstancedMesh>(null);
  const landmarks = useRef<THREE.Group>(null);

  const parts = useMemo(
    () => {
      // Phones get the cheaper matte material: no reflections to generate, and the difference is invisible at that size.
      const surface = (o: THREE.MeshStandardMaterialParameters) =>
        mobile ? new THREE.MeshLambertMaterial({ color: o.color }) : new THREE.MeshStandardMaterial(o);
      return {
        box: new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0),
        kingdom: kingdomGeometry(),
        pif: pifGeometry(),
        city: facade(surface({ color: "#ffffff", roughness: 0.55, metalness: 0.05, envMapIntensity: 0.45 })),
        glass: facade(surface({ color: "#4a60f0", roughness: 0.2, metalness: 0.35, envMapIntensity: 0.9 }), true, true),
        crystal: facade(surface({ color: "#7d90f5", roughness: 0.18, metalness: 0.35, envMapIntensity: 0.9 }), true, true),
        stone: facade(surface({ color: "#c9d1f3", roughness: 0.4, metalness: 0.15, envMapIntensity: 0.7 })),
        floor: facade(surface({ color: "#dfe4f7", roughness: 0.95, envMapIntensity: 0.35 }), false),
        cars: facade(new THREE.MeshBasicMaterial({ toneMapped: false }), false),
        globe: surface({ color: "#ff8a5c", roughness: 0.12, metalness: 0.45 }),
      };
    },
    [mobile],
  );
  useEffect(() => () => Object.values(parts).forEach((p) => p.dispose()), [parts]);

  // Soft reflections for the glass towers, generated on the spot (no downloads).
  useEffect(() => {
    if (mobile) return;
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
  }, [gl, get, invalidate, mobile]);

  const pointer = useRef({ x: 0, y: 0, live: -1e9 });
  const view = useRef({ x: 0, y: 0 });
  const rings = useRef<{ x: number; z: number; t: number }[]>([]);
  const lift = useRef(new Float32Array(blocks.length));
  const clock = useRef(0);
  const settle = useRef(0);

  useEffect(() => {
    const el = gl.domElement;
    const place = (cx: number, cy: number) => {
      const r = el.getBoundingClientRect();
      return { x: ((cx - r.left) / r.width) * 2 - 1, y: 1 - ((cy - r.top) / r.height) * 2 };
    };
    const move = (e: PointerEvent) => {
      if (e.target === el) pointer.current = { ...place(e.clientX, e.clientY), live: performance.now() };
    };
    // "click" fires for a tap but never for a scroll.
    const click = (e: MouseEvent) => {
      if (reduced) return;
      const p = place(e.clientX, e.clientY);
      ray.setFromCamera(ndc.set(p.x, p.y), get().camera);
      if (ray.ray.intersectPlane(ground, hit)) rings.current = [...rings.current.slice(-2), { x: hit.x, z: hit.z, t: clock.current }];
    };
    window.addEventListener("pointermove", move, { passive: true });
    el.addEventListener("click", click);
    return () => {
      window.removeEventListener("pointermove", move);
      el.removeEventListener("click", click);
    };
  }, [gl, get, reduced]);

  useFrame((st, dt) => {
    const m = mesh.current;
    if (!m) return;
    const step = Math.min(dt, 0.05);
    clock.current += step;
    const t = clock.current;
    canvasHeight.value = st.gl.domElement.height;

    // Camera: a slow drift plus a gentle lean toward the cursor; narrow screens stand further back.
    const aspect = size.width / size.height;
    const far = Math.max(1, 1.02 / aspect);
    const near = !reduced && performance.now() - pointer.current.live < 1500;
    const k = 1 - Math.exp(-step * 2);
    view.current.x += ((near ? pointer.current.x : 0) - view.current.x) * k;
    view.current.y += ((near ? pointer.current.y : 0) - view.current.y) * k;
    const a = (reduced ? 0 : Math.sin(t * 0.12) * 0.07) + view.current.x * 0.09;
    camera.position.set(Math.sin(a) * 18 * far, (6.4 - view.current.y * 0.5) * far, Math.cos(a) * 18 * far);
    camera.lookAt(0.4, 2.95, 0);

    let hx = 1e6;
    let hz = 1e6;
    if (near) {
      camera.updateMatrixWorld();
      ray.setFromCamera(ndc.set(pointer.current.x, pointer.current.y), camera);
      if (ray.ray.intersectPlane(ground, hit)) {
        hx = hit.x;
        hz = hit.z;
      }
    }
    rings.current = rings.current.filter((r) => t - r.t < 3);

    // Buildings and shadows are only recalculated while something is actually moving.
    const moving = reduced || t < 4.5 || near || rings.current.length > 0 || t < settle.current;
    if (near || rings.current.length) settle.current = t + 1.5;
    st.gl.shadowMap.needsUpdate = moving;
    const follow = 1 - Math.exp(-step * 6);
    for (let i = 0; moving && i < blocks.length; i++) {
      const b = blocks[i];
      let want = Math.exp(-((b.x - hx) ** 2 + (b.z - hz) ** 2) / 2.6);
      for (const r of rings.current) {
        const age = t - r.t;
        const off = Math.hypot(b.x - r.x, b.z - r.z) - age * 6;
        want = Math.max(want, Math.exp(-off * off * 1.1) * (1 - age / 3));
      }
      const l = (lift.current[i] += (want - lift.current[i]) * follow);
      const grow = reduced ? 1 : easeOut((t - 0.2 - b.delay) / 1.5);
      mat4.makeScale(b.w, Math.max(0.001, b.h * grow + l * 0.9), b.d).setPosition(b.x, 0, b.z);
      m.setMatrixAt(i, mat4);
      m.setColorAt(i, col.copy(b.c).lerp(HIGH, Math.min(1, l * 1.1)));
    }
    if (moving) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }

    landmarks.current?.children.forEach((g, i) => g.scale.setY(reduced ? 1 : Math.max(0.001, easeOut((t - 0.5 - i * 0.18) / 1.9))));

    // Traffic: small lights running along the avenues.
    const c = cars.current;
    if (c) {
      for (let i = 0; i < c.count; i++) {
        const lane = (i % 6) - 2;
        const across = i % 2 === 0;
        const dir = i % 4 < 2 ? 1 : -1;
        const s = ((((i * 7.31 + (reduced ? 0 : t) * dir * (0.9 + (i % 5) * 0.16)) % 26) + 26) % 26) - 13;
        const side = avenue(across ? Math.min(lane, 1) : lane) + dir * 0.16;
        mat4.makeScale(across ? 0.3 : 0.09, 0.07, across ? 0.09 : 0.3).setPosition(across ? s : side, 0.03, across ? side : s - 3);
        c.setMatrixAt(i, mat4);
        c.setColorAt(i, i % 3 ? HIGH : CORAL);
      }
      c.instanceMatrix.needsUpdate = true;
      if (c.instanceColor) c.instanceColor.needsUpdate = true;
    }
  });

  return (
    <>
      <mesh rotation-x={-Math.PI / 2} receiveShadow material={parts.floor} renderOrder={-1}>
        <planeGeometry args={[90, 70]} />
      </mesh>
      <instancedMesh ref={mesh} args={[parts.box, parts.city, blocks.length]} castShadow receiveShadow frustumCulled={false} />
      <instancedMesh ref={cars} args={[parts.box, parts.cars, mobile ? 24 : 48]} frustumCulled={false} />
      <group ref={landmarks} scale={0.86}>
        <mesh geometry={parts.kingdom} material={parts.glass} position={[KINGDOM[0] / 0.86, 0, KINGDOM[1] / 0.86]} rotation-y={-0.2} castShadow receiveShadow />
        <group position={[FAISALIAH[0] / 0.86, 0, FAISALIAH[1] / 0.86]} rotation-y={0.35}>
          <mesh material={parts.stone} position-y={1.9} castShadow receiveShadow>
            <cylinderGeometry args={[0.42, 0.86, 3.8, 4, 1]} />
          </mesh>
          <mesh material={parts.globe} position-y={4.12} castShadow>
            <sphereGeometry args={[0.33, 32, 20]} />
          </mesh>
          {/* Four ribs closing over the globe into the spire */}
          {[0, 1, 2, 3].map((i) => (
            <group key={i} rotation-y={(i * Math.PI) / 2}>
              <mesh material={parts.stone} position={[0, 4.55, 0.21]} rotation-x={-0.27} castShadow>
                <boxGeometry args={[0.06, 1.6, 0.06]} />
              </mesh>
            </group>
          ))}
          <mesh material={parts.stone} position-y={5.75} castShadow>
            <cylinderGeometry args={[0.012, 0.045, 1, 8]} />
          </mesh>
        </group>
        <mesh geometry={parts.pif} material={parts.crystal} position={[PIF[0] / 0.86, 0, PIF[1] / 0.86]} rotation-y={0.3} castShadow receiveShadow />
      </group>
    </>
  );
}

export default function RiyadhScene({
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
      shadows="percentage"
      dpr={[1, mobile ? 1.5 : 1.75]}
      style={{ touchAction: "pan-y" }}
      frameloop={reduced ? "demand" : active ? "always" : "never"}
      camera={{ position: [0, 6.4, 18], fov: 30 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance", toneMapping: THREE.NeutralToneMapping }}
      onCreated={({ gl }) => {
        gl.shadowMap.autoUpdate = false; // the scene asks for a refresh when buildings move
        requestAnimationFrame(onReady);
      }}
    >
      <hemisphereLight args={["#e8edff", mobile ? "#dfe4ff" : "#ffdccb", mobile ? 3.1 : 0.4]} />
      {/* Low, warm sun from the right, matching the peach wash on the page */}
      <directionalLight
        position={[11, 11, 7]}
        intensity={3.1}
        color="#ffe9dc"
        castShadow
        shadow-mapSize={mobile ? [1024, 1024] : [1536, 1536]}
        shadow-camera-left={-17}
        shadow-camera-right={17}
        shadow-camera-top={14}
        shadow-camera-bottom={-12}
        shadow-camera-far={45}
        shadow-bias={-0.0006}
        shadow-normalBias={0.03}
      />
      <City reduced={reduced} mobile={mobile} />
    </Canvas>
  );
}
