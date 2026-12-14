"use client";

import { useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  CanvasTexture,
  HalfFloatType,
  LinearFilter,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderTarget,
} from "three";

/**
 * Renders the R3F scene it is placed in as ASCII art.
 *
 * The scene is drawn into a small offscreen texture (two texels per text
 * cell), then a full-screen shader reads each cell's brightness and
 * coverage, adds an ordered (Bayer) dither so gradients break into
 * texture instead of bands, and draws the matching character from a glyph
 * atlas. Dark parts of the scene get dense characters, highlights get
 * sparse ones, empty space stays background.
 *
 * Drop it inside a <Canvas>. It takes over rendering (useFrame priority 1).
 */

type RGB = [number, number, number];

type Props = {
  /** Cell height in CSS pixels. Defaults to roughly 1/85 of the canvas height. */
  cell?: number;
  /** Characters from lightest to densest. The first should be a space. */
  characters?: string;
  /** Display colours, 0–1 sRGB. */
  background?: RGB;
  ink?: RGB;
  /** Minimum density inside a shape, so highlights never punch holes. */
  floor?: number;
  /** Brightness multiplier applied before tone mapping. */
  exposure?: number;
};

const CELL_ASPECT = 0.6; // monospace width / height

const vertexShader = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const fragmentShader = /* glsl */ `
uniform sampler2D tScene;
uniform sampler2D tGlyphs;
uniform vec2 uResolution;
uniform vec2 uCell;
uniform float uCount;
uniform vec3 uBg;
uniform vec3 uInk;
uniform float uFloor;
uniform float uExposure;

float bayer2(vec2 a) {
  a = floor(a);
  return fract(dot(a, vec2(0.5, a.y * 0.75)));
}
float bayer4(vec2 a) {
  return bayer2(0.5 * a) * 0.25 + bayer2(a);
}

vec3 aces(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

void main() {
  vec2 px = gl_FragCoord.xy;
  vec2 cell = floor(px / uCell);
  vec2 uv = (cell + 0.5) * uCell / uResolution;

  vec4 s = texture2D(tScene, uv);
  float cover = clamp(s.a, 0.0, 1.0);
  // Edge texels are averaged with empty space: undo that to get the colour.
  vec3 color = s.rgb / max(s.a, 1e-3);
  vec3 mapped = pow(aces(color * uExposure), vec3(1.0 / 2.2));
  float lum = dot(mapped, vec3(0.2126, 0.7152, 0.0722));

  float density = mix(uFloor, 1.0, 1.0 - lum) * smoothstep(0.04, 0.55, cover);
  density += (bayer4(cell) - 0.5) / uCount;
  float idx = clamp(floor(density * (uCount - 1.0) + 0.5), 0.0, uCount - 1.0);
  if (cover < 0.02) idx = 0.0;

  vec2 inCell = fract(px / uCell);
  float glyph = texture2D(tGlyphs, vec2((idx + inCell.x) / uCount, inCell.y)).r;
  gl_FragColor = vec4(mix(uBg, uInk, glyph), 1.0);
}
`;

function makeGlyphAtlas(characters: string) {
  const gh = 96;
  const gw = Math.round(gh * CELL_ASPECT);
  const canvas = document.createElement("canvas");
  canvas.width = gw * characters.length;
  canvas.height = gh;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#fff";
  ctx.font = `700 ${Math.round(gh * 0.8)}px Menlo, Consolas, "DejaVu Sans Mono", monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  [...characters].forEach((ch, i) => {
    ctx.fillText(ch, i * gw + gw / 2, gh / 2 + gh * 0.04);
  });
  const texture = new CanvasTexture(canvas);
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  texture.generateMipmaps = false;
  return texture;
}

export default function AsciiPass({
  cell,
  characters = " .,:-=+*#%@",
  background = [0.914, 0.914, 0.914],
  ink = [0.05, 0.05, 0.05],
  floor = 0.16,
  exposure = 1,
}: Props) {
  const gl = useThree((s) => s.gl);
  const size = useThree((s) => s.size);
  const dpr = useThree((s) => s.viewport.dpr);

  const target = useMemo(
    () =>
      new WebGLRenderTarget(1, 1, {
        type: HalfFloatType,
        minFilter: LinearFilter,
        magFilter: LinearFilter,
        depthBuffer: true,
      }),
    [],
  );

  const post = useMemo(() => {
    const material = new ShaderMaterial({
      vertexShader,
      fragmentShader,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        tScene: { value: target.texture },
        tGlyphs: { value: null },
        uResolution: { value: new Vector2(1, 1) },
        uCell: { value: new Vector2(10, 16) },
        uCount: { value: 1 },
        uBg: { value: new Vector3() },
        uInk: { value: new Vector3() },
        uFloor: { value: 0 },
        uExposure: { value: 1 },
      },
    });
    const scene = new Scene();
    scene.add(new Mesh(new PlaneGeometry(2, 2), material));
    return { scene, camera: new OrthographicCamera(-1, 1, 1, -1, 0, 1), material };
  }, [target]);

  // Glyphs.
  useEffect(() => {
    const atlas = makeGlyphAtlas(characters);
    post.material.uniforms.tGlyphs.value = atlas;
    post.material.uniforms.uCount.value = [...characters].length;
    return () => atlas.dispose();
  }, [characters, post]);

  // Colours and tone.
  useEffect(() => {
    const u = post.material.uniforms;
    u.uBg.value.set(...background);
    u.uInk.value.set(...ink);
    u.uFloor.value = floor;
    u.uExposure.value = exposure;
  }, [background, ink, floor, exposure, post]);

  // Grid and offscreen size follow the canvas.
  useEffect(() => {
    const cellH = Math.max(6, (cell ?? Math.round(size.height / 85)) * dpr);
    const cellW = cellH * CELL_ASPECT;
    const w = size.width * dpr;
    const h = size.height * dpr;
    target.setSize(Math.ceil(w / cellW) * 2, Math.ceil(h / cellH) * 2);
    post.material.uniforms.uResolution.value.set(w, h);
    post.material.uniforms.uCell.value.set(cellW, cellH);
  }, [cell, size.width, size.height, dpr, target, post]);

  useEffect(
    () => () => {
      target.dispose();
      post.material.dispose();
      post.scene.traverse((o) => (o as Mesh).geometry?.dispose());
    },
    [target, post],
  );

  useFrame(({ scene, camera }) => {
    gl.setRenderTarget(target);
    gl.setClearColor(0x000000, 0);
    gl.clear(true, true, true);
    gl.render(scene, camera);
    gl.setRenderTarget(null);
    gl.render(post.scene, post.camera);
  }, 1);

  return null;
}
