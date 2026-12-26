import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CoupleProfile, LightingMood } from '../../types/gallery';

export type EntranceStage = 'welcome' | 'entering' | 'inside';

interface CottageEntranceDoorProps {
  profile: CoupleProfile;
  mood: LightingMood;
  entranceStage: EntranceStage;
  entranceElapsedRef: React.MutableRefObject<number>;
  onDoorClick: () => void;
}

function createHouseSignTexture(profile: CoupleProfile, mood: LightingMood): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 176;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = mood === 'night' ? '#5e496e' : '#f4c5cf';
  ctx.fillRect(0, 0, 768, 176);

  ctx.fillStyle = mood === 'night' ? '#433454' : '#fffaf5';
  ctx.beginPath();
  ctx.roundRect(12, 12, 744, 152, 34);
  ctx.fill();

  ctx.strokeStyle = mood === 'night' ? '#ffdfb8' : '#efaebe';
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.fillStyle = mood === 'night' ? '#fff4e6' : '#6c4b4e';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 44px "Mali", "Prompt", sans-serif';
  ctx.fillText(`♥  บ้านความทรงจำ ${profile.nameA} & ${profile.nameB}  ♥`, 384, 72, 680);

  ctx.fillStyle = mood === 'night' ? '#f9c7d6' : '#d6748c';
  ctx.font = '600 24px "Quicksand", "Prompt", sans-serif';
  ctx.fillText(profile.galleryTitle || 'Welcome Home', 384, 126, 660);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDoormatTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#dfb58c';
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = '#c8976a';
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, 476, 220);

  ctx.fillStyle = '#734d3d';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 54px "Mali", "Prompt", sans-serif';
  ctx.fillText('Welcome Home', 256, 108);
  ctx.fillStyle = '#e06c88';
  ctx.font = '700 42px sans-serif';
  ctx.fillText('♥  ♥  ♥', 256, 178);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function easeOutCubic(x: number): number {
  return 1 - Math.pow(1 - x, 3);
}

/** Adorable 3D Pastel Cottage Front Wall & Double Hinged Doors that swing open on Enter */
export function CottageEntranceDoor({
  profile,
  mood,
  entranceStage,
  entranceElapsedRef,
  onDoorClick,
}: CottageEntranceDoorProps) {
  const rootRef = useRef<THREE.Group>(null);
  const leftDoorPivotRef = useRef<THREE.Group>(null);
  const rightDoorPivotRef = useRef<THREE.Group>(null);
  const baseOpacityMap = useRef<WeakMap<THREE.Material, number>>(new WeakMap());
  const [doorHovered, setDoorHovered] = useState(false);

  useEffect(() => {
    document.body.style.cursor = doorHovered && entranceStage === 'welcome' ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [doorHovered, entranceStage]);

  const signTex = useMemo(() => createHouseSignTexture(profile, mood), [profile, mood]);
  const matTex = useMemo(() => createDoormatTexture(), []);

  useEffect(() => {
    return () => {
      signTex.dispose();
    };
  }, [signTex]);

  useEffect(() => {
    return () => {
      matTex.dispose();
    };
  }, [matTex]);

  useFrame(() => {
    if (!rootRef.current || !leftDoorPivotRef.current || !rightDoorPivotRef.current) return;

    if (entranceStage === 'welcome') {
      leftDoorPivotRef.current.rotation.y = 0;
      rightDoorPivotRef.current.rotation.y = 0;
      rootRef.current.position.y = 0;
      rootRef.current.visible = true;
      return;
    }

    const t = entranceElapsedRef.current;

    // 0.0s -> 1.15s: Double French cottage doors gracefully swing inward!
    const doorProgress = easeOutCubic(THREE.MathUtils.clamp(t / 1.15, 0, 1));
    const maxAngle = Math.PI * 0.62;
    leftDoorPivotRef.current.rotation.y = -doorProgress * maxAngle;
    rightDoorPivotRef.current.rotation.y = doorProgress * maxAngle;

    // 1.55s -> 2.45s: Once camera has stepped inside the house, gently dissolve front facade away
    const fadeProgress = THREE.MathUtils.clamp((t - 1.55) / 0.85, 0, 1);
    const fadeAlpha = 1 - easeOutCubic(fadeProgress);

    rootRef.current.visible = fadeAlpha > 0.01;
    rootRef.current.position.y = fadeProgress * 0.35;

    rootRef.current.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (!baseOpacityMap.current.has(m)) {
            baseOpacityMap.current.set(m, m.opacity ?? 1);
          }
          const baseOp = baseOpacityMap.current.get(m) ?? 1;
          if (fadeProgress > 0) {
            m.transparent = true;
            m.opacity = baseOp * fadeAlpha;
            m.depthWrite = fadeAlpha > 0.85;
          }
        });
      }
    });
  });

  if (entranceStage === 'inside') return null;

  const wallColor = mood === 'night' ? '#f4e0d8' : '#fcece6';
  const trimColor = '#fff9f2';
  const doorColor = '#f5bfc9';
  const doorInnerColor = '#fae1e6';
  const lanternGlow = mood === 'night' ? 3.0 : mood === 'sunset' ? 1.85 : 0.9;
  const windowGlow = mood === 'night' ? 1.35 : mood === 'sunset' ? 0.8 : 0.25;

  return (
    <group ref={rootRef}>
      {/* Soft Warm Porch Fill Light (illuminates the pastel cottage front & door while outside) */}
      <pointLight
        position={[0, 3.6, 7.4]}
        intensity={mood === 'night' ? 4.2 : mood === 'sunset' ? 2.2 : 1.4}
        distance={14}
        decay={1.5}
        color="#ffe2bf"
      />

      {/* ================= FRONT COTTAGE FACADE WALL (Z = +4.22) ================= */}
      {/* Left Wall Section (x in [-5.30, -1.06]) */}
      <mesh position={[-3.18, 2.3, 4.22]} castShadow receiveShadow>
        <boxGeometry args={[4.24, 4.6, 0.26]} />
        <meshStandardMaterial color={wallColor} roughness={0.86} />
      </mesh>
      {/* Right Wall Section (x in [+1.06, +5.30]) */}
      <mesh position={[3.18, 2.3, 4.22]} castShadow receiveShadow>
        <boxGeometry args={[4.24, 4.6, 0.26]} />
        <meshStandardMaterial color={wallColor} roughness={0.86} />
      </mesh>
      {/* Header Wall Above Doorway (x in [-1.06, +1.06], y in [2.76, 4.60]) */}
      <mesh position={[0, 3.68, 4.22]} castShadow receiveShadow>
        <boxGeometry args={[2.12, 1.84, 0.26]} />
        <meshStandardMaterial color={wallColor} roughness={0.86} />
      </mesh>

      {/* Exterior Lower Cream Base Wainscot Band */}
      <mesh position={[-3.18, 0.52, 4.36]} receiveShadow>
        <boxGeometry args={[4.24, 1.0, 0.04]} />
        <meshStandardMaterial color="#fff4ea" roughness={0.82} />
      </mesh>
      <mesh position={[3.18, 0.52, 4.36]} receiveShadow>
        <boxGeometry args={[4.24, 1.0, 0.04]} />
        <meshStandardMaterial color="#fff4ea" roughness={0.82} />
      </mesh>

      {/* Cute Scalloped Top Roofline Trim Molding */}
      <mesh position={[0, 4.58, 4.38]} castShadow>
        <boxGeometry args={[10.8, 0.2, 0.36]} />
        <meshStandardMaterial color="#e8b896" roughness={0.68} />
      </mesh>
      <mesh position={[0, 4.42, 4.39]}>
        <boxGeometry args={[10.68, 0.12, 0.12]} />
        <meshStandardMaterial color={trimColor} roughness={0.65} />
      </mesh>

      {/* ================= DOORWAY CASING & STRIPED PASTEL AWNING ================= */}
      <mesh position={[-1.1, 1.4, 4.32]} castShadow>
        <boxGeometry args={[0.14, 2.78, 0.32]} />
        <meshStandardMaterial color={trimColor} roughness={0.6} />
      </mesh>
      <mesh position={[1.1, 1.4, 4.32]} castShadow>
        <boxGeometry args={[0.14, 2.78, 0.32]} />
        <meshStandardMaterial color={trimColor} roughness={0.6} />
      </mesh>
      <mesh position={[0, 2.82, 4.32]} castShadow>
        <boxGeometry args={[2.38, 0.16, 0.34]} />
        <meshStandardMaterial color={trimColor} roughness={0.6} />
      </mesh>

      {/* Striped Cute Cafe/Cottage Canopy Awning Above Door */}
      <group position={[0, 3.12, 4.72]} rotation={[0.32, 0, 0]}>
        {[-1.1, -0.66, -0.22, 0.22, 0.66, 1.1].map((sx, idx) => (
          <mesh key={idx} position={[sx, 0, 0]} castShadow>
            <boxGeometry args={[0.44, 0.08, 0.92]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#f6b8c6' : '#fff8f0'}
              roughness={0.75}
            />
          </mesh>
        ))}
        {/* Cute scalloped front valance */}
        {[-1.1, -0.66, -0.22, 0.22, 0.66, 1.1].map((sx, idx) => (
          <mesh key={idx} position={[sx, -0.07, 0.45]}>
            <cylinderGeometry args={[0.21, 0.21, 0.04, 14, 1, false, 0, Math.PI]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#f6b8c6' : '#fff8f0'}
              roughness={0.75}
            />
          </mesh>
        ))}
      </group>

      {/* House Nameplate Plaque above Awning */}
      <group position={[0, 3.86, 4.38]}>
        <mesh castShadow>
          <boxGeometry args={[3.05, 0.68, 0.06]} />
          <meshStandardMaterial color={mood === 'night' ? '#5e496e' : '#f4c5cf'} roughness={0.65} />
        </mesh>
        <mesh position={[0, 0, 0.035]}>
          <planeGeometry args={[2.98, 0.62]} />
          <meshStandardMaterial key={signTex.uuid} map={signTex} color="#ffffff" roughness={0.45} />
        </mesh>
      </group>

      {/* ================= TWIN GLOWING PORCH LANTERNS ================= */}
      {[-1.56, 1.56].map((lx, idx) => (
        <group key={idx} position={[lx, 2.38, 4.44]}>
          <mesh position={[0, 0.08, -0.06]}>
            <boxGeometry args={[0.07, 0.14, 0.12]} />
            <meshStandardMaterial color="#e0be8a" metalness={0.45} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.12, 0.06]}>
            <coneGeometry args={[0.14, 0.1, 14]} />
            <meshStandardMaterial color="#d8a87e" roughness={0.6} />
          </mesh>
          <mesh position={[0, -0.02, 0.06]}>
            <cylinderGeometry args={[0.09, 0.075, 0.2, 14]} />
            <meshStandardMaterial
              color="#fff6d6"
              emissive="#ffd282"
              emissiveIntensity={lanternGlow}
              roughness={0.25}
            />
          </mesh>
          <pointLight
            position={[0, -0.04, 0.24]}
            intensity={mood === 'night' ? 3.5 : mood === 'sunset' ? 1.8 : 0.7}
            distance={6}
            decay={1.8}
            color="#ffd38c"
          />
        </group>
      ))}

      {/* ================= TWIN CUTE EXTERIOR WINDOWS WITH FLOWER BOXES ================= */}
      {[-3.35, 3.35].map((wx, idx) => (
        <group key={idx} position={[wx, 2.25, 4.36]}>
          {/* Window outer frame */}
          <mesh castShadow>
            <boxGeometry args={[1.48, 1.48, 0.08]} />
            <meshStandardMaterial color={trimColor} roughness={0.6} />
          </mesh>
          {/* Warm glowing interior window pane */}
          <mesh position={[0, 0, 0.044]}>
            <planeGeometry args={[1.28, 1.28]} />
            <meshStandardMaterial
              color="#ffe9c8"
              emissive="#ffd496"
              emissiveIntensity={windowGlow}
              roughness={0.25}
            />
          </mesh>
          {/* Cross mullions */}
          <mesh position={[0, 0, 0.055]}>
            <boxGeometry args={[0.06, 1.32, 0.03]} />
            <meshStandardMaterial color={trimColor} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0, 0.055]}>
            <boxGeometry args={[1.32, 0.06, 0.03]} />
            <meshStandardMaterial color={trimColor} roughness={0.6} />
          </mesh>
          {/* Cute pastel shutters */}
          <mesh position={[-0.92, 0, 0.02]} castShadow>
            <boxGeometry args={[0.34, 1.48, 0.05]} />
            <meshStandardMaterial color="#f5c6d0" roughness={0.7} />
          </mesh>
          <mesh position={[0.92, 0, 0.02]} castShadow>
            <boxGeometry args={[0.34, 1.48, 0.05]} />
            <meshStandardMaterial color="#f5c6d0" roughness={0.7} />
          </mesh>
          {/* Wooden Flower Box overflowing with pastel blossoms */}
          <mesh position={[0, -0.84, 0.14]} castShadow>
            <boxGeometry args={[1.54, 0.24, 0.28]} />
            <meshStandardMaterial color="#dfb38b" roughness={0.72} />
          </mesh>
          {[-0.52, -0.26, 0, 0.26, 0.52].map((fx, fIdx) => (
            <group key={fIdx} position={[fx, -0.66, 0.16]}>
              <mesh>
                <sphereGeometry args={[0.11, 10, 10]} />
                <meshStandardMaterial color={fIdx % 2 === 0 ? '#8ac297' : '#9ad0a4'} roughness={0.8} />
              </mesh>
              <mesh position={[0, 0.08, 0.03]}>
                <sphereGeometry args={[0.055, 10, 10]} />
                <meshStandardMaterial
                  color={['#ff9eb5', '#ffe08a', '#fff6ec', '#d4c3f5', '#ffb4a2'][fIdx]}
                  roughness={0.6}
                />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* ================= PORCH DOORMAT & MINI TOPIARY PLANTERS ================= */}
      <mesh position={[0, 0.04, 4.92]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[1.65, 0.82]} />
        <meshStandardMaterial map={matTex} roughness={0.95} />
      </mesh>
      {[-1.78, 1.78].map((px, idx) => (
        <group key={idx} position={[px, 0.025, 4.68]}>
          <mesh position={[0, 0.18, 0]} castShadow>
            <cylinderGeometry args={[0.2, 0.15, 0.36, 16]} />
            <meshStandardMaterial color="#fff4ea" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.48, 0]} castShadow>
            <sphereGeometry args={[0.24, 16, 14]} />
            <meshStandardMaterial color="#8bc296" roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.74, 0]} castShadow>
            <sphereGeometry args={[0.15, 14, 12]} />
            <meshStandardMaterial color="#9cd1a5" roughness={0.78} />
          </mesh>
        </group>
      ))}

      {/* ================= HINGED DOUBLE PASTEL COTTAGE DOORS (Clickable to enter!) ================= */}
      {/* LEFT DOOR (hinged at x = -1.03, swings inward!) */}
      <group
        ref={leftDoorPivotRef}
        position={[-1.03, 0.04, 4.22]}
        onPointerOver={(e) => {
          if (entranceStage !== 'welcome') return;
          e.stopPropagation();
          setDoorHovered(true);
        }}
        onPointerOut={() => setDoorHovered(false)}
        onClick={(e) => {
          if (entranceStage !== 'welcome') return;
          e.stopPropagation();
          onDoorClick();
        }}
      >
        <group position={[0.515, 1.34, 0]}>
          {/* Solid lower & frame door body */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.03, 2.68, 0.1]} />
            <meshStandardMaterial color={doorColor} roughness={0.6} />
          </mesh>
          {/* Decorative lower panel molding */}
          <mesh position={[0, -0.66, 0.056]}>
            <boxGeometry args={[0.74, 0.96, 0.025]} />
            <meshStandardMaterial color={doorInnerColor} roughness={0.65} />
          </mesh>
          {/* Upper translucent French door glass pane */}
          <mesh position={[0, 0.56, 0.052]}>
            <boxGeometry args={[0.72, 1.06, 0.02]} />
            <meshStandardMaterial
              color="#fff6e6"
              emissive="#ffe0b2"
              emissiveIntensity={mood === 'night' ? 0.55 : 0.18}
              transparent
              opacity={0.72}
              roughness={0.2}
            />
          </mesh>
          {/* Cute window grid bars on door */}
          <mesh position={[0, 0.56, 0.065]}>
            <boxGeometry args={[0.045, 1.06, 0.02]} />
            <meshStandardMaterial color={trimColor} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.56, 0.065]}>
            <boxGeometry args={[0.72, 0.045, 0.02]} />
            <meshStandardMaterial color={trimColor} roughness={0.6} />
          </mesh>
          {/* Brass doorknob */}
          <mesh position={[0.37, -0.05, 0.085]} castShadow>
            <sphereGeometry args={[0.052, 14, 14]} />
            <meshStandardMaterial color="#ebd092" metalness={0.55} roughness={0.28} />
          </mesh>
          {/* Cute Pastel Flower Wreath hanging on the left door */}
          <group position={[0, 0.56, 0.09]}>
            <mesh>
              <torusGeometry args={[0.22, 0.052, 10, 22]} />
              <meshStandardMaterial color="#8dc498" roughness={0.8} />
            </mesh>
            {[0, 1.05, 2.1, 3.14, 4.2, 5.24].map((ang, i) => (
              <mesh key={i} position={[Math.cos(ang) * 0.22, Math.sin(ang) * 0.22, 0.045]}>
                <sphereGeometry args={[0.045, 10, 10]} />
                <meshStandardMaterial
                  color={['#ff9eb5', '#fff4cc', '#ffd1dc', '#d7c4f7', '#ffb4a2', '#fff7ee'][i]}
                  roughness={0.6}
                />
              </mesh>
            ))}
          </group>
        </group>
      </group>

      {/* RIGHT DOOR (hinged at x = +1.03, swings inward!) */}
      <group
        ref={rightDoorPivotRef}
        position={[1.03, 0.04, 4.22]}
        onPointerOver={(e) => {
          if (entranceStage !== 'welcome') return;
          e.stopPropagation();
          setDoorHovered(true);
        }}
        onPointerOut={() => setDoorHovered(false)}
        onClick={(e) => {
          if (entranceStage !== 'welcome') return;
          e.stopPropagation();
          onDoorClick();
        }}
      >
        <group position={[-0.515, 1.34, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.03, 2.68, 0.1]} />
            <meshStandardMaterial color={doorColor} roughness={0.6} />
          </mesh>
          <mesh position={[0, -0.66, 0.056]}>
            <boxGeometry args={[0.74, 0.96, 0.025]} />
            <meshStandardMaterial color={doorInnerColor} roughness={0.65} />
          </mesh>
          <mesh position={[0, 0.56, 0.052]}>
            <boxGeometry args={[0.72, 1.06, 0.02]} />
            <meshStandardMaterial
              color="#fff6e6"
              emissive="#ffe0b2"
              emissiveIntensity={mood === 'night' ? 0.55 : 0.18}
              transparent
              opacity={0.72}
              roughness={0.2}
            />
          </mesh>
          <mesh position={[0, 0.56, 0.065]}>
            <boxGeometry args={[0.045, 1.06, 0.02]} />
            <meshStandardMaterial color={trimColor} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.56, 0.065]}>
            <boxGeometry args={[0.72, 0.045, 0.02]} />
            <meshStandardMaterial color={trimColor} roughness={0.6} />
          </mesh>
          {/* Brass doorknob */}
          <mesh position={[-0.37, -0.05, 0.085]} castShadow>
            <sphereGeometry args={[0.052, 14, 14]} />
            <meshStandardMaterial color="#ebd092" metalness={0.55} roughness={0.28} />
          </mesh>
          {/* Cute Pastel Ribbon Bow Accent on right door */}
          <group position={[0, 0.56, 0.09]}>
            <mesh>
              <torusGeometry args={[0.22, 0.052, 10, 22]} />
              <meshStandardMaterial color="#8dc498" roughness={0.8} />
            </mesh>
            {[0.5, 1.55, 2.6, 3.65, 4.7, 5.75].map((ang, i) => (
              <mesh key={i} position={[Math.cos(ang) * 0.22, Math.sin(ang) * 0.22, 0.045]}>
                <sphereGeometry args={[0.045, 10, 10]} />
                <meshStandardMaterial
                  color={['#ffe08a', '#ff9eb5', '#fff7ee', '#ffb4a2', '#d7c4f7', '#ffd1dc'][i]}
                  roughness={0.6}
                />
              </mesh>
            ))}
          </group>
        </group>
      </group>
    </group>
  );
}
