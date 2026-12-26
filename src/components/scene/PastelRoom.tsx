import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CoupleProfile, LightingMood } from '../../types/gallery';
import { getRoomTheme } from '../../data/frameLayouts';

interface PastelRoomProps {
  profile: CoupleProfile;
  mood: LightingMood;
  roomIndex: number;
}

function createWoodFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f3dfc9';
  ctx.fillRect(0, 0, 512, 512);

  const plankCount = 8;
  const plankH = 512 / plankCount;
  const palette = ['#f5e4d2', '#efd8be', '#f2dec8', '#ead1b6', '#f4e1cc'];

  for (let i = 0; i < plankCount; i++) {
    const y = i * plankH;
    const offset = (i % 2) * 160;
    for (let seg = -1; seg < 3; seg++) {
      const x = seg * 256 + offset;
      ctx.fillStyle = palette[(i * 3 + seg + 10) % palette.length];
      ctx.fillRect(x, y, 255, plankH - 1.5);

      // Subtle warm wood grain
      ctx.strokeStyle = 'rgba(182, 138, 102, 0.14)';
      ctx.lineWidth = 1;
      for (let g = 0; g < 6; g++) {
        ctx.beginPath();
        const gy = y + 8 + g * 9;
        ctx.moveTo(x, gy);
        ctx.bezierCurveTo(x + 80, gy + 2, x + 170, gy - 2, x + 254, gy);
        ctx.stroke();
      }
    }
    // Plank seam
    ctx.fillStyle = 'rgba(176, 134, 100, 0.22)';
    ctx.fillRect(0, y + plankH - 1.5, 512, 1.5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.5, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWallpaperTexture(baseColor: string, stripeColor: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 256, 256);

  // Soft pastel vertical stripes
  ctx.fillStyle = stripeColor;
  for (let x = 0; x < 256; x += 32) {
    ctx.fillRect(x, 0, 14, 256);
  }

  // Tiny delicate cream dots
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  for (let x = 23; x < 256; x += 32) {
    for (let y = 16; y < 256; y += 32) {
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 2.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRugTexture(edgeColor = '#f8d5da'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 512, 512);

  // Outer scalloped edge
  ctx.fillStyle = edgeColor;
  ctx.beginPath();
  ctx.roundRect(14, 14, 484, 484, 130);
  ctx.fill();

  // Inner cream woven field
  ctx.fillStyle = '#fff6ee';
  ctx.beginPath();
  ctx.roundRect(38, 38, 436, 436, 112);
  ctx.fill();

  // Subtle dashed stitch line
  ctx.strokeStyle = '#f1b8c3';
  ctx.lineWidth = 4;
  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.roundRect(54, 54, 404, 404, 98);
  ctx.stroke();
  ctx.setLineDash([]);

  // Subtle woven fibers
  ctx.strokeStyle = 'rgba(220, 185, 175, 0.14)';
  ctx.lineWidth = 2;
  for (let y = 66; y < 446; y += 12) {
    ctx.beginPath();
    ctx.moveTo(64, y);
    ctx.lineTo(448, y);
    ctx.stroke();
  }

  // Cute tiny center heart motif
  ctx.fillStyle = '#f7c5cf';
  const cx = 256;
  const cy = 258;
  const s = 26;
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.4);
  ctx.bezierCurveTo(cx - s, cy - s * 0.4, cx - s * 0.6, cy - s * 1.1, cx, cy - s * 0.4);
  ctx.bezierCurveTo(cx + s * 0.6, cy - s * 1.1, cx + s, cy - s * 0.4, cx, cy + s * 0.4);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWallHeaderTexture(
  title: string,
  names: string,
  mood: LightingMood,
  plaqueTrim: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 220;
  const ctx = canvas.getContext('2d')!;

  // Fill entire canvas with plaque backing color so rounded corners never appear black
  ctx.fillStyle = mood === 'night' ? '#6b537a' : plaqueTrim;
  ctx.fillRect(0, 0, 1024, 220);

  // Soft pastel inner plaque background
  ctx.fillStyle = mood === 'night' ? '#4a3a5c' : '#fffaf5';
  ctx.beginPath();
  ctx.roundRect(14, 14, 996, 192, 42);
  ctx.fill();

  ctx.strokeStyle = mood === 'night' ? '#ffdfb8' : '#f0b6c2';
  ctx.lineWidth = 7;
  ctx.stroke();

  // Inner dashed detail
  ctx.strokeStyle = mood === 'night' ? 'rgba(255,226,204,0.45)' : 'rgba(241, 184, 194, 0.55)';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.roundRect(28, 28, 968, 164, 32);
  ctx.stroke();
  ctx.setLineDash([]);

  // Title text
  ctx.fillStyle = mood === 'night' ? '#fff2e8' : '#735151';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 54px "Mali", "Prompt", sans-serif';
  const safeTitle = title.trim() || 'Our Memory Gallery';
  ctx.fillText(`✿  ${safeTitle}  ✿`, 512, 86, 900);

  // Names subtitle
  ctx.fillStyle = mood === 'night' ? '#f9bfd0' : '#d67d90';
  ctx.font = '600 32px "Prompt", "Quicksand", sans-serif';
  ctx.fillText(`♥  ${names}  ♥`, 512, 154, 880);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSunbeamTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, 'rgba(255, 250, 224, 0.65)');
  grad.addColorStop(0.55, 'rgba(255, 244, 205, 0.25)');
  grad.addColorStop(1, 'rgba(255, 240, 200, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Soft vertical edge feathering
  ctx.globalCompositeOperation = 'destination-in';
  const vGrad = ctx.createLinearGradient(0, 0, 0, 256);
  vGrad.addColorStop(0, 'rgba(0,0,0,0)');
  vGrad.addColorStop(0.22, 'rgba(0,0,0,1)');
  vGrad.addColorStop(0.78, 'rgba(0,0,0,1)');
  vGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Cute fairy light strand hanging in a gentle catenary arc */
function FairyLightStrand({
  start,
  end,
  sag = 0.45,
  bulbCount = 13,
  mood,
  withBunting = false,
}: {
  start: [number, number, number];
  end: [number, number, number];
  sag?: number;
  bulbCount?: number;
  mood: LightingMood;
  withBunting?: boolean;
}) {
  const { curveGeo, bulbs, flags } = useMemo(() => {
    const s = new THREE.Vector3(...start);
    const e = new THREE.Vector3(...end);
    const pts: THREE.Vector3[] = [];
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const p = new THREE.Vector3().lerpVectors(s, e, t);
      p.y -= Math.sin(t * Math.PI) * sag;
      pts.push(p);
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const geo = new THREE.TubeGeometry(curve, 32, 0.012, 6, false);

    const bulbList: THREE.Vector3[] = [];
    for (let i = 1; i <= bulbCount; i++) {
      const t = i / (bulbCount + 1);
      const pos = curve.getPoint(t);
      pos.y -= 0.04;
      bulbList.push(pos);
    }

    const flagList: { pos: THREE.Vector3; rotY: number; color: string }[] = [];
    if (withBunting) {
      const flagColors = ['#f8c6d0', '#fce3b4', '#c5e6d3', '#d8cdf2', '#ffd6c2'];
      const dir = new THREE.Vector3().subVectors(e, s);
      const rotY = Math.atan2(dir.x, dir.z) + Math.PI / 2;
      for (let i = 1; i < bulbCount; i++) {
        const t = (i + 0.5) / (bulbCount + 1);
        const pos = curve.getPoint(t);
        pos.y -= 0.095;
        flagList.push({ pos, rotY, color: flagColors[i % flagColors.length] });
      }
    }

    return { curveGeo: geo, bulbs: bulbList, flags: flagList };
  }, [start, end, sag, bulbCount, withBunting]);

  useEffect(() => {
    return () => {
      curveGeo.dispose();
    };
  }, [curveGeo]);

  const emissiveStrength = mood === 'night' ? 3.2 : mood === 'sunset' ? 1.7 : 0.9;

  return (
    <group>
      <mesh geometry={curveGeo}>
        <meshStandardMaterial color="#c9b4a8" roughness={0.8} />
      </mesh>
      {bulbs.map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <sphereGeometry args={[0.044, 10, 10]} />
          <meshStandardMaterial
            color="#fff7d6"
            emissive={idx % 2 === 0 ? '#ffd884' : '#ffcaa6'}
            emissiveIntensity={emissiveStrength}
            roughness={0.2}
          />
        </mesh>
      ))}
      {flags.map((f, idx) => (
        <mesh key={idx} position={f.pos} rotation={[0, f.rotY, Math.PI]}>
          <coneGeometry args={[0.085, 0.16, 3]} />
          <meshStandardMaterial color={f.color} roughness={0.85} />
        </mesh>
      ))}
    </group>
  );
}

/** Fluffy 3D cloud drifting outside the arched window */
function OutsideClouds({ mood }: { mood: LightingMood }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.children.forEach((child, idx) => {
      child.position.z = ((t * (0.14 + idx * 0.04) + idx * 2.2) % 6.2) - 3.1;
      child.position.y = 2.6 + idx * 0.35 + Math.sin(t * 0.7 + idx) * 0.08;
    });
  });

  const cloudColor = mood === 'night' ? '#7a75a6' : mood === 'sunset' ? '#ffd9cc' : '#ffffff';

  return (
    <group ref={groupRef} position={[-6.4, 0, 0]}>
      {[0, 1, 2].map((i) => (
        <group key={i} scale={0.75 + i * 0.14}>
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[0.35, 14, 14]} />
            <meshStandardMaterial color={cloudColor} roughness={0.95} />
          </mesh>
          <mesh position={[0.06, 0.08, 0.28]}>
            <sphereGeometry args={[0.28, 12, 12]} />
            <meshStandardMaterial color={cloudColor} roughness={0.95} />
          </mesh>
          <mesh position={[-0.04, 0.04, -0.28]}>
            <sphereGeometry args={[0.26, 12, 12]} />
            <meshStandardMaterial color={cloudColor} roughness={0.95} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function PastelRoom({ profile, mood, roomIndex }: PastelRoomProps) {
  const roomTheme = getRoomTheme(roomIndex);

  const floorTex = useMemo(() => createWoodFloorTexture(), []);
  const backWallTex = useMemo(
    () => createWallpaperTexture(roomTheme.backWallBase, roomTheme.backWallStripe),
    [roomTheme.backWallBase, roomTheme.backWallStripe]
  );
  const sideWallTex = useMemo(
    () => createWallpaperTexture(roomTheme.sideWallBase, roomTheme.sideWallStripe),
    [roomTheme.sideWallBase, roomTheme.sideWallStripe]
  );
  const rugTex = useMemo(() => createRugTexture(roomTheme.rugEdge), [roomTheme.rugEdge]);
  const sunbeamTex = useMemo(() => createSunbeamTexture(), []);

  const headerTex = useMemo(
    () =>
      createWallHeaderTexture(
        profile.galleryTitle,
        `${profile.nameA} & ${profile.nameB}  •  ${roomTheme.name}`,
        mood,
        roomTheme.plaqueTrim
      ),
    [profile.galleryTitle, profile.nameA, profile.nameB, roomTheme.name, mood, roomTheme.plaqueTrim]
  );

  useEffect(() => {
    return () => {
      floorTex.dispose();
      sunbeamTex.dispose();
    };
  }, [floorTex, sunbeamTex]);

  useEffect(() => {
    return () => {
      backWallTex.dispose();
      sideWallTex.dispose();
      rugTex.dispose();
    };
  }, [backWallTex, sideWallTex, rugTex]);

  useEffect(() => {
    return () => {
      headerTex.dispose();
    };
  }, [headerTex]);

  const trimColor = '#fff9f2';
  const wainscotColor = '#fff4ea';

  return (
    <group>
      {/* Floating Pastel Diorama Plinth Base */}
      <mesh position={[0, -0.24, 0]} receiveShadow>
        <boxGeometry args={[11.0, 0.44, 9.0]} />
        <meshStandardMaterial color="#e8cdb5" roughness={0.85} />
      </mesh>
      <mesh position={[0, -0.01, 0]} receiveShadow>
        <boxGeometry args={[10.7, 0.06, 8.7]} />
        <meshStandardMaterial color="#f8e5d8" roughness={0.85} />
      </mesh>
      {/* Cute subtle pastel trim ribbon around plinth edge */}
      <mesh position={[0, -0.24, 4.51]}>
        <boxGeometry args={[11.04, 0.09, 0.03]} />
        <meshStandardMaterial color="#f4c2cc" roughness={0.7} />
      </mesh>

      {/* Main Cozy Wood Plank Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]} receiveShadow>
        <planeGeometry args={[10.32, 8.32]} />
        <meshStandardMaterial map={floorTex} roughness={0.72} metalness={0.02} />
      </mesh>

      {/* Cozy Scalloped Pastel Rug in Center */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.036, 0.15]} receiveShadow>
        <planeGeometry args={[5.4, 4.4]} />
        <meshStandardMaterial key={rugTex.uuid} map={rugTex} color="#ffffff" transparent roughness={0.95} />
      </mesh>

      {/* ================= BACK WALL (Z = -4.16) ================= */}
      <group>
        {/* Main Back Wall */}
        <mesh position={[0, 2.3, -4.16]} receiveShadow castShadow>
          <boxGeometry args={[10.56, 4.6, 0.28]} />
          <meshStandardMaterial key={backWallTex.uuid} map={backWallTex} color="#ffffff" roughness={0.88} />
        </mesh>
        {/* Wainscoting Lower Panel */}
        <mesh position={[0, 0.65, -4.01]} receiveShadow>
          <boxGeometry args={[10.22, 1.24, 0.04]} />
          <meshStandardMaterial color={wainscotColor} roughness={0.8} />
        </mesh>
        {/* Wainscoting Decorative Rectangles */}
        {[-3.9, -2.6, -1.3, 0, 1.3, 2.6, 3.9].map((x, idx) => (
          <mesh key={idx} position={[x, 0.68, -3.985]}>
            <boxGeometry args={[0.96, 0.72, 0.02]} />
            <meshStandardMaterial color="#fffaf5" roughness={0.75} />
          </mesh>
        ))}
        {/* Chair Rail Molding */}
        <mesh position={[0, 1.27, -3.98]} castShadow>
          <boxGeometry args={[10.26, 0.08, 0.09]} />
          <meshStandardMaterial color={trimColor} roughness={0.65} />
        </mesh>
        {/* Baseboard */}
        <mesh position={[0, 0.12, -3.99]}>
          <boxGeometry args={[10.24, 0.22, 0.07]} />
          <meshStandardMaterial color={trimColor} roughness={0.7} />
        </mesh>
        {/* Crown Molding */}
        <mesh position={[0, 4.53, -3.98]}>
          <boxGeometry args={[10.58, 0.14, 0.11]} />
          <meshStandardMaterial color={trimColor} roughness={0.65} />
        </mesh>

        {/* Hero Gallery Title Plaque on Back Wall (sits cleanly below ceiling bunting) */}
        <group position={[0, 3.84, -3.99]}>
          <mesh castShadow>
            <boxGeometry args={[3.25, 0.64, 0.06]} />
            <meshStandardMaterial color={mood === 'night' ? '#574a78' : roomTheme.plaqueTrim} roughness={0.65} />
          </mesh>
          <mesh position={[0, 0, 0.032]}>
            <planeGeometry args={[3.2, 0.6]} />
            <meshStandardMaterial key={headerTex.uuid} map={headerTex} color="#ffffff" roughness={0.5} />
          </mesh>
        </group>
      </group>

      {/* ================= RIGHT WALL (X = +5.16) ================= */}
      <group>
        <mesh position={[5.16, 2.3, 0]} receiveShadow castShadow>
          <boxGeometry args={[0.28, 4.6, 8.6]} />
          <meshStandardMaterial key={sideWallTex.uuid} map={sideWallTex} color="#ffffff" roughness={0.88} />
        </mesh>
        {/* Wainscoting */}
        <mesh position={[5.01, 0.65, 0]} receiveShadow>
          <boxGeometry args={[0.04, 1.24, 8.22]} />
          <meshStandardMaterial color={wainscotColor} roughness={0.8} />
        </mesh>
        {[-3.0, -1.5, 0, 1.5, 3.0].map((z, idx) => (
          <mesh key={idx} position={[4.985, 0.68, z]}>
            <boxGeometry args={[0.02, 0.72, 1.12]} />
            <meshStandardMaterial color="#fffaf5" roughness={0.75} />
          </mesh>
        ))}
        {/* Chair Rail */}
        <mesh position={[4.98, 1.27, 0]} castShadow>
          <boxGeometry args={[0.09, 0.08, 8.26]} />
          <meshStandardMaterial color={trimColor} roughness={0.65} />
        </mesh>
        {/* Baseboard */}
        <mesh position={[4.99, 0.12, 0]}>
          <boxGeometry args={[0.07, 0.22, 8.24]} />
          <meshStandardMaterial color={trimColor} roughness={0.7} />
        </mesh>
        {/* Crown Molding */}
        <mesh position={[4.98, 4.53, 0]}>
          <boxGeometry args={[0.11, 0.14, 8.62]} />
          <meshStandardMaterial color={trimColor} roughness={0.65} />
        </mesh>
      </group>

      {/* ================= LEFT WALL (X = -5.16) WITH REAL WINDOW OPENING ================= */}
      <group>
        {/* Segment 1: Back section (z in [-4.30, -0.85]) */}
        <mesh position={[-5.16, 2.3, -2.575]} receiveShadow castShadow>
          <boxGeometry args={[0.28, 4.6, 3.45]} />
          <meshStandardMaterial key={`lw1-${sideWallTex.uuid}`} map={sideWallTex} color="#ffffff" roughness={0.88} />
        </mesh>
        {/* Segment 2: Front section (z in [+0.85, +4.30]) */}
        <mesh position={[-5.16, 2.3, 2.575]} receiveShadow castShadow>
          <boxGeometry args={[0.28, 4.6, 3.45]} />
          <meshStandardMaterial key={`lw2-${sideWallTex.uuid}`} map={sideWallTex} color="#ffffff" roughness={0.88} />
        </mesh>
        {/* Segment 3: Below window (z in [-0.85, +0.85], y in [0, 1.48]) */}
        <mesh position={[-5.16, 0.74, 0]} receiveShadow castShadow>
          <boxGeometry args={[0.28, 1.48, 1.7]} />
          <meshStandardMaterial key={`lw3-${sideWallTex.uuid}`} map={sideWallTex} color="#ffffff" roughness={0.88} />
        </mesh>
        {/* Segment 4: Above window (z in [-0.85, +0.85], y in [3.48, 4.6]) */}
        <mesh position={[-5.16, 4.04, 0]} receiveShadow castShadow>
          <boxGeometry args={[0.28, 1.12, 1.7]} />
          <meshStandardMaterial key={`lw4-${sideWallTex.uuid}`} map={sideWallTex} color="#ffffff" roughness={0.88} />
        </mesh>

        {/* Left Wall Wainscoting & Trim */}
        <mesh position={[-5.01, 0.65, 0]} receiveShadow>
          <boxGeometry args={[0.04, 1.24, 8.22]} />
          <meshStandardMaterial color={wainscotColor} roughness={0.8} />
        </mesh>
        {[-3.0, -1.5, 0, 1.5, 3.0].map((z, idx) => (
          <mesh key={idx} position={[-4.985, 0.68, z]}>
            <boxGeometry args={[0.02, 0.72, 1.12]} />
            <meshStandardMaterial color="#fffaf5" roughness={0.75} />
          </mesh>
        ))}
        <mesh position={[-4.98, 1.27, 0]} castShadow>
          <boxGeometry args={[0.09, 0.08, 8.26]} />
          <meshStandardMaterial color={trimColor} roughness={0.65} />
        </mesh>
        <mesh position={[-4.99, 0.12, 0]}>
          <boxGeometry args={[0.07, 0.22, 8.24]} />
          <meshStandardMaterial color={trimColor} roughness={0.7} />
        </mesh>
        <mesh position={[-4.98, 4.53, 0]}>
          <boxGeometry args={[0.11, 0.14, 8.62]} />
          <meshStandardMaterial color={trimColor} roughness={0.65} />
        </mesh>

        {/* Dreamy Window Frame, Sill, Mullions & Curtains */}
        <group position={[-5.02, 2.48, 0]}>
          {/* Outer frame casing */}
          <mesh position={[0.01, 0, -0.88]} castShadow>
            <boxGeometry args={[0.14, 2.12, 0.1]} />
            <meshStandardMaterial color={trimColor} roughness={0.6} />
          </mesh>
          <mesh position={[0.01, 0, 0.88]} castShadow>
            <boxGeometry args={[0.14, 2.12, 0.1]} />
            <meshStandardMaterial color={trimColor} roughness={0.6} />
          </mesh>
          <mesh position={[0.01, 1.04, 0]} castShadow>
            <boxGeometry args={[0.14, 0.1, 1.86]} />
            <meshStandardMaterial color={trimColor} roughness={0.6} />
          </mesh>
          {/* Deep wooden window sill */}
          <mesh position={[0.12, -1.03, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.38, 0.09, 2.04]} />
            <meshStandardMaterial color="#e8c3a2" roughness={0.65} />
          </mesh>
          {/* Window Cross Mullions */}
          <mesh position={[-0.08, 0, 0]}>
            <boxGeometry args={[0.05, 2.0, 0.055]} />
            <meshStandardMaterial color={trimColor} roughness={0.6} />
          </mesh>
          <mesh position={[-0.08, 0.05, 0]}>
            <boxGeometry args={[0.05, 0.055, 1.72]} />
            <meshStandardMaterial color={trimColor} roughness={0.6} />
          </mesh>
          {/* Curtain Rod */}
          <mesh position={[0.14, 1.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 2.42, 12]} />
            <meshStandardMaterial color="#d8a882" roughness={0.5} />
          </mesh>
          <mesh position={[0.14, 1.18, -1.24]}>
            <sphereGeometry args={[0.052, 12, 12]} />
            <meshStandardMaterial color="#f0c589" metalness={0.3} roughness={0.4} />
          </mesh>
          <mesh position={[0.14, 1.18, 1.24]}>
            <sphereGeometry args={[0.052, 12, 12]} />
            <meshStandardMaterial color="#f0c589" metalness={0.3} roughness={0.4} />
          </mesh>
          {/* Cute Pulled Pastel Curtains */}
          {[-0.95, 0.95].map((zOff, idx) => (
            <group key={idx} position={[0.13, 0.04, zOff]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.14, 0.21, 2.2, 12]} />
                <meshStandardMaterial
                  color="#fce0e6"
                  transparent
                  opacity={0.92}
                  roughness={0.95}
                />
              </mesh>
              {/* Ribbon tie-back */}
              <mesh position={[0, -0.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.175, 0.024, 8, 20]} />
                <meshStandardMaterial color="#e894a8" roughness={0.6} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Fluffy clouds gently drifting right outside the arched window */}
        <OutsideClouds mood={mood} />

        {/* Soft Feathered Golden Sunbeam Slanting Inside (Morning & Sunset) */}
        {mood !== 'night' && (
          <mesh position={[-3.35, 1.75, 0.02]} rotation={[0, 0, -0.46]}>
            <planeGeometry args={[3.9, 2.0]} />
            <meshBasicMaterial
              map={sunbeamTex}
              color={mood === 'sunset' ? '#ffd0a1' : '#fff7dc'}
              transparent
              opacity={mood === 'sunset' ? 0.34 : 0.28}
              depthWrite={false}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        )}
      </group>

      {/* Cozy Warm Wood Corner Trim Columns & Upper Cabin Beams */}
      {[-5.0, 5.0].map((cx, i) => (
        <mesh key={i} position={[cx, 2.3, -4.0]} castShadow>
          <boxGeometry args={[0.14, 4.6, 0.14]} />
          <meshStandardMaterial color="#edd2b8" roughness={0.7} />
        </mesh>
      ))}
      {/* Subtle overhead cozy oak pergola ceiling beams at very top */}
      {[-2.2, 1.4].map((bz, i) => (
        <mesh key={i} position={[0, 4.58, bz]} castShadow>
          <boxGeometry args={[10.56, 0.1, 0.14]} />
          <meshStandardMaterial color="#e5c3a0" roughness={0.72} />
        </mesh>
      ))}

      {/* ================= CEILING FAIRY LIGHTS & PASTEL BUNTING ================= */}
      <FairyLightStrand
        start={[-4.95, 4.5, -3.95]}
        end={[4.95, 4.5, -3.95]}
        sag={0.14}
        bulbCount={15}
        mood={mood}
        withBunting
      />
      <FairyLightStrand
        start={[-4.95, 4.42, -3.95]}
        end={[-4.95, 4.42, 3.95]}
        sag={0.34}
        bulbCount={12}
        mood={mood}
      />
      <FairyLightStrand
        start={[4.95, 4.42, -3.95]}
        end={[4.95, 4.42, 3.95]}
        sag={0.34}
        bulbCount={12}
        mood={mood}
      />
      {/* Cozy upper front-canopy fairy lights (kept high so they never cross the wall sign) */}
      <FairyLightStrand
        start={[-4.95, 4.54, 1.8]}
        end={[4.95, 4.54, 1.8]}
        sag={0.28}
        bulbCount={14}
        mood={mood}
      />
    </group>
  );
}
