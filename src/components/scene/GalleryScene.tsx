import { Suspense, useMemo, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Sparkles } from '@react-three/drei';
import type {
  CoupleProfile,
  HeartBurstEvent,
  LightingMood,
  PhotoItem,
} from '../../types/gallery';
import { getRoomIndexFromSlot, getSlotLayout } from '../../data/frameLayouts';
import { PastelRoom } from './PastelRoom';
import { CuteDecorations } from './CuteDecorations';
import { CozyExtras } from './CozyExtras';
import { PhotoFrame3D } from './PhotoFrame3D';
import { FloatingParticles } from './FloatingParticles';
import { DreamySkyBackdrop } from './DreamySkyBackdrop';
import { CottageEntranceDoor, type EntranceStage } from './CottageEntranceDoor';
import { CameraRig, OVERVIEW_CAMERA_POS } from './CameraRig';

interface GallerySceneProps {
  profile: CoupleProfile;
  photos: PhotoItem[];
  roomIndex: number;
  mood: LightingMood;
  selectedPhotoId: string | null;
  isMusicPlaying: boolean;
  resetTrigger: number;
  heartBursts: HeartBurstEvent[];
  walkInputRef: React.MutableRefObject<{ forward: number; right: number }>;
  isModalOpen: boolean;
  isMobile: boolean;
  useBottomCard: boolean;
  entranceStage: EntranceStage;
  onDoorClick: () => void;
  onEntranceComplete: () => void;
  onSelectPhoto: (photo: PhotoItem | null) => void;
  onToggleMusic: () => void;
  onCycleMood: () => void;
  onOpenCoupleSettings: () => void;
  onPlushieInteract: (pos: [number, number, number]) => void;
  onCatInteract: (pos: [number, number, number]) => void;
}

const MOOD_LIGHTING: Record<
  LightingMood,
  {
    bg: string;
    fog: string;
    ambientIntensity: number;
    ambientColor: string;
    hemiSky: string;
    hemiGround: string;
    hemiIntensity: number;
    sunIntensity: number;
    sunColor: string;
    sunPos: [number, number, number];
    fillIntensity: number;
    fillColor: string;
    sparkleColor: string;
  }
> = {
  morning: {
    bg: '#f9ece4',
    fog: '#f9ece4',
    ambientIntensity: 0.78,
    ambientColor: '#fff5ee',
    hemiSky: '#fff8f0',
    hemiGround: '#f2d3c4',
    hemiIntensity: 0.65,
    sunIntensity: 1.55,
    sunColor: '#fff4df',
    sunPos: [-6.5, 8.2, 4.5],
    fillIntensity: 0.6,
    fillColor: '#ffd9e4',
    sparkleColor: '#ffe7b3',
  },
  sunset: {
    bg: '#f5d7ca',
    fog: '#f5d7ca',
    ambientIntensity: 0.58,
    ambientColor: '#ffd9c2',
    hemiSky: '#ffcab0',
    hemiGround: '#c9939e',
    hemiIntensity: 0.55,
    sunIntensity: 1.75,
    sunColor: '#ffb784',
    sunPos: [-8.2, 4.8, 3.2],
    fillIntensity: 0.75,
    fillColor: '#ffb8cb',
    sparkleColor: '#ffd394',
  },
  night: {
    bg: '#2a223d',
    fog: '#2a223d',
    ambientIntensity: 0.72,
    ambientColor: '#ffe2c2',
    hemiSky: '#ffdbb8',
    hemiGround: '#7a5966',
    hemiIntensity: 0.62,
    sunIntensity: 0.85,
    sunColor: '#ffe0bd',
    sunPos: [-7.0, 6.5, 3.5],
    fillIntensity: 1.0,
    fillColor: '#ffd49e',
    sparkleColor: '#ffebad',
  },
};

export function GalleryScene({
  profile,
  photos,
  roomIndex,
  mood,
  selectedPhotoId,
  isMusicPlaying,
  resetTrigger,
  heartBursts,
  walkInputRef,
  isModalOpen,
  isMobile,
  useBottomCard,
  entranceStage,
  onDoorClick,
  onEntranceComplete,
  onSelectPhoto,
  onToggleMusic,
  onCycleMood,
  onOpenCoupleSettings,
  onPlushieInteract,
  onCatInteract,
}: GallerySceneProps) {
  const lighting = MOOD_LIGHTING[mood];
  const entranceElapsedRef = useRef(0);

  const roomPhotos = useMemo(
    () => photos.filter((p) => getRoomIndexFromSlot(p.slotIndex) === roomIndex),
    [photos, roomIndex]
  );

  const focusedLayout = useMemo(() => {
    if (!selectedPhotoId) return null;
    const found = roomPhotos.find((p) => p.id === selectedPhotoId);
    if (!found) return null;
    return getSlotLayout(found.slotIndex);
  }, [selectedPhotoId, roomPhotos]);

  const shadowSize = isMobile ? 1024 : 2048;

  return (
    <div className="relative h-full w-full touch-none">
      <Canvas
        shadows
        dpr={isMobile ? [1, 1.75] : [1, 2]}
        camera={{
          position: [OVERVIEW_CAMERA_POS.x, OVERVIEW_CAMERA_POS.y, OVERVIEW_CAMERA_POS.z],
          fov: 48,
          near: 0.1,
          far: 85,
        }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onPointerMissed={() => {
          if (selectedPhotoId) onSelectPhoto(null);
        }}
      >
        <color attach="background" args={[lighting.bg]} />

        {/* Dreamy 3D Sky Dome, Floating Pastel Clouds, Sun/Moon & Twinkling Stars */}
        <DreamySkyBackdrop mood={mood} />

        {/* Soft Pastel Multi-Point Lighting */}
        <ambientLight intensity={lighting.ambientIntensity} color={lighting.ambientColor} />
        <hemisphereLight
          args={[lighting.hemiSky, lighting.hemiGround, lighting.hemiIntensity]}
        />

        {/* Key Light Streaming from Window Side */}
        <directionalLight
          position={lighting.sunPos}
          intensity={lighting.sunIntensity}
          color={lighting.sunColor}
          castShadow
          shadow-mapSize-width={shadowSize}
          shadow-mapSize-height={shadowSize}
          shadow-camera-near={1}
          shadow-camera-far={24}
          shadow-camera-left={-8}
          shadow-camera-right={8}
          shadow-camera-top={8}
          shadow-camera-bottom={-8}
          shadow-bias={-0.0004}
        />

        {/* Warm Interior Ceiling Gallery Fill Light */}
        <pointLight
          position={[0, 4.1, -0.6]}
          intensity={mood === 'night' ? 5.4 : mood === 'sunset' ? 1.55 : 1.15}
          distance={18}
          decay={1.4}
          color={lighting.fillColor}
        />

        {/* Soft Accent Wash for Back Wall Frames */}
        <pointLight
          position={[0, 3.6, -2.5]}
          intensity={mood === 'night' ? 4.2 : 0.9}
          distance={13}
          decay={1.4}
          color="#ffe0b2"
        />

        {/* Extra Warm Side-Wall Gallery Lights in Night Mode */}
        {mood === 'night' && (
          <>
            <pointLight
              position={[-3.2, 3.25, 0.2]}
              intensity={3.0}
              distance={10}
              decay={1.5}
              color="#ffd4a3"
            />
            <pointLight
              position={[3.2, 3.25, 0.2]}
              intensity={3.0}
              distance={10}
              decay={1.5}
              color="#ffd4a3"
            />
          </>
        )}

        <Suspense fallback={null}>
          {/* Architectural Pastel Room (adapts pastel palette per room wing) */}
          <PastelRoom profile={profile} mood={mood} roomIndex={roomIndex} />

          {/* Handcrafted Cute Miniature Furniture & Interactive Props */}
          <CuteDecorations
            profile={profile}
            mood={mood}
            isMusicPlaying={isMusicPlaying}
            onToggleMusic={onToggleMusic}
            onCycleMood={onCycleMood}
            onOpenCoupleSettings={onOpenCoupleSettings}
            onPlushieInteract={onPlushieInteract}
          />

          {/* Rich Cozy Studio Decor: Back Credenza, Candles, Books, Camera, Sleeping Kitty, Pouf & Lantern */}
          <CozyExtras mood={mood} onCatInteract={onCatInteract} />

          {/* Adorable Pastel Cottage Front Facade & Hinged Double Doors for Welcome -> Walk-In Animation! */}
          <CottageEntranceDoor
            profile={profile}
            mood={mood}
            entranceStage={entranceStage}
            entranceElapsedRef={entranceElapsedRef}
            onDoorClick={onDoorClick}
          />

          {/* Mounted 3D Photo Frames for Current Room */}
          {roomPhotos.map((photo) => {
            const layout = getSlotLayout(photo.slotIndex);
            return (
              <PhotoFrame3D
                key={photo.id}
                photo={photo}
                layout={layout}
                isSelected={photo.id === selectedPhotoId}
                mood={mood}
                onSelect={(p) => onSelectPhoto(p)}
              />
            );
          })}

          {/* Gentle 3D Floating Hearts, Stars & Click Bursts */}
          <FloatingParticles mood={mood} heartBursts={heartBursts} />

          {/* Soft Ambient Dust Sparkles */}
          <Sparkles
            count={mood === 'night' ? 55 : 32}
            scale={[9.5, 4.2, 7.5]}
            position={[0, 2.3, 0]}
            size={mood === 'night' ? 3.2 : 2.2}
            speed={0.25}
            opacity={mood === 'night' ? 0.78 : 0.45}
            color={lighting.sparkleColor}
          />

          {/* Soft Grounded Contact Shadows (baked once for silky 60fps on iPhone/iPad & desktop) */}
          <ContactShadows
            position={[0, 0.032, 0]}
            frames={1}
            resolution={512}
            opacity={mood === 'night' ? 0.42 : 0.28}
            scale={12}
            blur={2.4}
            far={3.5}
            color="#8a6560"
          />
        </Suspense>

        {/* Smooth Orbit + WASD Walk + Door Walk-In + Responsive Frame Focus Camera Controller */}
        <CameraRig
          focusedLayout={focusedLayout}
          resetTrigger={resetTrigger}
          walkInputRef={walkInputRef}
          isModalOpen={isModalOpen}
          useBottomCard={useBottomCard}
          entranceStage={entranceStage}
          entranceElapsedRef={entranceElapsedRef}
          onEntranceComplete={onEntranceComplete}
        />
      </Canvas>
    </div>
  );
}
