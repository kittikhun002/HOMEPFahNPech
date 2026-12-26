import { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { LightingMood } from '../../types/gallery';

interface CozyExtrasProps {
  mood: LightingMood;
  onCatInteract: (pos: [number, number, number]) => void;
}

/** Softly flickering miniature candle flame */
function FlickerFlame({
  position,
  scale = 1,
  seed = 0,
}: {
  position: [number, number, number];
  scale?: number;
  seed?: number;
}) {
  const ref = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    const flicker = 0.88 + Math.sin(t * 9 + seed) * 0.1 + Math.cos(t * 14 + seed * 2) * 0.06;
    ref.current.scale.set(scale * (0.9 + flicker * 0.12), scale * flicker * 1.35, scale * (0.9 + flicker * 0.12));
  });

  return (
    <mesh ref={ref} position={position}>
      <sphereGeometry args={[0.022, 10, 10]} />
      <meshBasicMaterial color="#ffe48f" />
    </mesh>
  );
}

/** Hanging Macrame Trailing Heart-Leaf Planter */
function HangingPlant({ position }: { position: [number, number, number] }) {
  const vineRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!vineRef.current) return;
    const t = clock.getElapsedTime();
    vineRef.current.rotation.z = Math.sin(t * 0.9 + position[0]) * 0.025;
  });

  return (
    <group ref={vineRef} position={position}>
      {/* Ceiling hook & braided macrame cords */}
      <mesh position={[0, 0.36, 0]}>
        <cylinderGeometry args={[0.014, 0.014, 0.06, 8]} />
        <meshStandardMaterial color="#e0be8a" metalness={0.4} roughness={0.4} />
      </mesh>
      {[0, 2.09, 4.18].map((ang, idx) => (
        <mesh
          key={idx}
          position={[Math.cos(ang) * 0.08, 0.16, Math.sin(ang) * 0.08]}
          rotation={[Math.sin(ang) * 0.2, 0, -Math.cos(ang) * 0.2]}
        >
          <cylinderGeometry args={[0.006, 0.006, 0.42, 6]} />
          <meshStandardMaterial color="#f5e6d3" roughness={0.95} />
        </mesh>
      ))}
      {/* Rounded cream ceramic pot */}
      <mesh position={[0, -0.08, 0]} castShadow>
        <sphereGeometry args={[0.16, 18, 14, 0, Math.PI * 2, Math.PI * 0.38, Math.PI * 0.62]} />
        <meshStandardMaterial color="#fff6ed" roughness={0.55} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.15, 0.016, 8, 20]} />
        <meshStandardMaterial color="#f3c6ce" roughness={0.6} />
      </mesh>
      {/* Lush crown foliage */}
      {[
        [-0.08, 0.02, 0.06, '#8ac297'],
        [0.09, 0.03, 0.04, '#9ad0a4'],
        [0, 0.05, -0.07, '#7eb78b'],
        [-0.04, 0.01, -0.04, '#a6d8ae'],
      ].map(([x, y, z, col], i) => (
        <mesh key={i} position={[x as number, y as number, z as number]} castShadow>
          <sphereGeometry args={[0.075, 10, 10]} />
          <meshStandardMaterial color={col as string} roughness={0.75} />
        </mesh>
      ))}
      {/* Cascading trailing vines with cute leaves */}
      {[
        { x: 0.13, z: 0.07, len: 5, col: '#8dc498' },
        { x: -0.11, z: 0.09, len: 6, col: '#9cd1a6' },
        { x: 0.02, z: 0.14, len: 4, col: '#7db88c' },
        { x: -0.12, z: -0.07, len: 5, col: '#a4d6ad' },
      ].map((vine, vIdx) => (
        <group key={vIdx} position={[vine.x, -0.06, vine.z]}>
          {Array.from({ length: vine.len }, (_, i) => (
            <mesh
              key={i}
              position={[Math.sin(i * 1.1 + vIdx) * 0.03, -i * 0.095, Math.cos(i * 0.9) * 0.025]}
              rotation={[0.3, i * 0.8, 0.35]}
              scale={[1.2, 0.35, 0.9]}
            >
              <sphereGeometry args={[0.042, 8, 8]} />
              <meshStandardMaterial color={vine.col} roughness={0.75} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

/** Curled-up Sleeping Fluffy Ginger-Cream Cat on a Plush Round Pet Bed */
function SleepingKitty({
  position,
  onInteract,
}: {
  position: [number, number, number];
  onInteract: (pos: [number, number, number]) => void;
}) {
  const bodyRef = useRef<THREE.Group>(null);
  const tailRef = useRef<THREE.Mesh>(null);
  const purrBounce = useRef(0);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (bodyRef.current) {
      if (purrBounce.current > 0) {
        purrBounce.current = Math.max(0, purrBounce.current - delta * 2.2);
        const hop = Math.abs(Math.sin(purrBounce.current * Math.PI * 2)) * 0.09 * purrBounce.current;
        bodyRef.current.position.y = 0.14 + hop;
        bodyRef.current.scale.setScalar(1 + Math.sin(purrBounce.current * Math.PI) * 0.08);
      } else {
        // Gentle breathing rise/fall
        const breath = 1 + Math.sin(t * 2.1) * 0.025;
        bodyRef.current.position.y = 0.14;
        bodyRef.current.scale.set(1, breath, 1);
      }
    }
    if (tailRef.current) {
      tailRef.current.rotation.y = Math.sin(t * 1.6) * 0.14;
    }
  });

  return (
    <group
      position={position}
      rotation={[0, 0.55, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => {
        e.stopPropagation();
        purrBounce.current = 1;
        onInteract([position[0], position[1] + 0.45, position[2]]);
      }}
    >
      {/* Soft braided round floor mat beneath bed */}
      <mesh position={[0, 0.006, 0]} receiveShadow>
        <cylinderGeometry args={[0.52, 0.52, 0.012, 28]} />
        <meshStandardMaterial color="#f5e3cc" roughness={0.95} />
      </mesh>
      {/* Plush butter-cream pet cushion bed */}
      <mesh position={[0, 0.065, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.37, 0.4, 0.11, 24]} />
        <meshStandardMaterial color="#fde8cc" roughness={0.95} />
      </mesh>
      {/* Raised soft rim */}
      <mesh position={[0, 0.125, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.34, 0.065, 12, 28]} />
        <meshStandardMaterial color="#f9d8b6" roughness={0.95} />
      </mesh>

      {/* Curled Fluffy Ginger-Cream Cat */}
      <group ref={bodyRef} position={[0, 0.14, 0]}>
        {/* Curled chubby body */}
        <mesh position={[-0.03, 0.05, 0]} scale={[1.25, 0.78, 1.02]} castShadow>
          <sphereGeometry args={[0.17, 18, 16]} />
          <meshStandardMaterial color="#f5c396" roughness={0.9} />
        </mesh>
        {/* Cream back stripe patches */}
        <mesh position={[-0.06, 0.11, -0.02]} scale={[1.0, 0.55, 0.85]}>
          <sphereGeometry args={[0.13, 14, 12]} />
          <meshStandardMaterial color="#e8a472" roughness={0.92} />
        </mesh>
        {/* Head tucked cozy on paws */}
        <mesh position={[0.14, 0.08, 0.05]} castShadow>
          <sphereGeometry args={[0.12, 16, 16]} />
          <meshStandardMaterial color="#f7caa0" roughness={0.9} />
        </mesh>
        {/* Cream cheeks/muzzle */}
        <mesh position={[0.2, 0.055, 0.11]}>
          <sphereGeometry args={[0.065, 12, 12]} />
          <meshStandardMaterial color="#fff7ee" roughness={0.9} />
        </mesh>
        {/* Cute triangular kitty ears */}
        <mesh position={[0.11, 0.19, 0.0]} rotation={[0.1, 0, 0.22]} castShadow>
          <coneGeometry args={[0.044, 0.085, 8]} />
          <meshStandardMaterial color="#e8a472" roughness={0.85} />
        </mesh>
        <mesh position={[0.17, 0.19, 0.1]} rotation={[0.2, 0, -0.15]} castShadow>
          <coneGeometry args={[0.044, 0.085, 8]} />
          <meshStandardMaterial color="#e8a472" roughness={0.85} />
        </mesh>
        {/* Rosy cheeks & pink nose */}
        <mesh position={[0.24, 0.065, 0.145]}>
          <sphereGeometry args={[0.015, 8, 8]} />
          <meshStandardMaterial color="#ff92ad" roughness={0.5} />
        </mesh>
        {/* Curled gently swaying tail */}
        <mesh
          ref={tailRef}
          position={[-0.14, 0.03, 0.14]}
          rotation={[Math.PI / 2, 0, 0.6]}
          castShadow
        >
          <torusGeometry args={[0.11, 0.032, 8, 16, Math.PI * 1.15]} />
          <meshStandardMaterial color="#e8a472" roughness={0.9} />
        </mesh>
      </group>
    </group>
  );
}

/** Low Mid-Century Gallery Console Table beneath Back Wall Hero Frame */
function BackGalleryCredenza({ mood }: { mood: LightingMood }) {
  const lampGlow = mood === 'night' ? 2.5 : mood === 'sunset' ? 1.45 : 0.7;
  const candleLight = mood === 'night' ? 2.4 : mood === 'sunset' ? 1.1 : 0.35;

  return (
    <group position={[0, 0.025, -3.62]}>
      {/* 4 Tapered Wooden Legs with Brass Ferrules */}
      {[
        [-1.48, 0.13, -0.18],
        [1.48, 0.13, -0.18],
        [-1.48, 0.13, 0.18],
        [1.48, 0.13, 0.18],
      ].map((pos, idx) => (
        <group key={idx} position={pos as [number, number, number]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.032, 0.022, 0.26, 10]} />
            <meshStandardMaterial color="#c9956b" roughness={0.68} />
          </mesh>
          <mesh position={[0, -0.11, 0]}>
            <cylinderGeometry args={[0.023, 0.021, 0.045, 10]} />
            <meshStandardMaterial color="#e6c38d" metalness={0.5} roughness={0.3} />
          </mesh>
        </group>
      ))}

      {/* Main Warm Oak Console Body */}
      <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.28, 0.54, 0.48]} />
        <meshStandardMaterial color="#e4ba91" roughness={0.68} />
      </mesh>
      {/* Top Beveled Lip */}
      <mesh position={[0, 0.805, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.36, 0.045, 0.52]} />
        <meshStandardMaterial color="#edd0b0" roughness={0.6} />
      </mesh>

      {/* Left & Right Pastel Cabinet Doors with Brass Knobs */}
      {[-1.12, 1.12].map((x, idx) => (
        <group key={idx} position={[x, 0.52, 0.242]}>
          <mesh>
            <boxGeometry args={[0.92, 0.44, 0.02]} />
            <meshStandardMaterial color="#fff4ea" roughness={0.75} />
          </mesh>
          <mesh position={[idx === 0 ? 0.34 : -0.34, 0, 0.022]}>
            <sphereGeometry args={[0.026, 10, 10]} />
            <meshStandardMaterial color="#e8c389" metalness={0.5} roughness={0.3} />
          </mesh>
        </group>
      ))}

      {/* Center Open Shelf Recess with 2 Woven Rattan Baskets */}
      <mesh position={[0, 0.52, 0.03]}>
        <boxGeometry args={[1.22, 0.44, 0.44]} />
        <meshStandardMaterial color="#c89b74" roughness={0.85} />
      </mesh>
      {[-0.31, 0.31].map((bx, idx) => (
        <group key={idx} position={[bx, 0.45, 0.06]}>
          <mesh castShadow>
            <boxGeometry args={[0.5, 0.28, 0.36]} />
            <meshStandardMaterial color="#e8cda7" roughness={0.92} />
          </mesh>
          {/* Soft folded cream blanket peeking from basket */}
          <mesh position={[0, 0.15, 0.02]} scale={[1.0, 0.45, 0.85]}>
            <sphereGeometry args={[0.2, 12, 10]} />
            <meshStandardMaterial color={idx === 0 ? '#fce3e8' : '#fff8ee'} roughness={0.96} />
          </mesh>
        </group>
      ))}

      {/* === TOP SURFACE COZY CURIO DECORATIONS (y = 0.83) === */}

      {/* 1. Warm Amber Table Lamp (Left End) */}
      <group position={[-1.32, 0.83, 0]}>
        <mesh position={[0, 0.09, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.11, 0.18, 18]} />
          <meshStandardMaterial color="#f6c7d2" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.22, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 0.12, 10]} />
          <meshStandardMaterial color="#e5c38b" metalness={0.45} roughness={0.35} />
        </mesh>
        {/* Pleated Warm Cream Shade */}
        <mesh position={[0, 0.34, 0]} castShadow>
          <cylinderGeometry args={[0.11, 0.19, 0.2, 20]} />
          <meshStandardMaterial
            color="#fff3dc"
            emissive="#ffcf82"
            emissiveIntensity={lampGlow}
            roughness={0.45}
          />
        </mesh>
        <pointLight
          position={[0, 0.32, 0.15]}
          intensity={mood === 'night' ? 3.2 : mood === 'sunset' ? 1.4 : 0.4}
          distance={6}
          decay={1.8}
          color="#ffd18a"
        />
      </group>

      {/* 2. Stack of Pastel Art Books + Miniature Retro Polaroid Camera */}
      <group position={[-0.55, 0.83, 0.02]}>
        <mesh position={[0, 0.025, 0]} rotation={[0, 0.06, 0]} castShadow>
          <boxGeometry args={[0.38, 0.05, 0.26]} />
          <meshStandardMaterial color="#c9bde6" roughness={0.78} />
        </mesh>
        <mesh position={[0.01, 0.072, 0]} rotation={[0, -0.05, 0]} castShadow>
          <boxGeometry args={[0.34, 0.044, 0.24]} />
          <meshStandardMaterial color="#f7c4cf" roughness={0.78} />
        </mesh>
        <mesh position={[-0.01, 0.114, 0]} rotation={[0, 0.04, 0]} castShadow>
          <boxGeometry args={[0.3, 0.04, 0.22]} />
          <meshStandardMaterial color="#fff4dc" roughness={0.78} />
        </mesh>
        {/* Cute Retro Pastel Polaroid Camera sitting on top of books */}
        <group position={[0, 0.21, 0.01]} rotation={[0, 0.25, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.19, 0.145, 0.13]} />
            <meshStandardMaterial color="#cde8dc" roughness={0.45} />
          </mesh>
          <mesh position={[0, -0.05, 0.015]}>
            <boxGeometry args={[0.194, 0.05, 0.14]} />
            <meshStandardMaterial color="#fffaf5" roughness={0.5} />
          </mesh>
          {/* Rainbow stripe accent */}
          <mesh position={[0.055, -0.05, 0.087]}>
            <boxGeometry args={[0.045, 0.048, 0.005]} />
            <meshStandardMaterial color="#ff9eb5" roughness={0.5} />
          </mesh>
          {/* Glossy round camera lens */}
          <mesh position={[0, 0.01, 0.075]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.042, 0.046, 0.036, 18]} />
            <meshStandardMaterial color="#4a404f" roughness={0.25} metalness={0.3} />
          </mesh>
          <mesh position={[0, 0.01, 0.095]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.026, 0.026, 0.008, 16]} />
            <meshStandardMaterial color="#7da2c8" roughness={0.1} metalness={0.6} />
          </mesh>
          {/* Viewfinder & Flash */}
          <mesh position={[-0.058, 0.042, 0.068]}>
            <boxGeometry args={[0.034, 0.024, 0.01]} />
            <meshStandardMaterial color="#fff7cc" emissive="#ffe599" emissiveIntensity={0.4} />
          </mesh>
        </group>
      </group>

      {/* 3. Cluster of 3 Warm Flickering Pillar Candles on Wooden Tray (Center) */}
      <group position={[0.25, 0.83, 0.02]}>
        <mesh position={[0, 0.012, 0]} receiveShadow>
          <cylinderGeometry args={[0.22, 0.2, 0.024, 24]} />
          <meshStandardMaterial color="#d9aa82" roughness={0.7} />
        </mesh>
        {[
          { x: -0.07, z: -0.03, h: 0.18, r: 0.042, col: '#fff5e6', seed: 1 },
          { x: 0.06, z: -0.04, h: 0.13, r: 0.038, col: '#fde3e9', seed: 3 },
          { x: 0.0, z: 0.07, h: 0.095, r: 0.036, col: '#fef0cf', seed: 5 },
        ].map((c, idx) => (
          <group key={idx} position={[c.x, 0.024, c.z]}>
            <mesh position={[0, c.h / 2, 0]} castShadow>
              <cylinderGeometry args={[c.r, c.r, c.h, 14]} />
              <meshStandardMaterial
                color={c.col}
                emissive="#ffcf8a"
                emissiveIntensity={mood === 'night' ? 0.35 : 0.1}
                roughness={0.65}
              />
            </mesh>
            <FlickerFlame position={[0, c.h + 0.025, 0]} scale={0.9} seed={c.seed} />
          </group>
        ))}
        <pointLight
          position={[0, 0.26, 0.08]}
          intensity={candleLight}
          distance={4.8}
          decay={1.9}
          color="#ffca7a"
        />
      </group>

      {/* 4. Ceramic Pitcher Vase with Lush Pastel Flowers (Right End) */}
      <group position={[1.22, 0.83, -0.01]}>
        <mesh position={[0, 0.13, 0]} castShadow>
          <cylinderGeometry args={[0.075, 0.115, 0.26, 18]} />
          <meshStandardMaterial color="#fff8f0" roughness={0.4} />
        </mesh>
        {/* Vase handle */}
        <mesh position={[0.1, 0.14, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.055, 0.013, 8, 16, Math.PI]} />
          <meshStandardMaterial color="#fff8f0" roughness={0.4} />
        </mesh>
        {/* Bouquet stems & pastel flower puffs */}
        {[
          { x: -0.06, y: 0.36, z: 0.02, col: '#ffadc2', r: 0.052 },
          { x: 0.05, y: 0.39, z: -0.02, col: '#ffe29a', r: 0.05 },
          { x: 0.0, y: 0.42, z: 0.04, col: '#fff5e4', r: 0.055 },
          { x: -0.02, y: 0.34, z: -0.06, col: '#d4c3f5', r: 0.046 },
          { x: 0.08, y: 0.32, z: 0.05, col: '#ffc9b5', r: 0.044 },
        ].map((fl, idx) => (
          <group key={idx}>
            <mesh position={[fl.x * 0.5, 0.29, fl.z * 0.5]} rotation={[fl.z * 1.4, 0, -fl.x * 1.4]}>
              <cylinderGeometry args={[0.007, 0.007, 0.2, 6]} />
              <meshStandardMaterial color="#87be92" roughness={0.8} />
            </mesh>
            <mesh position={[fl.x, fl.y, fl.z]} castShadow>
              <sphereGeometry args={[fl.r, 12, 12]} />
              <meshStandardMaterial color={fl.col} roughness={0.65} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

/** Cozy Knitted Floor Pouf + Woven Blanket Basket (Right Side of Rug) */
function CozyPoufAndBasket() {
  return (
    <group>
      {/* Chunky Knitted Blush-Cream Floor Pouf */}
      <group position={[2.4, 0.025, 1.48]}>
        <mesh position={[0, 0.006, 0]} receiveShadow>
          <cylinderGeometry args={[0.48, 0.48, 0.012, 24]} />
          <meshStandardMaterial color="#f6e6d3" roughness={0.95} />
        </mesh>
        <mesh position={[0, 0.16, 0]} scale={[1, 0.72, 1]} castShadow receiveShadow>
          <sphereGeometry args={[0.35, 22, 16]} />
          <meshStandardMaterial color="#f8d4dc" roughness={0.95} />
        </mesh>
        {/* Subtle horizontal knit ribs */}
        {[0.1, 0.17, 0.23].map((ry, i) => (
          <mesh key={i} position={[0, ry, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.335 - Math.abs(ry - 0.16) * 0.45, 0.014, 6, 26]} />
            <meshStandardMaterial color="#f2c2cd" roughness={0.95} />
          </mesh>
        ))}
      </group>

      {/* Woven Rattan Blanket Basket */}
      <group position={[3.15, 0.025, 1.05]}>
        <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.28, 0.22, 0.4, 20]} />
          <meshStandardMaterial color="#e2c39d" roughness={0.92} />
        </mesh>
        <mesh position={[0, 0.39, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.28, 0.022, 8, 22]} />
          <meshStandardMaterial color="#d4b086" roughness={0.9} />
        </mesh>
        {/* Rolled cozy pastel blankets peeking out */}
        <mesh position={[-0.08, 0.42, 0.02]} rotation={[0.18, 0.2, 0.25]} castShadow>
          <cylinderGeometry args={[0.095, 0.095, 0.28, 14]} />
          <meshStandardMaterial color="#fff5eb" roughness={0.95} />
        </mesh>
        <mesh position={[0.09, 0.41, -0.04]} rotation={[-0.15, 0, -0.22]} castShadow>
          <cylinderGeometry args={[0.09, 0.09, 0.26, 14]} />
          <meshStandardMaterial color="#cde6d6" roughness={0.95} />
        </mesh>
        <mesh position={[0.02, 0.39, 0.09]} rotation={[0.28, 0.3, 0.05]} castShadow>
          <cylinderGeometry args={[0.08, 0.08, 0.22, 14]} />
          <meshStandardMaterial color="#fbd6de" roughness={0.95} />
        </mesh>
      </group>
    </group>
  );
}

/** Cute Fuzzy Bunny House Slippers + Warm Floor Fairy Lantern */
function CozyLittleTouches({ mood }: { mood: LightingMood }) {
  const lanternGlow = mood === 'night' ? 2.6 : mood === 'sunset' ? 1.5 : 0.65;

  return (
    <group>
      {/* Pair of Cute Fluffy Pastel House Slippers beside the rug */}
      <group position={[-1.42, 0.032, 0.32]} rotation={[0, 0.38, 0]}>
        {[-0.11, 0.11].map((sx, idx) => (
          <group key={idx} position={[sx, 0, idx === 1 ? 0.05 : 0]} rotation={[0, idx === 1 ? -0.14 : 0.08, 0]}>
            {/* Soft sole */}
            <mesh position={[0, 0.018, 0]} scale={[0.72, 0.35, 1.35]} castShadow>
              <sphereGeometry args={[0.095, 12, 10]} />
              <meshStandardMaterial color="#f2d5cb" roughness={0.92} />
            </mesh>
            {/* Fluffy toe dome */}
            <mesh position={[0, 0.055, 0.03]} scale={[0.7, 0.55, 0.92]} castShadow>
              <sphereGeometry args={[0.09, 12, 10]} />
              <meshStandardMaterial color={idx === 0 ? '#fff6f8' : '#fef2e4'} roughness={0.95} />
            </mesh>
            {/* Tiny bunny ears on slipper */}
            <mesh position={[-0.025, 0.1, 0.02]} rotation={[-0.4, 0, 0.2]}>
              <capsuleGeometry args={[0.012, 0.04, 4, 6]} />
              <meshStandardMaterial color="#f8c4d0" roughness={0.9} />
            </mesh>
            <mesh position={[0.025, 0.1, 0.02]} rotation={[-0.4, 0, -0.2]}>
              <capsuleGeometry args={[0.012, 0.04, 4, 6]} />
              <meshStandardMaterial color="#f8c4d0" roughness={0.9} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Warm Glowing Glass & Wood Floor Lantern beside the Anniversary Easel */}
      <group position={[-2.96, 0.025, 2.66]}>
        <mesh position={[0, 0.025, 0]} castShadow>
          <boxGeometry args={[0.26, 0.05, 0.26]} />
          <meshStandardMaterial color="#d8a87e" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.37, 0]} castShadow>
          <boxGeometry args={[0.24, 0.045, 0.24]} />
          <meshStandardMaterial color="#d8a87e" roughness={0.7} />
        </mesh>
        {/* 4 slim wooden lantern corner posts */}
        {[
          [-0.1, 0.2, -0.1],
          [0.1, 0.2, -0.1],
          [-0.1, 0.2, 0.1],
          [0.1, 0.2, 0.1],
        ].map((p, i) => (
          <mesh key={i} position={p as [number, number, number]}>
            <boxGeometry args={[0.024, 0.34, 0.024]} />
            <meshStandardMaterial color="#c9956b" roughness={0.7} />
          </mesh>
        ))}
        {/* Top brass ring handle */}
        <mesh position={[0, 0.44, 0]}>
          <torusGeometry args={[0.055, 0.01, 8, 16]} />
          <meshStandardMaterial color="#e8c389" metalness={0.5} roughness={0.35} />
        </mesh>
        {/* Glowing warm glass core + candle inside */}
        <mesh position={[0, 0.19, 0]}>
          <cylinderGeometry args={[0.075, 0.075, 0.24, 14]} />
          <meshStandardMaterial
            color="#fff6d6"
            emissive="#ffd282"
            emissiveIntensity={lanternGlow}
            transparent
            opacity={0.85}
            roughness={0.2}
          />
        </mesh>
        <FlickerFlame position={[0, 0.26, 0]} scale={0.95} seed={9} />
        <pointLight
          position={[0, 0.32, 0]}
          intensity={mood === 'night' ? 3.2 : mood === 'sunset' ? 1.5 : 0.45}
          distance={5.5}
          decay={1.8}
          color="#ffd085"
        />
      </group>
    </group>
  );
}

export function CozyExtras({ mood, onCatInteract }: CozyExtrasProps) {
  return (
    <group>
      {/* Low Mid-Century Back Wall Credenza with Lamp, Candles, Books, Retro Camera & Flowers */}
      <BackGalleryCredenza mood={mood} />

      {/* Hanging Macrame Trailing Ivy Plants (symmetrical in both back corners!) */}
      <HangingPlant position={[-4.48, 3.9, -3.55]} />
      <HangingPlant position={[4.52, 3.9, -3.55]} />

      {/* Curled Sleeping Ginger-Cream Kitty on Plush Cushion */}
      <SleepingKitty position={[-2.35, 0.025, 1.48]} onInteract={onCatInteract} />

      {/* Knitted Floor Pouf & Woven Blanket Basket */}
      <CozyPoufAndBasket />

      {/* Cute Fuzzy Bunny Slippers & Warm Glowing Floor Lantern */}
      <CozyLittleTouches mood={mood} />
    </group>
  );
}
