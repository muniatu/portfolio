"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Float, Lightformer } from "@react-three/drei";
import type { Group } from "three";
import { FontLoader, type FontData } from "three/examples/jsm/loaders/FontLoader.js";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import AsciiPass from "./AsciiPass";
// Digits plus G, I and F from three's Helvetiker Bold (licence alongside).
// Add characters by re-extracting them from
// node_modules/three/examples/fonts/helvetiker_bold.typeface.json.
import fontData from "./fonts/chrome-glyphs.typeface.json";

/**
 * Chrome characters, each floating on its own, drawn as ASCII on light
 * grey. The chrome comes from an environment of light panels baked once,
 * so reflections slide across the characters as they move and the ASCII
 * pass turns that into shifting texture.
 *
 * Load it lazily (it is R3F) and wrap it in <SceneBoundary>:
 *
 *   const ChromeAsciiScene = dynamic(() => import("@/components/talk/ChromeAsciiScene"), { ssr: false });
 *   <ChromeAsciiScene text="01" />
 */

type Props = {
  /** Characters to draw. Only those in the font file are available. */
  text: string;
  /** Largest share of the slide's width the text may take. */
  width?: number;
  /** Largest share of the slide's height the text may take. */
  height?: number;
  /** Vertical nudge as a share of the slide's height; positive is up. */
  offsetY?: number;
  /** ASCII colour (0–1 RGB). Lighter reads as a backdrop for text on top. */
  ink?: [number, number, number];
};

const GAP = 0.2;

function useGlyphs(text: string) {
  return useMemo(() => {
    const font = new FontLoader().parse(fontData as unknown as FontData);
    const chars = [...text];
    const geometries = chars.map((ch) => {
      const g = new TextGeometry(ch, {
        font,
        size: 1,
        // Shallow extrusion, deep rounded bevel: a puffy cross-section
        // gives the chrome curved surfaces to slide across.
        depth: 0.16,
        curveSegments: 24,
        bevelEnabled: true,
        bevelThickness: 0.2,
        bevelSize: 0.075,
        bevelSegments: 16,
      });
      g.center();
      g.computeBoundingBox();
      return g;
    });
    const size = (i: number, axis: "x" | "y") => {
      const b = geometries[i].boundingBox!;
      return Number.isFinite(b.max[axis]) ? b.max[axis] - b.min[axis] : 0;
    };
    const widths = chars.map((_, i) => size(i, "x"));
    const total = widths.reduce((a, b) => a + b, 0) + GAP * (chars.length - 1);
    let x = -total / 2;
    const positions = widths.map((w) => {
      const center = x + w / 2;
      x += w + GAP;
      return center;
    });
    const tallest = Math.max(1e-3, ...chars.map((_, i) => size(i, "y")));
    return { chars, geometries, positions, total, tallest };
  }, [text]);
}

function Glyphs({ text, width, height, offsetY }: Required<Omit<Props, "ink">>) {
  const { chars, geometries, positions, total, tallest } = useGlyphs(text);
  const group = useRef<Group>(null);
  const viewport = useThree((s) => s.viewport);

  const scale = Math.min((viewport.width * width) / total, (viewport.height * height) / tallest);

  useFrame(({ pointer, clock }) => {
    const g = group.current;
    if (!g) return;
    const t = clock.elapsedTime;
    const targetY = Math.sin(t * 0.25) * 0.3 + pointer.x * 0.35;
    const targetX = Math.sin(t * 0.18) * 0.12 - pointer.y * 0.2;
    g.rotation.y += (targetY - g.rotation.y) * 0.05;
    g.rotation.x += (targetX - g.rotation.x) * 0.05;
  });

  return (
    <group ref={group} scale={scale} position={[0, viewport.height * offsetY, 0]}>
      {geometries.map((geometry, i) => (
        <Float
          key={`${chars[i]}-${i}`}
          speed={1.1 + i * 0.25}
          rotationIntensity={0.55}
          floatIntensity={0.7}
          floatingRange={[-0.07, 0.07]}
        >
          <mesh geometry={geometry} position={[positions[i], 0, 0]}>
            <meshStandardMaterial color="#ffffff" metalness={1} roughness={0.1} />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

/** Light panels for the chrome to reflect. Baked once, nothing fetched. */
function Studio() {
  return (
    <Environment resolution={256} frames={1}>
      <group rotation={[-Math.PI / 3, 0, 1]}>
        <Lightformer form="circle" intensity={4} rotation-x={Math.PI / 2} position={[0, 5, -9]} scale={2} />
        <Lightformer form="circle" intensity={2} rotation-y={Math.PI / 2} position={[-5, 1, -1]} scale={2} />
        <Lightformer form="circle" intensity={2} rotation-y={Math.PI / 2} position={[-5, -1, -1]} scale={2} />
        <Lightformer form="circle" intensity={2} rotation-y={-Math.PI / 2} position={[10, 1, 0]} scale={8} />
      </group>
      <Lightformer form="rect" intensity={2.5} position={[0, -0.5, -10]} scale={[40, 1.4, 1]} />
      <Lightformer form="rect" intensity={1.2} position={[0, 6, 4]} rotation-x={Math.PI / 2} scale={[20, 6, 1]} />
      {/* Strips behind the camera: the front faces reflect these, so
          bright bands sweep across the characters as they tilt. */}
      <Lightformer form="rect" intensity={3} position={[0, 2.2, 10]} rotation-y={Math.PI} scale={[30, 0.9, 1]} />
      <Lightformer form="rect" intensity={1.6} position={[0, -1.2, 10]} rotation-y={Math.PI} scale={[30, 0.5, 1]} />
      <Lightformer form="rect" intensity={0.8} position={[0, -3.5, 10]} rotation-y={Math.PI} scale={[30, 1.6, 1]} />
    </Environment>
  );
}

export default function ChromeAsciiScene({
  text,
  width = 0.66,
  height = 0.46,
  offsetY = 0,
  ink,
}: Props) {
  return (
    <Canvas
      camera={{ position: [0, 0, 7], fov: 32 }}
      dpr={[1, 1.5]}
      gl={{ antialias: false, alpha: false, powerPreference: "high-performance" }}
      // Listen on the page: the slide's text sits on top of the canvas.
      eventSource={typeof document !== "undefined" ? document.body : undefined}
      eventPrefix="client"
    >
      <Studio />
      <Glyphs text={text} width={width} height={height} offsetY={offsetY} />
      <AsciiPass ink={ink} />
    </Canvas>
  );
}
