"use client";

import { useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ShaderMaterial } from "three";
import AsciiPass from "./AsciiPass";

/**
 * A smoke explosion drawn as ASCII. A full-screen shader grows a cloud of
 * domain-warped noise out from the centre when the slide opens, leaves a
 * clearer hole in the middle for the title, then keeps billowing and
 * drifting up. The ASCII pass turns the density into characters.
 *
 * Load it lazily (it is R3F) and wrap it in <SceneBoundary>.
 */

const vertexShader = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const fragmentShader = /* glsl */ `
uniform float uTime;
uniform float uAspect;
varying vec2 vUv;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(17.1, 9.2);
    a *= 0.5;
  }
  return v;
}

void main() {
  float t = uTime;
  vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
  // Smoke rises.
  vec2 drift = vec2(0.0, t * 0.05);
  float r = length(p);

  // The blast: fast at first, then settling.
  float grow = 1.0 - exp(-t * 1.4);
  float radius = mix(0.04, 0.78, grow);

  // Billows: noise warped by noise, pushed outwards over time.
  vec2 q = (p - drift) * 2.4;
  vec2 warp = vec2(fbm(q + vec2(0.0, t * 0.12)), fbm(q + vec2(5.2, -t * 0.1)));
  vec2 dir = p / max(r, 1e-3);
  float n = fbm(q * 1.5 + warp * 1.9 - dir * t * 0.3);

  float edge = radius + (n - 0.5) * 0.45;
  float cloud = smoothstep(edge, edge - 0.3, r);
  // A clearer centre opens up as the blast expands, for the title.
  float hole = mix(1.0, smoothstep(radius * 0.22, radius * 0.62, r), grow);
  // Contrast: thin haze between dense puffs.
  float puffs = mix(0.3, 1.0, smoothstep(0.3, 0.68, n));
  float density = cloud * hole * puffs;
  // The first flash is dense; it thins as it spreads.
  density *= mix(1.6, 1.25, grow);
  density = clamp(density, 0.0, 1.0);

  // The ASCII pass tone-maps and gamma-corrects; pre-darken so density
  // maps roughly straight onto character weight.
  gl_FragColor = vec4(vec3(pow(1.0 - density, 2.2)), smoothstep(0.03, 0.22, density));
}
`;

function Smoke() {
  const size = useThree((s) => s.size);
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader,
        fragmentShader,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        uniforms: { uTime: { value: 0 }, uAspect: { value: 1 } },
      }),
    [],
  );

  useFrame(({ clock }) => {
    material.uniforms.uTime.value = clock.elapsedTime;
    material.uniforms.uAspect.value = size.width / Math.max(1, size.height);
  });

  return (
    <mesh frustumCulled={false} material={material}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  );
}

export default function SmokeAsciiScene() {
  return (
    <Canvas dpr={[1, 1.5]} gl={{ antialias: false, alpha: false }}>
      <Smoke />
      <AsciiPass floor={0} />
    </Canvas>
  );
}
