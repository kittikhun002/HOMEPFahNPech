import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { HeartBurstEvent, LightingMood } from '../../types/gallery';

interface FloatingParticlesProps {
  mood: LightingMood;
  heartBursts: HeartBurstEvent[];
}

function createMiniHeartGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.22);
  shape.bezierCurveTo(0, 0.5, -0.42, 0.5, -0.42, 0.15);
  shape.bezierCurveTo(-0.42, -0.18, 0, -0.4, 0, -0.56);
  shape.bezierCurveTo(0, -0.4, 0.42, -0.18, 0.42, 0.15);
  shape.bezierCurveTo(0.42, 0.5, 0, 0.5, 0, 0.22);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.05,
    bevelThickness: 0.05,
  });
  geo.center();
  geo.scale(0.11, 0.11, 0.11);
  return geo;
}

interface AmbientItem {
  x: number;
  y: number;
  z: number;
  speed: number;
  phase: number;
  sway: number;
  scale: number;
  color: string;
  isHeart: boolean;
}

interface BurstParticle {
  id: string;
  origin: THREE.Vector3;
  vel: THREE.Vector3;
  age: number;
  maxAge: number;
  color: string;
  spin: number;
}

function HeartBurstEffect({
  origin,
  heartGeo,
}: {
  origin: [number, number, number];
  heartGeo: THREE.BufferGeometry;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const particles = useMemo<BurstParticle[]>(() => {
    const colors = ['#ff7a9c', '#ffa6bd', '#ffd166', '#ffb4a2', '#d7b4f3'];
    return Array.from({ length: 14 }, (_, i) => {
      const ang = (i / 14) * Math.PI * 2 + Math.random() * 0.4;
      const spd = 0.7 + Math.random() * 1.1;
      return {
        id: `${i}`,
        origin: new THREE.Vector3(...origin),
        vel: new THREE.Vector3(Math.cos(ang) * spd, 1.2 + Math.random() * 1.2, Math.sin(ang) * spd),
        age: 0,
        maxAge: 1.3 + Math.random() * 0.45,
        color: colors[i % colors.length],
        spin: (Math.random() - 0.5) * 6,
      };
    });
  }, [origin]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    groupRef.current.children.forEach((child, idx) => {
      const p = particles[idx];
      if (!p) return;
      p.age += delta;
      const progress = Math.min(1, p.age / p.maxAge);
      child.position.set(
        p.origin.x + p.vel.x * p.age,
        p.origin.y + p.vel.y * p.age - 0.9 * p.age * p.age,
        p.origin.z + p.vel.z * p.age
      );
      child.rotation.y += p.spin * delta;
      const s = progress < 0.2 ? (progress / 0.2) * 1.3 : (1 - progress) * 1.3;
      child.scale.setScalar(Math.max(0.001, s));
      const mat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
      mat.opacity = Math.max(0, 1 - progress);
    });
  });

  return (
    <group ref={groupRef}>
      {particles.map((p) => (
        <mesh key={p.id} geometry={heartGeo} position={origin}>
          <meshStandardMaterial
            color={p.color}
            emissive={p.color}
            emissiveIntensity={0.45}
            transparent
            opacity={1}
            roughness={0.3}
          />
        </mesh>
      ))}
    </group>
  );
}

export function FloatingParticles({ mood, heartBursts }: FloatingParticlesProps) {
  const heartGeo = useMemo(() => createMiniHeartGeometry(), []);
  const groupRef = useRef<THREE.Group>(null);

  useEffect(() => {
    return () => {
      heartGeo.dispose();
    };
  }, [heartGeo]);

  const ambientItems = useMemo<AmbientItem[]>(() => {
    const heartColors = ['#ff9cb5', '#ffc2d1', '#ffd6a5', '#d7c4f7', '#ffb5a7'];
    const starColors = ['#fff5bd', '#ffe6a7', '#ffd6ec', '#d8f3ff'];

    return Array.from({ length: 28 }, (_, i) => {
      const isHeart = i < 14;
      return {
        x: ((i * 1.73) % 8.4) - 4.2,
        y: 0.6 + ((i * 0.91) % 3.5),
        z: ((i * 2.17) % 6.8) - 3.4,
        speed: 0.14 + (i % 5) * 0.035,
        phase: i * 0.85,
        sway: 0.18 + (i % 4) * 0.06,
        scale: isHeart ? 0.65 + (i % 3) * 0.22 : 0.55 + (i % 3) * 0.25,
        color: isHeart ? heartColors[i % heartColors.length] : starColors[i % starColors.length],
        isHeart,
      };
    });
  }, []);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.children.forEach((child, idx) => {
      const item = ambientItems[idx];
      if (!item) return;
      const yCycle = ((item.y + t * item.speed) % 3.85) + 0.45;
      child.position.set(
        item.x + Math.sin(t * 0.7 + item.phase) * item.sway,
        yCycle,
        item.z + Math.cos(t * 0.55 + item.phase) * item.sway
      );
      child.rotation.y = t * 0.55 + item.phase;
      child.rotation.z = Math.sin(t * 0.9 + item.phase) * 0.18;

      // Gentle fade at bottom/top of float range
      const edgeFade = Math.min((yCycle - 0.45) / 0.5, (4.3 - yCycle) / 0.5, 1);
      const twinkle = item.isHeart ? 1 : 0.75 + Math.sin(t * 2.8 + item.phase) * 0.3;
      child.scale.setScalar(Math.max(0.01, item.scale * edgeFade * twinkle));
    });
  });

  const starEmissive = mood === 'night' ? 1.8 : mood === 'sunset' ? 1.0 : 0.45;

  return (
    <group>
      <group ref={groupRef}>
        {ambientItems.map((item, idx) =>
          item.isHeart ? (
            <mesh key={idx} geometry={heartGeo} position={[item.x, item.y, item.z]}>
              <meshStandardMaterial
                color={item.color}
                emissive={item.color}
                emissiveIntensity={mood === 'night' ? 0.55 : 0.2}
                transparent
                opacity={0.78}
                roughness={0.35}
              />
            </mesh>
          ) : (
            <mesh key={idx} position={[item.x, item.y, item.z]}>
              <octahedronGeometry args={[0.048, 0]} />
              <meshStandardMaterial
                color={item.color}
                emissive={item.color}
                emissiveIntensity={starEmissive}
                transparent
                opacity={mood === 'night' ? 0.92 : 0.72}
                roughness={0.2}
              />
            </mesh>
          )
        )}
      </group>

      {/* Active Heart Bursts */}
      {heartBursts.map((burst) => (
        <HeartBurstEffect key={burst.id} origin={burst.position} heartGeo={heartGeo} />
      ))}
    </group>
  );
}
