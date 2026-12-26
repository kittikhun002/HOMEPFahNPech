import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { LightingMood, PhotoItem } from '../../types/gallery';
import { FRAME_STYLE_PALETTE, type FrameSlotLayout } from '../../data/frameLayouts';

interface PhotoFrame3DProps {
  photo: PhotoItem;
  layout: FrameSlotLayout;
  isSelected: boolean;
  mood: LightingMood;
  onSelect: (photo: PhotoItem) => void;
}

interface LoadedPhotoInfo {
  texture: THREE.Texture;
  fittedW: number;
  fittedH: number;
}

/**
 * Loads an image URL into a crisp Three.js Texture AND computes a museum-balanced
 * frame size matching the photo's natural aspect ratio (landscape, 3:4 portrait, or 9:16 portrait),
 * using upper-biased cover crop for portraits so faces/heads are never clipped!
 */
function useSmartPhotoTexture(
  imageUrl: string,
  baseW: number,
  baseH: number,
  isPolaroid: boolean
): LoadedPhotoInfo | null {
  const [info, setInfo] = useState<LoadedPhotoInfo | null>(null);

  useEffect(() => {
    let active = true;
    let currentTex: THREE.CanvasTexture | null = null;

    const img = new Image();
    if (!imageUrl.startsWith('data:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      if (!active) return;
      const imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight);

      // Compute balanced 3D inner frame dimensions that respect photo orientation
      let fittedW = baseW;
      let fittedH = baseH;
      if (!isPolaroid) {
        const maxArea = baseW * baseH;
        const clampedAspect = THREE.MathUtils.clamp(imgAspect, 0.64, 1.45);
        fittedW = Math.sqrt(maxArea * clampedAspect);
        fittedH = fittedW / clampedAspect;
        // Clamp to safe wall spacing bounds so neighboring frames never collide
        const maxW = Math.max(baseW, 1.56);
        const maxH = Math.max(baseH, 1.52);
        const shrink = Math.min(1, maxW / fittedW, maxH / fittedH);
        fittedW *= shrink;
        fittedH *= shrink;
      }

      const targetAspect = fittedW / fittedH;
      const canvas = document.createElement('canvas');
      const outW = 820;
      const outH = Math.max(280, Math.round(outW / targetAspect));
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      let sx = 0;
      let sy = 0;
      let sw = img.naturalWidth;
      let sh = img.naturalHeight;

      if (imgAspect > targetAspect) {
        // Wider than frame: crop horizontally centered
        sw = img.naturalHeight * targetAspect;
        sx = (img.naturalWidth - sw) / 2;
      } else {
        // Taller than frame: upper-biased vertical crop (26% from top) to preserve couple's faces!
        sh = img.naturalWidth / targetAspect;
        sy = (img.naturalHeight - sh) * 0.26;
      }

      ctx.fillStyle = '#fff9f2';
      ctx.fillRect(0, 0, outW, outH);
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      tex.needsUpdate = true;
      currentTex = tex;
      setInfo({ texture: tex, fittedW, fittedH });
    };
    img.src = imageUrl;

    return () => {
      active = false;
      if (currentTex) {
        currentTex.dispose();
      }
    };
  }, [imageUrl, baseW, baseH, isPolaroid]);

  return info;
}

export function PhotoFrame3D({
  photo,
  layout,
  isSelected,
  mood,
  onSelect,
}: PhotoFrame3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const isPolaroid = Boolean(layout.isPolaroid);
  const [baseW, baseH] = layout.size;
  const loaded = useSmartPhotoTexture(photo.imageUrl, baseW, baseH, isPolaroid);

  const photoW = loaded?.fittedW ?? baseW;
  const photoH = loaded?.fittedH ?? baseH;
  const texture = loaded?.texture ?? null;

  const palette = FRAME_STYLE_PALETTE[photo.frameStyle] ?? FRAME_STYLE_PALETTE.blush;

  const matPadX = isPolaroid ? 0.065 : 0.088;
  const matPadTop = isPolaroid ? 0.065 : 0.088;
  const matPadBottom = isPolaroid ? 0.19 : 0.088;
  const frameBorder = isPolaroid ? 0.025 : 0.072;

  const matW = photoW + matPadX * 2;
  const matH = photoH + matPadTop + matPadBottom;
  const outerW = matW + frameBorder * 2;
  const outerH = matH + frameBorder * 2;
  const photoOffsetY = (matPadBottom - matPadTop) / 2;

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  const targetScaleVec = useMemo(() => new THREE.Vector3(1, 1, 1), []);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const s = isSelected ? 1.04 : hovered ? 1.045 : 1.0;
    targetScaleVec.set(s, s, s);
    groupRef.current.scale.lerp(targetScaleVec, Math.min(1, delta * 9));
  });

  const sconceGlow = mood === 'night' ? 3.0 : mood === 'sunset' ? 1.5 : 0.7;

  return (
    <group position={layout.position} rotation={layout.rotation}>
      {/* Gallery Picture Light Sconce mounted above frame */}
      {layout.hasSconce && (
        <group position={[0, outerH / 2 + 0.17, 0.02]}>
          <mesh position={[0, 0, 0.015]} castShadow>
            <boxGeometry args={[0.14, 0.07, 0.03]} />
            <meshStandardMaterial color="#e6c38d" metalness={0.5} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.02, 0.11]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.013, 0.013, 0.19, 8]} />
            <meshStandardMaterial color="#e6c38d" metalness={0.5} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.01, 0.2]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.028, 0.028, Math.min(0.62, photoW * 0.5), 14]} />
            <meshStandardMaterial color="#ebd09e" metalness={0.45} roughness={0.35} />
          </mesh>
          <mesh position={[0, -0.012, 0.2]}>
            <boxGeometry args={[Math.min(0.56, photoW * 0.45), 0.012, 0.02]} />
            <meshStandardMaterial
              color="#fff6db"
              emissive="#ffd692"
              emissiveIntensity={sconceGlow}
            />
          </mesh>
        </group>
      )}

      {/* Interactive Frame Assembly */}
      <group
        ref={groupRef}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(photo);
        }}
      >
        {/* Outer Frame Box */}
        <mesh position={[0, 0, 0.032]} castShadow receiveShadow>
          <boxGeometry args={[outerW, outerH, 0.064]} />
          <meshStandardMaterial
            color={isPolaroid ? '#fffdf9' : palette.outer}
            roughness={isPolaroid ? 0.65 : 0.48}
            metalness={photo.frameStyle === 'gold' ? 0.35 : 0.05}
            emissive={hovered || isSelected ? palette.outer : '#000000'}
            emissiveIntensity={hovered ? 0.22 : isSelected ? 0.14 : 0}
          />
        </mesh>

        {/* Inner Decorative Trim Rim */}
        {!isPolaroid && (
          <mesh position={[0, 0, 0.058]}>
            <boxGeometry args={[matW + 0.026, matH + 0.026, 0.022]} />
            <meshStandardMaterial color={palette.accent} roughness={0.55} />
          </mesh>
        )}

        {/* Creamy Mat Board */}
        <mesh position={[0, 0, 0.066]} receiveShadow>
          <planeGeometry args={[matW, matH]} />
          <meshStandardMaterial color={palette.mat} roughness={0.88} />
        </mesh>

        {/* Photo Artwork Surface (warmly illuminated by overhead sconce in Night mode) */}
        <mesh position={[0, photoOffsetY, 0.071]}>
          <planeGeometry args={[photoW, photoH]} />
          {texture ? (
            <meshStandardMaterial
              key={`${texture.uuid}-${mood}`}
              map={texture}
              emissiveMap={mood === 'night' ? texture : null}
              emissive={mood === 'night' ? '#ffe5c4' : '#000000'}
              emissiveIntensity={mood === 'night' ? 0.26 : 0}
              color="#ffffff"
              roughness={0.38}
              metalness={0.02}
            />
          ) : (
            <meshStandardMaterial key="placeholder" color="#f8e8e2" roughness={0.8} />
          )}
        </mesh>

        {/* Cute Pastel Washi Tape on Top of Polaroid Frames */}
        {isPolaroid && (
          <mesh position={[0, outerH / 2 - 0.01, 0.072]} rotation={[0, 0, 0.08]}>
            <boxGeometry args={[0.24, 0.065, 0.008]} />
            <meshStandardMaterial
              color={palette.outer}
              transparent
              opacity={0.82}
              roughness={0.75}
            />
          </mesh>
        )}

        {/* Hover / Selected Soft Highlight Halo Ring */}
        {(hovered || isSelected) && (
          <mesh position={[0, 0, 0.004]}>
            <planeGeometry args={[outerW + 0.12, outerH + 0.12]} />
            <meshBasicMaterial
              color={isSelected ? '#ff9eb5' : '#ffe2b8'}
              transparent
              opacity={isSelected ? 0.32 : 0.25}
              depthWrite={false}
            />
          </mesh>
        )}

        {/* Little Cute Pastel Corner Heart Pin on Favorited Photos */}
        {photo.hearts > 0 && (
          <mesh position={[outerW / 2 - 0.07, -outerH / 2 + 0.07, 0.082]}>
            <sphereGeometry args={[0.042, 12, 12]} />
            <meshStandardMaterial
              color="#ff85a1"
              emissive="#ff7096"
              emissiveIntensity={hovered ? 0.8 : 0.3}
              roughness={0.3}
            />
          </mesh>
        )}
      </group>
    </group>
  );
}
