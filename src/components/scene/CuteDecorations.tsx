import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CoupleProfile, LightingMood } from '../../types/gallery';
import { computeAnniversaryStats } from '../../utils/dateUtils';

interface CuteDecorationsProps {
  profile: CoupleProfile;
  mood: LightingMood;
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
  onCycleMood: () => void;
  onOpenCoupleSettings: () => void;
  onPlushieInteract: (pos: [number, number, number]) => void;
}

/** Creates an extruded puffy 3D heart geometry */
function useHeartGeometry(scale = 1) {
  return useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.25);
    shape.bezierCurveTo(0, 0.55, -0.45, 0.55, -0.45, 0.18);
    shape.bezierCurveTo(-0.45, -0.18, 0, -0.42, 0, -0.6);
    shape.bezierCurveTo(0, -0.42, 0.45, -0.18, 0.45, 0.18);
    shape.bezierCurveTo(0.45, 0.55, 0, 0.55, 0, 0.25);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.18,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.08,
      bevelThickness: 0.08,
    });
    geo.center();
    geo.scale(scale, scale, scale);
    return geo;
  }, [scale]);
}

function createEaselBoardTexture(profile: CoupleProfile): THREE.CanvasTexture {
  const stats = computeAnniversaryStats(profile.anniversaryDate);
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext('2d')!;

  // Soft pastel cream paper board
  ctx.fillStyle = '#fff9f2';
  ctx.fillRect(0, 0, 512, 640);

  // Inner blush frame
  ctx.strokeStyle = '#f3b7c4';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.roundRect(22, 22, 468, 596, 28);
  ctx.stroke();

  // Header badge
  ctx.fillStyle = '#fde6ec';
  ctx.beginPath();
  ctx.roundRect(86, 56, 340, 60, 30);
  ctx.fill();
  ctx.fillStyle = '#d36b84';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 30px "Mali", "Prompt", sans-serif';
  ctx.fillText('OUR LOVE STORY', 256, 86);

  // Couple names
  ctx.fillStyle = '#6c4d4d';
  ctx.font = '700 44px "Mali", "Prompt", sans-serif';
  ctx.fillText(`${profile.nameA} ♥ ${profile.nameB}`, 256, 174, 430);

  // Cute pink heart divider
  ctx.fillStyle = '#ff85a1';
  ctx.font = '32px sans-serif';
  ctx.fillText('✿   ♥   ✿', 256, 232);

  // Big Day Counter
  ctx.fillStyle = '#e86f8b';
  ctx.font = '700 98px "Quicksand", "Prompt", sans-serif';
  ctx.fillText(`${stats.totalDays.toLocaleString()}`, 256, 336);

  ctx.fillStyle = '#8b6868';
  ctx.font = '600 34px "Mali", "Prompt", sans-serif';
  ctx.fillText('วันที่อยู่ด้วยกัน', 256, 412);

  // Years / Months / Days pill
  const parts: string[] = [];
  if (stats.years > 0) parts.push(`${stats.years} ปี`);
  if (stats.months > 0) parts.push(`${stats.months} เดือน`);
  parts.push(`${stats.days} วัน`);

  ctx.fillStyle = '#fef1db';
  ctx.beginPath();
  ctx.roundRect(66, 456, 380, 56, 28);
  ctx.fill();
  ctx.fillStyle = '#996d49';
  ctx.font = '600 26px "Prompt", sans-serif';
  ctx.fillText(parts.join('  '), 256, 485);

  // Since date
  ctx.fillStyle = '#a68888';
  ctx.font = '500 22px "Prompt", sans-serif';
  ctx.fillText(`ตั้งแต่ ${stats.formattedStartThai}`, 256, 556);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPotFaceTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#f2b8a2';
  ctx.fillRect(0, 0, 256, 128);

  // Rosy cheeks
  ctx.fillStyle = 'rgba(255, 132, 154, 0.55)';
  ctx.beginPath();
  ctx.arc(96, 72, 12, 0, Math.PI * 2);
  ctx.arc(160, 72, 12, 0, Math.PI * 2);
  ctx.fill();

  // Cute kawaii eyes
  ctx.fillStyle = '#523a35';
  ctx.beginPath();
  ctx.arc(108, 60, 6, 0, Math.PI * 2);
  ctx.arc(148, 60, 6, 0, Math.PI * 2);
  ctx.fill();

  // Tiny smile
  ctx.strokeStyle = '#523a35';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(128, 65, 10, 0.18 * Math.PI, 0.82 * Math.PI);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Gently rising steam wisps above coffee mugs */
function CoffeeSteam({ position }: { position: [number, number, number] }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.children.forEach((mesh, idx) => {
      const phase = (t * 0.48 + idx * 0.33) % 1;
      mesh.position.y = phase * 0.34;
      mesh.position.x = Math.sin(t * 2 + idx * 2) * 0.025;
      const s = 0.6 + phase * 0.8;
      mesh.scale.set(s, s, s);
      const mat = (mesh as THREE.Mesh).material as THREE.MeshBasicMaterial;
      mat.opacity = Math.sin(phase * Math.PI) * 0.34;
    });
  });

  return (
    <group ref={groupRef} position={position}>
      {[0, 1, 2].map((i) => (
        <mesh key={i}>
          <sphereGeometry args={[0.028, 8, 8]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.28} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

/** Cute Pastel Teddy Bear & Bunny Plushies sitting on the bench */
function CouplePlushies({
  position,
  onInteract,
}: {
  position: [number, number, number];
  onInteract: (pos: [number, number, number]) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const hopRef = useRef(0);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    if (hopRef.current > 0) {
      hopRef.current = Math.max(0, hopRef.current - delta * 2.4);
      const bounce = Math.sin(hopRef.current * Math.PI * 2) * 0.16 * hopRef.current;
      groupRef.current.position.y = position[1] + Math.abs(bounce);
      const sq = 1 + Math.sin(hopRef.current * Math.PI * 2) * 0.08;
      groupRef.current.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
    } else {
      groupRef.current.position.y = position[1];
      const targetScale = hovered ? 1.07 : 1;
      groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.15);
    }
  });

  return (
    <group
      ref={groupRef}
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => {
        e.stopPropagation();
        hopRef.current = 1;
        onInteract([position[0], position[1] + 0.5, position[2]]);
      }}
    >
      {/* Cute Pastel Teddy Bear (left) */}
      <group position={[-0.18, 0, 0]} rotation={[0, 0.15, 0]}>
        {/* Body */}
        <mesh position={[0, 0.14, 0]} castShadow>
          <sphereGeometry args={[0.14, 16, 16]} />
          <meshStandardMaterial color="#e5ba95" roughness={0.92} />
        </mesh>
        {/* Belly patch */}
        <mesh position={[0, 0.13, 0.105]}>
          <sphereGeometry args={[0.075, 12, 12]} />
          <meshStandardMaterial color="#f9e6d2" roughness={0.92} />
        </mesh>
        {/* Head */}
        <mesh position={[0, 0.34, 0]} castShadow>
          <sphereGeometry args={[0.13, 16, 16]} />
          <meshStandardMaterial color="#e5ba95" roughness={0.92} />
        </mesh>
        {/* Ears */}
        <mesh position={[-0.095, 0.44, 0]} castShadow>
          <sphereGeometry args={[0.048, 12, 12]} />
          <meshStandardMaterial color="#e5ba95" roughness={0.92} />
        </mesh>
        <mesh position={[0.095, 0.44, 0]} castShadow>
          <sphereGeometry args={[0.048, 12, 12]} />
          <meshStandardMaterial color="#e5ba95" roughness={0.92} />
        </mesh>
        {/* Snout */}
        <mesh position={[0, 0.32, 0.11]}>
          <sphereGeometry args={[0.046, 12, 12]} />
          <meshStandardMaterial color="#f9e6d2" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.335, 0.15]}>
          <sphereGeometry args={[0.015, 8, 8]} />
          <meshStandardMaterial color="#593f38" roughness={0.4} />
        </mesh>
        {/* Eyes & Rosy Cheeks */}
        <mesh position={[-0.048, 0.365, 0.112]}>
          <sphereGeometry args={[0.014, 8, 8]} />
          <meshStandardMaterial color="#3b2b2b" roughness={0.3} />
        </mesh>
        <mesh position={[0.048, 0.365, 0.112]}>
          <sphereGeometry args={[0.014, 8, 8]} />
          <meshStandardMaterial color="#3b2b2b" roughness={0.3} />
        </mesh>
        <mesh position={[-0.075, 0.33, 0.1]}>
          <sphereGeometry args={[0.02, 8, 8]} />
          <meshStandardMaterial color="#ff9eb5" roughness={0.9} />
        </mesh>
        <mesh position={[0.075, 0.33, 0.1]}>
          <sphereGeometry args={[0.02, 8, 8]} />
          <meshStandardMaterial color="#ff9eb5" roughness={0.9} />
        </mesh>
        {/* Little paws */}
        <mesh position={[-0.1, 0.05, 0.09]} castShadow>
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshStandardMaterial color="#e5ba95" roughness={0.92} />
        </mesh>
        <mesh position={[0.1, 0.05, 0.09]} castShadow>
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshStandardMaterial color="#e5ba95" roughness={0.92} />
        </mesh>
        {/* Little sky-blue bowtie */}
        <mesh position={[0, 0.23, 0.11]}>
          <boxGeometry args={[0.075, 0.032, 0.025]} />
          <meshStandardMaterial color="#9ecae8" roughness={0.7} />
        </mesh>
      </group>

      {/* Cute Pastel Bunny (right) */}
      <group position={[0.17, 0, 0.02]} rotation={[0, -0.18, 0]}>
        {/* Body */}
        <mesh position={[0, 0.13, 0]} castShadow>
          <sphereGeometry args={[0.13, 16, 16]} />
          <meshStandardMaterial color="#fff7f5" roughness={0.94} />
        </mesh>
        {/* Head */}
        <mesh position={[0, 0.32, 0]} castShadow>
          <sphereGeometry args={[0.125, 16, 16]} />
          <meshStandardMaterial color="#fff7f5" roughness={0.94} />
        </mesh>
        {/* Tall cute bunny ears */}
        <mesh position={[-0.052, 0.49, 0]} rotation={[0, 0, 0.16]} castShadow>
          <capsuleGeometry args={[0.03, 0.16, 8, 12]} />
          <meshStandardMaterial color="#fff7f5" roughness={0.92} />
        </mesh>
        <mesh position={[-0.052, 0.49, 0.022]} rotation={[0, 0, 0.16]}>
          <capsuleGeometry args={[0.015, 0.12, 6, 8]} />
          <meshStandardMaterial color="#f9c2cf" roughness={0.9} />
        </mesh>
        <mesh position={[0.052, 0.49, 0]} rotation={[0, 0, -0.16]} castShadow>
          <capsuleGeometry args={[0.03, 0.16, 8, 12]} />
          <meshStandardMaterial color="#fff7f5" roughness={0.92} />
        </mesh>
        <mesh position={[0.052, 0.49, 0.022]} rotation={[0, 0, -0.16]}>
          <capsuleGeometry args={[0.015, 0.12, 6, 8]} />
          <meshStandardMaterial color="#f9c2cf" roughness={0.9} />
        </mesh>
        {/* Eyes, Pink Nose & Cheeks */}
        <mesh position={[-0.044, 0.34, 0.11]}>
          <sphereGeometry args={[0.014, 8, 8]} />
          <meshStandardMaterial color="#3b2b2b" roughness={0.3} />
        </mesh>
        <mesh position={[0.044, 0.34, 0.11]}>
          <sphereGeometry args={[0.014, 8, 8]} />
          <meshStandardMaterial color="#3b2b2b" roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.315, 0.122]}>
          <sphereGeometry args={[0.013, 8, 8]} />
          <meshStandardMaterial color="#ff92ad" roughness={0.5} />
        </mesh>
        <mesh position={[-0.072, 0.31, 0.098]}>
          <sphereGeometry args={[0.02, 8, 8]} />
          <meshStandardMaterial color="#ffa6bc" roughness={0.9} />
        </mesh>
        <mesh position={[0.072, 0.31, 0.098]}>
          <sphereGeometry args={[0.02, 8, 8]} />
          <meshStandardMaterial color="#ffa6bc" roughness={0.9} />
        </mesh>
        {/* Little pink ribbon */}
        <mesh position={[0, 0.215, 0.105]}>
          <boxGeometry args={[0.075, 0.032, 0.025]} />
          <meshStandardMaterial color="#f8a4b8" roughness={0.7} />
        </mesh>
        {/* Little feet */}
        <mesh position={[-0.085, 0.045, 0.085]} castShadow>
          <sphereGeometry args={[0.05, 10, 10]} />
          <meshStandardMaterial color="#fff7f5" roughness={0.92} />
        </mesh>
        <mesh position={[0.085, 0.045, 0.085]} castShadow>
          <sphereGeometry args={[0.05, 10, 10]} />
          <meshStandardMaterial color="#fff7f5" roughness={0.92} />
        </mesh>
      </group>
    </group>
  );
}

/** Interactive Spinning Pastel Vinyl Record Player Console */
function VinylConsole({
  isMusicPlaying,
  onToggleMusic,
}: {
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
}) {
  const platterRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  useFrame((_, delta) => {
    if (platterRef.current && isMusicPlaying) {
      platterRef.current.rotation.y -= delta * 1.8;
    }
  });

  return (
    <group
      position={[4.12, 0.025, -3.22]}
      rotation={[0, -0.35, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => {
        e.stopPropagation();
        onToggleMusic();
      }}
    >
      {/* Mid-century pastel oak cabinet */}
      <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.05, 0.62, 0.56]} />
        <meshStandardMaterial color="#e2b992" roughness={0.72} />
      </mesh>
      {/* Inner recessed vinyl shelf */}
      <mesh position={[0, 0.56, 0.04]}>
        <boxGeometry args={[0.92, 0.48, 0.5]} />
        <meshStandardMaterial color="#cfa079" roughness={0.8} />
      </mesh>
      {/* 4 tapered wooden legs */}
      {[
        [-0.42, 0.13, -0.2],
        [0.42, 0.13, -0.2],
        [-0.42, 0.13, 0.2],
        [0.42, 0.13, 0.2],
      ].map((p, idx) => (
        <mesh key={idx} position={p as [number, number, number]} castShadow>
          <cylinderGeometry args={[0.032, 0.022, 0.26, 10]} />
          <meshStandardMaterial color="#c9956b" roughness={0.7} />
        </mesh>
      ))}
      {/* Colorful Pastel Vinyl Record Sleeves stacked inside */}
      {['#f7b7c5', '#fbe0a2', '#b9dfc9', '#cdc2ee', '#f6c7b2', '#a8d5ee'].map((col, idx) => (
        <mesh
          key={idx}
          position={[-0.32 + idx * 0.085, 0.55, 0.05]}
          rotation={[0, 0, idx === 5 ? -0.14 : 0]}
          castShadow
        >
          <boxGeometry args={[0.045, 0.41, 0.42]} />
          <meshStandardMaterial color={col} roughness={0.78} />
        </mesh>
      ))}

      {/* Turntable Plinth on Top */}
      <group position={[-0.08, 0.91, 0]} scale={hovered ? 1.04 : 1}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.76, 0.09, 0.46]} />
          <meshStandardMaterial color="#f6c1cc" roughness={0.5} />
        </mesh>
        {/* Propped-open translucent acrylic dust cover */}
        <mesh position={[0, 0.21, -0.24]} rotation={[-0.55, 0, 0]}>
          <boxGeometry args={[0.74, 0.015, 0.44]} />
          <meshStandardMaterial
            color="#ffffff"
            transparent
            opacity={0.22}
            roughness={0.12}
            metalness={0.1}
          />
        </mesh>
        {/* Spinning Vinyl Disc */}
        <group ref={platterRef} position={[-0.08, 0.056, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.19, 0.19, 0.016, 28]} />
            <meshStandardMaterial color="#2f2a36" roughness={0.32} metalness={0.2} />
          </mesh>
          {/* Pastel Center Label */}
          <mesh position={[0, 0.01, 0]}>
            <cylinderGeometry args={[0.072, 0.072, 0.008, 20]} />
            <meshStandardMaterial
              color="#ffd6e0"
              emissive={isMusicPlaying ? '#ff9eb5' : '#000000'}
              emissiveIntensity={isMusicPlaying ? 0.45 : 0}
            />
          </mesh>
          {/* Tiny indicator dot so spin is visibly charming */}
          <mesh position={[0.04, 0.015, 0]}>
            <sphereGeometry args={[0.01, 8, 8]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
        </group>
        {/* Tonearm */}
        <mesh position={[0.24, 0.075, -0.12]}>
          <cylinderGeometry args={[0.032, 0.032, 0.04, 12]} />
          <meshStandardMaterial color="#f0d29c" metalness={0.45} roughness={0.35} />
        </mesh>
        <mesh
          position={[0.16, 0.085, 0.01]}
          rotation={[0, isMusicPlaying ? 0.32 : 0.02, Math.PI / 2]}
        >
          <cylinderGeometry args={[0.008, 0.008, 0.24, 8]} />
          <meshStandardMaterial color="#f0d29c" metalness={0.5} roughness={0.3} />
        </mesh>
        {/* Little glowing status indicator light */}
        <mesh position={[0.31, 0.05, 0.16]}>
          <sphereGeometry args={[0.018, 10, 10]} />
          <meshStandardMaterial
            color={isMusicPlaying ? '#86efac' : '#fca5a5'}
            emissive={isMusicPlaying ? '#4ade80' : '#f87171'}
            emissiveIntensity={isMusicPlaying ? 1.8 : 0.5}
          />
        </mesh>
      </group>
    </group>
  );
}

/** Wooden Anniversary Easel Sign in Front-Left Corner */
function AnniversaryEasel({
  profile,
  onClick,
}: {
  profile: CoupleProfile;
  onClick: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const tex = useMemo(() => createEaselBoardTexture(profile), [profile]);

  useEffect(() => {
    return () => {
      tex.dispose();
    };
  }, [tex]);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  return (
    <group
      position={[-3.62, 0.025, 2.55]}
      rotation={[0, 0.62, 0]}
      scale={hovered ? 1.035 : 1}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {/* Front two easel legs */}
      <mesh position={[-0.36, 0.88, -0.02]} rotation={[0.14, 0, -0.14]} castShadow>
        <cylinderGeometry args={[0.026, 0.026, 1.84, 10]} />
        <meshStandardMaterial color="#d8a87e" roughness={0.7} />
      </mesh>
      <mesh position={[0.36, 0.88, -0.02]} rotation={[0.14, 0, 0.14]} castShadow>
        <cylinderGeometry args={[0.026, 0.026, 1.84, 10]} />
        <meshStandardMaterial color="#d8a87e" roughness={0.7} />
      </mesh>
      {/* Back support leg */}
      <mesh position={[0, 0.84, -0.38]} rotation={[-0.32, 0, 0]} castShadow>
        <cylinderGeometry args={[0.025, 0.025, 1.78, 10]} />
        <meshStandardMaterial color="#c9966b" roughness={0.7} />
      </mesh>
      {/* Ledge bar */}
      <mesh position={[0, 0.62, 0.12]} rotation={[-0.14, 0, 0]} castShadow>
        <boxGeometry args={[0.98, 0.055, 0.12]} />
        <meshStandardMaterial color="#d8a87e" roughness={0.7} />
      </mesh>

      {/* Pastel Framed Anniversary Sign Board (cleanly seated in front of legs) */}
      <group position={[0, 1.18, 0.11]} rotation={[-0.14, 0, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.94, 1.14, 0.05]} />
          <meshStandardMaterial color="#f5c6d0" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.028]}>
          <planeGeometry args={[0.88, 1.08]} />
          <meshStandardMaterial key={tex.uuid} map={tex} color="#ffffff" roughness={0.45} />
        </mesh>
      </group>
    </group>
  );
}

/** Interactive Pastel Mushroom Floor Lamp */
function CozyFloorLamp({
  mood,
  onCycleMood,
}: {
  mood: LightingMood;
  onCycleMood: () => void;
}) {
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  const glowIntensity = mood === 'night' ? 2.6 : mood === 'sunset' ? 1.25 : 0.45;
  const lightIntensity = mood === 'night' ? 6.2 : mood === 'sunset' ? 1.6 : 0.45;

  return (
    <group
      position={[4.05, 0.025, 2.85]}
      scale={hovered ? 1.04 : 1}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => {
        e.stopPropagation();
        onCycleMood();
      }}
    >
      {/* Round pastel base */}
      <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.26, 0.3, 0.08, 22]} />
        <meshStandardMaterial color="#f2c4ce" roughness={0.5} />
      </mesh>
      {/* Slim brass stem */}
      <mesh position={[0, 1.02, 0]} castShadow>
        <cylinderGeometry args={[0.026, 0.032, 1.94, 14]} />
        <meshStandardMaterial color="#e5c48c" metalness={0.45} roughness={0.35} />
      </mesh>
      {/* Cute Mushroom Dome Shade */}
      <mesh position={[0, 1.95, 0]} castShadow>
        <sphereGeometry args={[0.38, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
        <meshStandardMaterial
          color="#fff4df"
          emissive="#ffd08a"
          emissiveIntensity={glowIntensity}
          roughness={0.35}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Inner Warm Bulb */}
      <mesh position={[0, 1.84, 0]}>
        <sphereGeometry args={[0.1, 14, 14]} />
        <meshStandardMaterial
          color="#fffbe6"
          emissive="#ffcf75"
          emissiveIntensity={glowIntensity + 0.8}
        />
      </mesh>
      <pointLight
        position={[0, 1.72, 0]}
        intensity={lightIntensity}
        distance={10.5}
        decay={1.5}
        color="#ffcf87"
      />
    </group>
  );
}

export function CuteDecorations({
  profile,
  mood,
  isMusicPlaying,
  onToggleMusic,
  onCycleMood,
  onOpenCoupleSettings,
  onPlushieInteract,
}: CuteDecorationsProps) {
  const heartGeo = useHeartGeometry(0.28);
  const potFaceTex = useMemo(() => createPotFaceTexture(), []);

  useEffect(() => {
    return () => {
      heartGeo.dispose();
      potFaceTex.dispose();
    };
  }, [heartGeo, potFaceTex]);

  return (
    <group>
      {/* ================= PLUSH COZY PASTEL LOVESEAT SOFA (Behind Tea Table) ================= */}
      <group position={[0, 0.025, -0.82]}>
        {/* Turned warm oak legs with brass tips */}
        {[
          [-1.02, 0.16, -0.32],
          [1.02, 0.16, -0.32],
          [-1.02, 0.16, 0.32],
          [1.02, 0.16, 0.32],
        ].map((pos, idx) => (
          <group key={idx} position={pos as [number, number, number]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.042, 0.028, 0.32, 12]} />
              <meshStandardMaterial color="#cfa077" roughness={0.65} />
            </mesh>
            <mesh position={[0, -0.135, 0]}>
              <cylinderGeometry args={[0.03, 0.027, 0.05, 12]} />
              <meshStandardMaterial color="#e8c389" metalness={0.5} roughness={0.32} />
            </mesh>
          </group>
        ))}
        {/* Wooden sofa plinth frame */}
        <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.32, 0.095, 0.9]} />
          <meshStandardMaterial color="#dfb38a" roughness={0.68} />
        </mesh>
        {/* Twin Plump Boucle Cream Seat Cushions */}
        {[-0.55, 0.55].map((cx, idx) => (
          <mesh key={idx} position={[cx, 0.51, 0.04]} castShadow receiveShadow>
            <boxGeometry args={[1.06, 0.24, 0.78]} />
            <meshStandardMaterial color="#fff7ef" roughness={0.96} />
          </mesh>
        ))}
        {/* Cozy Low Tufted Backrest (stays low y <= 0.96 so back wall frames shine unobstructed!) */}
        <mesh position={[0, 0.72, -0.34]} castShadow receiveShadow>
          <boxGeometry args={[2.24, 0.44, 0.22]} />
          <meshStandardMaterial color="#fdf0e8" roughness={0.95} />
        </mesh>
        <mesh position={[0, 0.94, -0.34]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.11, 0.11, 2.22, 16]} />
          <meshStandardMaterial color="#fdf0e8" roughness={0.95} />
        </mesh>
        {/* Cozy Curved Side Armrests */}
        {[-1.12, 1.12].map((ax, idx) => (
          <group key={idx} position={[ax, 0.58, -0.02]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.18, 0.38, 0.86]} />
              <meshStandardMaterial color="#fcebe8" roughness={0.94} />
            </mesh>
            <mesh position={[0, 0.19, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.095, 0.095, 0.86, 14]} />
              <meshStandardMaterial color="#fcebe8" roughness={0.94} />
            </mesh>
          </group>
        ))}

        {/* Warm Waffle-Knit Peach Throw Blanket Draped Over Left Armrest */}
        <group position={[-1.08, 0.62, 0.18]}>
          <mesh position={[0.02, 0.16, 0]} rotation={[0, 0, 0.1]} castShadow>
            <boxGeometry args={[0.26, 0.045, 0.42]} />
            <meshStandardMaterial color="#f6c7b6" roughness={0.96} />
          </mesh>
          <mesh position={[-0.12, -0.04, 0]} rotation={[0, 0, -0.06]} castShadow>
            <boxGeometry args={[0.05, 0.42, 0.42]} />
            <meshStandardMaterial color="#f6c7b6" roughness={0.96} />
          </mesh>
          {/* Cute little cream tassels */}
          {[-0.14, -0.04, 0.06, 0.15].map((tz, i) => (
            <mesh key={i} position={[-0.13, -0.26, tz]}>
              <sphereGeometry args={[0.022, 8, 8]} />
              <meshStandardMaterial color="#fff7ee" roughness={0.95} />
            </mesh>
          ))}
        </group>

        {/* Puffy 3D Blush Heart Cushion (left side of sofa) */}
        <mesh
          geometry={heartGeo}
          position={[-0.68, 0.76, -0.08]}
          rotation={[-0.24, 0.28, 0.14]}
          castShadow
        >
          <meshStandardMaterial color="#f8a4b8" roughness={0.9} />
        </mesh>

        {/* Soft Mint Round Tufted Cushion */}
        <mesh position={[-0.24, 0.74, -0.14]} rotation={[0.42, -0.18, 0.08]} castShadow>
          <cylinderGeometry args={[0.17, 0.17, 0.095, 18]} />
          <meshStandardMaterial color="#c4e4d0" roughness={0.92} />
        </mesh>

        {/* Butter-Cream Square Pillow tucked behind center */}
        <mesh position={[0.08, 0.75, -0.16]} rotation={[-0.22, -0.12, -0.08]} castShadow>
          <boxGeometry args={[0.32, 0.28, 0.11]} />
          <meshStandardMaterial color="#fce8bd" roughness={0.94} />
        </mesh>

        {/* Interactive Teddy Bear & Bunny Plushies sitting cozy on right side */}
        <CouplePlushies
          position={[0.56, 0.63, 0.05]}
          onInteract={(localPos) =>
            onPlushieInteract([localPos[0], localPos[1] + 0.025, localPos[2] - 0.82])
          }
        />
      </group>

      {/* ================= COZY ROUND LOW TEA TABLE (In Front of Sofa) ================= */}
      <group position={[0, 0.025, 0.72]}>
        {/* Round wooden tabletop with warm outer rim */}
        <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.62, 0.6, 0.065, 32]} />
          <meshStandardMaterial color="#e6be98" roughness={0.62} />
        </mesh>
        {/* Woven cream lace doily mat in center of tabletop */}
        <mesh position={[0, 0.455, 0]} receiveShadow>
          <cylinderGeometry args={[0.36, 0.36, 0.008, 28]} />
          <meshStandardMaterial color="#fff8f0" roughness={0.96} />
        </mesh>
        {/* 3 Splayed Table Legs with brass caps */}
        {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang, idx) => (
          <mesh
            key={idx}
            position={[Math.cos(ang) * 0.36, 0.21, Math.sin(ang) * 0.36]}
            rotation={[Math.sin(ang) * 0.12, 0, -Math.cos(ang) * 0.12]}
            castShadow
          >
            <cylinderGeometry args={[0.032, 0.024, 0.42, 10]} />
            <meshStandardMaterial color="#cfa078" roughness={0.7} />
          </mesh>
        ))}

        {/* Mug 1: Blush Pink on wooden coaster */}
        <group position={[-0.27, 0.458, 0.18]}>
          <mesh position={[0, 0.006, 0]}>
            <cylinderGeometry args={[0.082, 0.082, 0.012, 16]} />
            <meshStandardMaterial color="#d4a379" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.07, 0]} castShadow>
            <cylinderGeometry args={[0.065, 0.056, 0.13, 18]} />
            <meshStandardMaterial color="#f7b3c2" roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.127, 0]}>
            <cylinderGeometry args={[0.056, 0.056, 0.015, 16]} />
            <meshStandardMaterial color="#c89268" roughness={0.4} />
          </mesh>
          <mesh position={[0.068, 0.07, 0]} rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.034, 0.011, 8, 16, Math.PI]} />
            <meshStandardMaterial color="#f7b3c2" roughness={0.35} />
          </mesh>
          <CoffeeSteam position={[0, 0.155, 0]} />
        </group>

        {/* Mug 2: Pastel Sky Blue on wooden coaster */}
        <group position={[0.28, 0.458, 0.16]} rotation={[0, Math.PI * 0.8, 0]}>
          <mesh position={[0, 0.006, 0]}>
            <cylinderGeometry args={[0.082, 0.082, 0.012, 16]} />
            <meshStandardMaterial color="#d4a379" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.07, 0]} castShadow>
            <cylinderGeometry args={[0.065, 0.056, 0.13, 18]} />
            <meshStandardMaterial color="#a9d4ee" roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.127, 0]}>
            <cylinderGeometry args={[0.056, 0.056, 0.015, 16]} />
            <meshStandardMaterial color="#c89268" roughness={0.4} />
          </mesh>
          <mesh position={[0.068, 0.07, 0]} rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.034, 0.011, 8, 16, Math.PI]} />
            <meshStandardMaterial color="#a9d4ee" roughness={0.35} />
          </mesh>
          <CoffeeSteam position={[0, 0.155, 0]} />
        </group>

        {/* Warm Scented Jar Candle right on the tea table */}
        <group position={[0.32, 0.458, -0.18]}>
          <mesh position={[0, 0.045, 0]} castShadow>
            <cylinderGeometry args={[0.052, 0.048, 0.09, 16]} />
            <meshStandardMaterial
              color="#ffe9c7"
              emissive="#ffca7a"
              emissiveIntensity={mood === 'night' ? 0.9 : 0.25}
              transparent
              opacity={0.9}
              roughness={0.3}
            />
          </mesh>
          <mesh position={[0, 0.105, 0]}>
            <sphereGeometry args={[0.018, 10, 10]} />
            <meshBasicMaterial color="#ffe794" />
          </mesh>
        </group>

        {/* Little Open Couple Photo Album resting on table edge */}
        <group position={[-0.3, 0.464, -0.18]} rotation={[0, 0.45, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.24, 0.018, 0.18]} />
            <meshStandardMaterial color="#f5c6d0" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.011, 0]}>
            <boxGeometry args={[0.22, 0.008, 0.165]} />
            <meshStandardMaterial color="#fffcf7" roughness={0.85} />
          </mesh>
        </group>

        {/* Miniature Strawberry Shortcake on Raised Ceramic Stand */}
        <group position={[0.0, 0.458, -0.02]}>
          <mesh position={[0, 0.022, 0]}>
            <cylinderGeometry args={[0.05, 0.07, 0.042, 16]} />
            <meshStandardMaterial color="#fffdf9" roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.046, 0]} receiveShadow>
            <cylinderGeometry args={[0.175, 0.145, 0.02, 22]} />
            <meshStandardMaterial color="#fffdf9" roughness={0.25} />
          </mesh>
          {/* Sponge Cake with pink berry cream layer */}
          <mesh position={[0, 0.095, 0]} castShadow>
            <cylinderGeometry args={[0.11, 0.11, 0.088, 20]} />
            <meshStandardMaterial color="#ffe4b8" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.095, 0]}>
            <cylinderGeometry args={[0.112, 0.112, 0.018, 20]} />
            <meshStandardMaterial color="#ffb4c6" roughness={0.65} />
          </mesh>
          {/* Cream icing top + piped cream puffs */}
          <mesh position={[0, 0.142, 0]} castShadow>
            <cylinderGeometry args={[0.114, 0.112, 0.022, 20]} />
            <meshStandardMaterial color="#fffbf5" roughness={0.7} />
          </mesh>
          {[0, 1.25, 2.5, 3.75, 5.0].map((a, i) => (
            <mesh key={i} position={[Math.cos(a) * 0.072, 0.162, Math.sin(a) * 0.072]}>
              <sphereGeometry args={[0.02, 8, 8]} />
              <meshStandardMaterial color="#fffdf9" roughness={0.7} />
            </mesh>
          ))}
          {/* Shiny red strawberry */}
          <mesh position={[0, 0.178, 0]} castShadow>
            <coneGeometry args={[0.036, 0.058, 12]} />
            <meshStandardMaterial color="#ff637d" roughness={0.42} />
          </mesh>
        </group>

        {/* Tiny Bud Vase with Pastel Tulips */}
        <group position={[-0.04, 0.458, -0.34]}>
          <mesh position={[0, 0.085, 0]} castShadow>
            <cylinderGeometry args={[0.036, 0.062, 0.17, 16]} />
            <meshStandardMaterial color="#d8eef8" transparent opacity={0.85} roughness={0.15} />
          </mesh>
          {[
            { offset: [-0.025, 0.25, 0], rot: [0.1, 0, 0.24], col: '#ff9eb5' },
            { offset: [0.028, 0.27, 0.01], rot: [-0.08, 0, -0.22], col: '#ffe08a' },
            { offset: [0, 0.24, -0.025], rot: [-0.2, 0, 0.04], col: '#cbb8f5' },
            { offset: [0.015, 0.23, 0.03], rot: [0.2, 0, -0.1], col: '#fff5e4' },
          ].map((t, idx) => (
            <group key={idx} rotation={t.rot as [number, number, number]}>
              <mesh position={[t.offset[0] * 0.5, 0.17, t.offset[2] * 0.5]}>
                <cylinderGeometry args={[0.006, 0.006, 0.18, 6]} />
                <meshStandardMaterial color="#87be92" roughness={0.8} />
              </mesh>
              <mesh position={t.offset as [number, number, number]} castShadow>
                <sphereGeometry args={[0.034, 12, 12]} />
                <meshStandardMaterial color={t.col} roughness={0.6} />
              </mesh>
            </group>
          ))}
        </group>
      </group>

      {/* ================= KAWAII POTTED MONSTERA PLANT ON WOOD STAND + MINI BLOSSOM POT ================= */}
      <group position={[-4.18, 0.025, -3.26]} rotation={[0, 0.72, 0]}>
        {/* Wooden Cross Plant Stand */}
        {[
          [-0.25, 0.12, -0.25],
          [0.25, 0.12, -0.25],
          [-0.25, 0.12, 0.25],
          [0.25, 0.12, 0.25],
        ].map((p, i) => (
          <mesh key={i} position={p as [number, number, number]} castShadow>
            <cylinderGeometry args={[0.024, 0.02, 0.24, 8]} />
            <meshStandardMaterial color="#cfa078" roughness={0.72} />
          </mesh>
        ))}
        <mesh position={[0, 0.14, 0]}>
          <boxGeometry args={[0.52, 0.035, 0.05]} />
          <meshStandardMaterial color="#d8ab82" roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.14, 0]}>
          <boxGeometry args={[0.05, 0.035, 0.52]} />
          <meshStandardMaterial color="#d8ab82" roughness={0.72} />
        </mesh>

        {/* Terracotta peach smiling pot perched on stand */}
        <group position={[0, 0.14, 0]}>
          <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.34, 0.26, 0.56, 24]} />
            <meshStandardMaterial map={potFaceTex} roughness={0.75} />
          </mesh>
          {/* Pot rim (horizontal torus around top lip) */}
          <mesh position={[0, 0.54, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.34, 0.036, 10, 24]} />
            <meshStandardMaterial color="#f5c3af" roughness={0.72} />
          </mesh>
          {/* Soil */}
          <mesh position={[0, 0.52, 0]}>
            <cylinderGeometry args={[0.31, 0.31, 0.05, 18]} />
            <meshStandardMaterial color="#856552" roughness={0.95} />
          </mesh>
          {/* Rich sculpted layered pastel sage leaves */}
          {[
            { y: 1.05, r: 0.26, ang: 0.2, tilt: 0.45, col: '#84b990' },
            { y: 1.26, r: 0.31, ang: 1.35, tilt: 0.35, col: '#95c9a0' },
            { y: 0.96, r: 0.25, ang: 2.45, tilt: 0.55, col: '#79ae85' },
            { y: 1.38, r: 0.29, ang: 3.6, tilt: 0.28, col: '#9ad0a4' },
            { y: 1.12, r: 0.27, ang: 4.75, tilt: 0.48, col: '#88bf94' },
            { y: 1.54, r: 0.24, ang: 0.75, tilt: 0.16, col: '#a4d6ad' },
            { y: 1.2, r: 0.22, ang: 5.7, tilt: 0.4, col: '#90c79b' },
          ].map((leaf, idx) => (
            <group key={idx} rotation={[0, leaf.ang, 0]}>
              <mesh position={[0.12, 0.52 + (leaf.y - 0.52) * 0.5, 0]} rotation={[0, 0, -0.22]}>
                <cylinderGeometry args={[0.014, 0.02, leaf.y - 0.5, 8]} />
                <meshStandardMaterial color="#73a67d" roughness={0.8} />
              </mesh>
              <mesh
                position={[0.28, leaf.y, 0]}
                rotation={[0.1, 0, -leaf.tilt]}
                scale={[1.2, 0.16, 0.92]}
                castShadow
              >
                <sphereGeometry args={[leaf.r, 14, 10]} />
                <meshStandardMaterial color={leaf.col} roughness={0.65} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Companion Mini Ceramic Blossom Pot sitting beside the big plant */}
        <group position={[0.56, 0, 0.25]}>
          <mesh position={[0, 0.13, 0]} castShadow>
            <cylinderGeometry args={[0.15, 0.12, 0.26, 16]} />
            <meshStandardMaterial color="#fff4ea" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.29, 0]} castShadow>
            <sphereGeometry args={[0.15, 14, 12]} />
            <meshStandardMaterial color="#96cb9f" roughness={0.78} />
          </mesh>
          {[
            [-0.07, 0.39, 0.04, '#ffacc2'],
            [0.07, 0.41, -0.02, '#ffe399'],
            [0, 0.43, 0.06, '#fff8f0'],
            [0.03, 0.38, -0.08, '#ffb8cc'],
          ].map(([bx, by, bz, bc], idx) => (
            <mesh key={idx} position={[bx as number, by as number, bz as number]}>
              <sphereGeometry args={[0.042, 10, 10]} />
              <meshStandardMaterial color={bc as string} roughness={0.6} />
            </mesh>
          ))}
        </group>
      </group>

      {/* ================= WINDOW SILL MINIATURES ================= */}
      <group position={[-4.88, 1.50, 0]}>
        {/* Cute tiny cactus pot */}
        <group position={[0, 0, -0.52]}>
          <mesh position={[0, 0.06, 0]} castShadow>
            <cylinderGeometry args={[0.075, 0.058, 0.12, 14]} />
            <meshStandardMaterial color="#f6c7d2" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.16, 0]} castShadow>
            <sphereGeometry args={[0.062, 14, 14]} />
            <meshStandardMaterial color="#8ec69b" roughness={0.8} />
          </mesh>
          {/* Tiny pink flower on cactus */}
          <mesh position={[0, 0.225, 0]}>
            <sphereGeometry args={[0.022, 10, 10]} />
            <meshStandardMaterial color="#ff85a1" roughness={0.6} />
          </mesh>
        </group>

        {/* Tiny Sleeping White Ceramic Kitty on Sill */}
        <group position={[0.02, 0.045, 0.45]} rotation={[0, Math.PI / 2, 0]}>
          <mesh scale={[1.2, 0.72, 0.9]} castShadow>
            <sphereGeometry args={[0.085, 14, 14]} />
            <meshStandardMaterial color="#fffbf7" roughness={0.35} />
          </mesh>
          <mesh position={[0.08, 0.035, 0]} castShadow>
            <sphereGeometry args={[0.058, 14, 14]} />
            <meshStandardMaterial color="#fffbf7" roughness={0.35} />
          </mesh>
          <mesh position={[0.08, 0.095, -0.028]} rotation={[0, 0, 0.2]}>
            <coneGeometry args={[0.02, 0.04, 6]} />
            <meshStandardMaterial color="#f8c8d4" roughness={0.4} />
          </mesh>
          <mesh position={[0.08, 0.095, 0.028]} rotation={[0, 0, 0.2]}>
            <coneGeometry args={[0.02, 0.04, 6]} />
            <meshStandardMaterial color="#f8c8d4" roughness={0.4} />
          </mesh>
        </group>
      </group>

      {/* ================= INTERACTIVE VINYL RECORD PLAYER CONSOLE ================= */}
      <VinylConsole isMusicPlaying={isMusicPlaying} onToggleMusic={onToggleMusic} />

      {/* ================= INTERACTIVE ANNIVERSARY EASEL SIGN ================= */}
      <AnniversaryEasel profile={profile} onClick={onOpenCoupleSettings} />

      {/* ================= INTERACTIVE MUSHROOM FLOOR LAMP ================= */}
      <CozyFloorLamp mood={mood} onCycleMood={onCycleMood} />
    </group>
  );
}
