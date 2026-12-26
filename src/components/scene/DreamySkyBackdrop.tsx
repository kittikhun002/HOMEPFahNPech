import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';
import type { LightingMood } from '../../types/gallery';

interface DreamySkyBackdropProps {
  mood: LightingMood;
}

const SKY_PALETTES: Record<
  LightingMood,
  {
    top: string;
    mid: string;
    horizon: string;
    bottom: string;
    cloudMain: string;
    cloudSoft: string;
    glowColor: string;
    sunDir: [number, number, number];
  }
> = {
  morning: {
    top: '#7cc2f7',
    mid: '#b8e0ff',
    horizon: '#fff1ea',
    bottom: '#fde6dd',
    cloudMain: '#ffffff',
    cloudSoft: '#fff6f0',
    glowColor: '#fff8d4',
    sunDir: [-0.62, 0.36, -0.68],
  },
  sunset: {
    top: '#716fb0',
    mid: '#e89bb4',
    horizon: '#ffcfa3',
    bottom: '#f9d4bf',
    cloudMain: '#ffe0d4',
    cloudSoft: '#ffc3cc',
    glowColor: '#ffe0a3',
    sunDir: [-0.68, 0.24, -0.66],
  },
  night: {
    top: '#14132e',
    mid: '#282352',
    horizon: '#4a386b',
    bottom: '#2a223f',
    cloudMain: '#584e82',
    cloudSoft: '#6a5d96',
    glowColor: '#ffecc2',
    sunDir: [-0.55, 0.42, -0.72],
  },
};

interface SkyCloudDef {
  basePos: [number, number, number];
  scale: number;
  speed: number;
  phase: number;
  tint: 'main' | 'soft';
}

// Positioned well outside the room walls (room spans X in [-5.5, 5.5], Z in [-4.5, 4.5], Y in [-0.5, 4.7])
const SKY_CLOUDS: SkyCloudDef[] = [
  // Behind & above the gallery room (visible in overview!)
  { basePos: [-9.5, 6.4, -12.5], scale: 1.55, speed: 0.12, phase: 0.2, tint: 'main' },
  { basePos: [0.8, 7.6, -15.5], scale: 1.85, speed: 0.09, phase: 1.4, tint: 'soft' },
  { basePos: [10.2, 6.2, -12.0], scale: 1.45, speed: 0.11, phase: 2.6, tint: 'main' },
  // Flanking left & right of diorama (and outside the arched window!)
  { basePos: [-11.8, 2.9, -2.0], scale: 1.25, speed: 0.14, phase: 0.9, tint: 'main' },
  { basePos: [-13.5, 4.4, 3.2], scale: 1.35, speed: 0.1, phase: 3.1, tint: 'soft' },
  { basePos: [12.4, 3.8, -3.5], scale: 1.4, speed: 0.11, phase: 4.0, tint: 'main' },
  { basePos: [11.6, 5.1, 3.8], scale: 1.2, speed: 0.13, phase: 1.9, tint: 'soft' },
  // Dreamy clouds floating softly underneath the floating diorama plinth
  { basePos: [-7.2, -2.5, -6.5], scale: 1.5, speed: 0.08, phase: 2.1, tint: 'soft' },
  { basePos: [6.8, -2.9, -7.2], scale: 1.6, speed: 0.09, phase: 5.0, tint: 'main' },
  { basePos: [-0.6, -3.4, -10.0], scale: 1.75, speed: 0.07, phase: 3.7, tint: 'soft' },
];

const SKY_VERTEX_SHADER = `
  varying vec3 vWorldDirection;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldDirection = normalize(position);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const SKY_FRAGMENT_SHADER = `
  uniform vec3 uTopColor;
  uniform vec3 uMidColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uBottomColor;
  uniform vec3 uGlowColor;
  uniform vec3 uSunDir;
  varying vec3 vWorldDirection;

  void main() {
    vec3 dir = normalize(vWorldDirection);
    float y = dir.y;

    vec3 col;
    if (y >= 0.0) {
      float t1 = smoothstep(0.0, 0.28, y);
      float t2 = smoothstep(0.22, 0.85, y);
      col = mix(uHorizonColor, uMidColor, t1);
      col = mix(col, uTopColor, t2);
    } else {
      float tb = smoothstep(0.0, -0.45, y);
      col = mix(uHorizonColor, uBottomColor, tb);
    }

    // Soft atmospheric sun / moon halo glow in the sky
    float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
    float halo = pow(sunDot, 12.0) * 0.42 + pow(sunDot, 64.0) * 0.45;
    col += uGlowColor * halo;

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function DreamySkyBackdrop({ mood }: DreamySkyBackdropProps) {
  const palette = SKY_PALETTES[mood];
  const cloudsRef = useRef<THREE.Group>(null);

  const skyMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uTopColor: { value: new THREE.Color(SKY_PALETTES.morning.top) },
        uMidColor: { value: new THREE.Color(SKY_PALETTES.morning.mid) },
        uHorizonColor: { value: new THREE.Color(SKY_PALETTES.morning.horizon) },
        uBottomColor: { value: new THREE.Color(SKY_PALETTES.morning.bottom) },
        uGlowColor: { value: new THREE.Color(SKY_PALETTES.morning.glowColor) },
        uSunDir: { value: new THREE.Vector3(...SKY_PALETTES.morning.sunDir).normalize() },
      },
      vertexShader: SKY_VERTEX_SHADER,
      fragmentShader: SKY_FRAGMENT_SHADER,
    });
  }, []);

  useEffect(() => {
    return () => {
      skyMaterial.dispose();
    };
  }, [skyMaterial]);

  const targetTop = useMemo(() => new THREE.Color(), []);
  const targetMid = useMemo(() => new THREE.Color(), []);
  const targetHorizon = useMemo(() => new THREE.Color(), []);
  const targetBottom = useMemo(() => new THREE.Color(), []);
  const targetGlow = useMemo(() => new THREE.Color(), []);
  const targetSunDir = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const lerpFactor = 1 - Math.exp(-3.5 * dt);

    // Smoothly transition sky gradient colors when switching Morning / Sunset / Night!
    targetTop.set(palette.top);
    targetMid.set(palette.mid);
    targetHorizon.set(palette.horizon);
    targetBottom.set(palette.bottom);
    targetGlow.set(palette.glowColor);
    targetSunDir.set(...palette.sunDir).normalize();

    skyMaterial.uniforms.uTopColor.value.lerp(targetTop, lerpFactor);
    skyMaterial.uniforms.uMidColor.value.lerp(targetMid, lerpFactor);
    skyMaterial.uniforms.uHorizonColor.value.lerp(targetHorizon, lerpFactor);
    skyMaterial.uniforms.uBottomColor.value.lerp(targetBottom, lerpFactor);
    skyMaterial.uniforms.uGlowColor.value.lerp(targetGlow, lerpFactor);
    skyMaterial.uniforms.uSunDir.value.lerp(targetSunDir, lerpFactor);

    // Gentle cloud drifting & floating bob
    if (cloudsRef.current) {
      const t = clock.getElapsedTime();
      cloudsRef.current.children.forEach((cloud, idx) => {
        const def = SKY_CLOUDS[idx];
        if (!def) return;
        cloud.position.x = def.basePos[0] + Math.sin(t * def.speed + def.phase) * 1.15;
        cloud.position.y = def.basePos[1] + Math.cos(t * (def.speed * 1.3) + def.phase) * 0.25;
      });
    }
  });

  return (
    <group>
      {/* 360° Smooth Pastel Sky Dome */}
      <mesh material={skyMaterial} renderOrder={-10}>
        <sphereGeometry args={[48, 32, 24]} />
      </mesh>

      {/* Glowing Sun (Morning / Sunset) or Crescent Moon (Night) */}
      {mood !== 'night' ? (
        <group position={[-12.5, 7.6, -15.0]}>
          <mesh>
            <sphereGeometry args={[1.35, 24, 24]} />
            <meshBasicMaterial
              color={mood === 'sunset' ? '#ffd394' : '#fff9db'}
              fog={false}
            />
          </mesh>
          <mesh>
            <sphereGeometry args={[2.15, 24, 24]} />
            <meshBasicMaterial
              color={mood === 'sunset' ? '#ffbe8a' : '#fff7cf'}
              transparent
              opacity={0.22}
              depthWrite={false}
              fog={false}
            />
          </mesh>
        </group>
      ) : (
        <group position={[-10.5, 7.8, -14.5]}>
          {/* Glowing Golden Moon */}
          <mesh>
            <sphereGeometry args={[1.15, 24, 24]} />
            <meshBasicMaterial color="#fff3be" fog={false} />
          </mesh>
          {/* Soft Moon Aura */}
          <mesh>
            <sphereGeometry args={[1.95, 24, 24]} />
            <meshBasicMaterial
              color="#ffe5a3"
              transparent
              opacity={0.18}
              depthWrite={false}
              fog={false}
            />
          </mesh>
        </group>
      )}

      {/* Twinkling Starfield in Night & Subtle Twilight Stars in Sunset */}
      {mood === 'night' && (
        <Stars
          radius={26}
          depth={14}
          count={950}
          factor={3.4}
          saturation={0.35}
          fade
          speed={0.8}
        />
      )}
      {mood === 'sunset' && (
        <Stars
          radius={28}
          depth={12}
          count={220}
          factor={2.2}
          saturation={0.2}
          fade
          speed={0.45}
        />
      )}

      {/* Fluffy Floating 3D Pastel Clouds Surrounding the Diorama */}
      <group ref={cloudsRef}>
        {SKY_CLOUDS.map((cloud, idx) => {
          const color = cloud.tint === 'main' ? palette.cloudMain : palette.cloudSoft;
          return (
            <group key={idx} position={cloud.basePos} scale={cloud.scale}>
              <mesh position={[0, 0, 0]}>
                <sphereGeometry args={[0.72, 16, 14]} />
                <meshBasicMaterial color={color} transparent opacity={0.92} fog={false} />
              </mesh>
              <mesh position={[0.62, -0.1, 0.08]}>
                <sphereGeometry args={[0.56, 14, 12]} />
                <meshBasicMaterial color={color} transparent opacity={0.9} fog={false} />
              </mesh>
              <mesh position={[-0.62, -0.12, -0.05]}>
                <sphereGeometry args={[0.54, 14, 12]} />
                <meshBasicMaterial color={color} transparent opacity={0.9} fog={false} />
              </mesh>
              <mesh position={[0.18, 0.28, -0.1]}>
                <sphereGeometry args={[0.52, 14, 12]} />
                <meshBasicMaterial color={color} transparent opacity={0.88} fog={false} />
              </mesh>
              <mesh position={[-0.25, 0.22, 0.14]}>
                <sphereGeometry args={[0.46, 12, 12]} />
                <meshBasicMaterial color={color} transparent opacity={0.88} fog={false} />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}
