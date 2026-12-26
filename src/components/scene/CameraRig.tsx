import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { FrameSlotLayout } from '../../data/frameLayouts';
import type { EntranceStage } from './CottageEntranceDoor';

export const OVERVIEW_CAMERA_POS = new THREE.Vector3(0.15, 4.35, 11.6);
export const OVERVIEW_CAMERA_TARGET = new THREE.Vector3(0, 1.75, -0.55);

interface CameraRigProps {
  focusedLayout: FrameSlotLayout | null;
  resetTrigger: number;
  walkInputRef: React.MutableRefObject<{ forward: number; right: number }>;
  isModalOpen: boolean;
  useBottomCard: boolean;
  entranceStage: EntranceStage;
  entranceElapsedRef: React.MutableRefObject<number>;
  onEntranceComplete: () => void;
}

function easeInOutCubic(x: number): number {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function computeOverviewPose(aspect: number) {
  if (aspect >= 1.22) {
    return {
      pos: OVERVIEW_CAMERA_POS.clone(),
      target: OVERVIEW_CAMERA_TARGET.clone(),
      fov: 48,
    };
  }
  const clampedAspect = THREE.MathUtils.clamp(aspect, 0.42, 1.22);
  const t = (1.22 - clampedAspect) / (1.22 - 0.42);
  const fov = THREE.MathUtils.lerp(48, 56, t);
  const halfTan = Math.tan(THREE.MathUtils.degToRad(fov / 2));
  const desiredHalfW = THREE.MathUtils.lerp(5.8, 5.15, t);
  const dist = THREE.MathUtils.clamp(desiredHalfW / (halfTan * clampedAspect), 11.6, 20.8);
  const y = THREE.MathUtils.lerp(4.35, 5.45, t);

  return {
    pos: new THREE.Vector3(0.08, y, dist - 0.55),
    target: new THREE.Vector3(0, 1.78, -0.55),
    fov,
  };
}

function computePorchPose(aspect: number) {
  // Position camera charmingly right in front of the cute pastel cottage front doorway
  const isPortrait = aspect < 0.9;
  const z = isPortrait
    ? THREE.MathUtils.clamp(11.5 / Math.max(aspect, 0.45), 11.6, 17.8)
    : 10.6;
  const y = isPortrait ? 2.45 : 2.35;
  // Slightly lower lookAt on portrait so the cottage house & door shine cleanly above the bottom Welcome card!
  const lookY = isPortrait ? 1.55 : 1.72;
  return {
    pos: new THREE.Vector3(0, y, z),
    target: new THREE.Vector3(0, lookY, 4.2),
  };
}

function computeFocusedPose(
  layout: FrameSlotLayout,
  aspect: number,
  fov: number,
  useBottomCard: boolean
) {
  if (!useBottomCard) {
    return {
      pos: new THREE.Vector3(...layout.focusCameraPos),
      target: new THREE.Vector3(...layout.focusTarget),
    };
  }

  const [px, py, pz] = layout.position;
  const nx = layout.wall === 'left' ? 1 : layout.wall === 'right' ? -1 : 0;
  const nz = layout.wall === 'back' ? 1 : 0;

  const halfTan = Math.tan(THREE.MathUtils.degToRad(fov / 2));
  const outerW = layout.size[0] + (layout.isPolaroid ? 0.22 : 0.36);
  const outerH = layout.size[1] + (layout.isPolaroid ? 0.34 : 0.52);

  const dWidth = (outerW * 0.72) / (halfTan * Math.max(aspect, 0.42));
  const dHeight = (outerH * 0.96) / halfTan;
  const maxDist = layout.wall === 'back' ? 5.6 : 5.4;
  const dist = THREE.MathUtils.clamp(Math.max(dWidth, dHeight), 2.75, maxDist);

  const visibleH = 2 * dist * halfTan;
  const downwardTargetShift = visibleH * (aspect < 0.65 ? 0.17 : 0.14);

  return {
    pos: new THREE.Vector3(px + nx * dist, py - downwardTargetShift * 0.42, pz + nz * dist),
    target: new THREE.Vector3(px, py - downwardTargetShift, pz),
  };
}

export function CameraRig({
  focusedLayout,
  resetTrigger,
  walkInputRef,
  isModalOpen,
  useBottomCard,
  entranceStage,
  entranceElapsedRef,
  onEntranceComplete,
}: CameraRigProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera, size } = useThree();
  const aspect = size.width / Math.max(1, size.height);

  const keysPressed = useRef<Record<string, boolean>>({});
  const isTransitioning = useRef(false);
  const desiredPos = useRef(OVERVIEW_CAMERA_POS.clone());
  const desiredTarget = useRef(OVERVIEW_CAMERA_TARGET.clone());
  const currentLookAt = useRef(OVERVIEW_CAMERA_TARGET.clone());
  const entranceCompletedRef = useRef(false);
  const porchStartPosRef = useRef(new THREE.Vector3(0, 2.35, 10.6));
  const porchStartTargetRef = useRef(new THREE.Vector3(0, 1.72, 4.2));

  // Keep FOV synced with viewport aspect
  useEffect(() => {
    const overview = computeOverviewPose(aspect);
    if (camera instanceof THREE.PerspectiveCamera) {
      if (Math.abs(camera.fov - overview.fov) > 0.1) {
        camera.fov = overview.fov;
        camera.updateProjectionMatrix();
      }
    }

    if (entranceStage === 'welcome') {
      const porch = computePorchPose(aspect);
      camera.position.copy(porch.pos);
      currentLookAt.current.copy(porch.target);
      camera.lookAt(porch.target);
      porchStartPosRef.current.copy(porch.pos);
      porchStartTargetRef.current.copy(porch.target);
      return;
    }

    if (entranceStage === 'inside') {
      if (focusedLayout) {
        const focused = computeFocusedPose(focusedLayout, aspect, overview.fov, useBottomCard);
        desiredPos.current.copy(focused.pos);
        desiredTarget.current.copy(focused.target);
        isTransitioning.current = true;
      } else {
        desiredPos.current.copy(overview.pos);
        desiredTarget.current.copy(overview.target);
        isTransitioning.current = true;
      }
    }
  }, [aspect, useBottomCard, camera, focusedLayout, entranceStage]);

  // Reset entrance animation timer whenever entering starts
  useEffect(() => {
    if (entranceStage === 'welcome') {
      entranceElapsedRef.current = 0;
      entranceCompletedRef.current = false;
      const porch = computePorchPose(aspect);
      porchStartPosRef.current.copy(porch.pos);
      porchStartTargetRef.current.copy(porch.target);
    } else if (entranceStage === 'entering') {
      entranceElapsedRef.current = 0;
      entranceCompletedRef.current = false;
      porchStartPosRef.current.copy(camera.position);
      porchStartTargetRef.current.copy(currentLookAt.current);
    }
  }, [entranceStage, aspect, camera, entranceElapsedRef]);

  // Track keyboard WASD / Arrow walking
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || isModalOpen) return;
      keysPressed.current[e.code] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysPressed.current[e.code] = false;
    };
    const onBlur = () => {
      keysPressed.current = {};
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [isModalOpen]);

  // Smooth transition when focusedLayout changes (once inside)
  useEffect(() => {
    if (entranceStage !== 'inside') return;
    if (controlsRef.current) {
      currentLookAt.current.copy(controlsRef.current.target);
    }
    const overview = computeOverviewPose(aspect);
    if (focusedLayout) {
      const focused = computeFocusedPose(focusedLayout, aspect, overview.fov, useBottomCard);
      desiredPos.current.copy(focused.pos);
      desiredTarget.current.copy(focused.target);
      isTransitioning.current = true;
    } else {
      desiredPos.current.copy(overview.pos);
      desiredTarget.current.copy(overview.target);
      isTransitioning.current = true;
    }
  }, [focusedLayout, aspect, useBottomCard, entranceStage]);

  // Smooth reset when user presses "Reset View"
  useEffect(() => {
    if (resetTrigger > 0 && entranceStage === 'inside') {
      const overview = computeOverviewPose(aspect);
      desiredPos.current.copy(overview.pos);
      desiredTarget.current.copy(overview.target);
      isTransitioning.current = true;
    }
  }, [resetTrigger, aspect, entranceStage]);

  const forwardVec = useRef(new THREE.Vector3());
  const rightVec = useRef(new THREE.Vector3());
  const moveVec = useRef(new THREE.Vector3());
  const insideMidPos = useRef(new THREE.Vector3(0, 2.2, 2.35));
  const insideMidTarget = useRef(new THREE.Vector3(0, 2.15, -3.5));

  useFrame(({ clock }, delta) => {
    const controls = controlsRef.current;
    const dt = Math.min(delta, 0.05);

    // 1) WELCOME SCREEN: Gentle dreamy floating hover in front of the cottage front door
    if (entranceStage === 'welcome') {
      const t = clock.getElapsedTime();
      const porch = computePorchPose(aspect);
      camera.position.set(
        porch.pos.x + Math.sin(t * 0.45) * 0.22,
        porch.pos.y + Math.cos(t * 0.55) * 0.08,
        porch.pos.z
      );
      currentLookAt.current.copy(porch.target);
      camera.lookAt(currentLookAt.current);
      if (controls) controls.target.copy(currentLookAt.current);
      return;
    }

    // 2) ENTERING ANIMATION: Doors swing open -> Camera steps through doorway -> Smoothly reveals full dollhouse overview!
    if (entranceStage === 'entering') {
      entranceElapsedRef.current += dt;
      const t = entranceElapsedRef.current;
      const overview = computeOverviewPose(aspect);

      if (t <= 1.85) {
        // Phase A (0.25s -> 1.85s): Glide forward smoothly right through the open doors!
        const walkP = easeInOutCubic(THREE.MathUtils.clamp((t - 0.25) / 1.6, 0, 1));
        camera.position.lerpVectors(porchStartPosRef.current, insideMidPos.current, walkP);
        currentLookAt.current.lerpVectors(
          porchStartTargetRef.current,
          insideMidTarget.current,
          walkP
        );
      } else {
        // Phase B (1.85s -> 2.85s): Front facade dissolves while camera glides cleanly into full overview!
        const revealP = easeInOutCubic(THREE.MathUtils.clamp((t - 1.85) / 1.0, 0, 1));
        camera.position.lerpVectors(insideMidPos.current, overview.pos, revealP);
        currentLookAt.current.lerpVectors(insideMidTarget.current, overview.target, revealP);
      }

      camera.lookAt(currentLookAt.current);
      if (controls) {
        controls.target.copy(currentLookAt.current);
      }

      if (t >= 2.88 && !entranceCompletedRef.current) {
        entranceCompletedRef.current = true;
        desiredPos.current.copy(overview.pos);
        desiredTarget.current.copy(overview.target);
        isTransitioning.current = false;
        onEntranceComplete();
      }
      return;
    }

    if (!controls) return;

    // 3) INSIDE — FOCUSED PHOTO FRAME MODE
    if (focusedLayout) {
      const t = clock.getElapsedTime();
      const swayX = Math.sin(t * 0.65) * 0.022;
      const swayY = Math.cos(t * 0.5) * 0.015;

      const targetCam = desiredPos.current.clone();
      targetCam.x += swayX;
      targetCam.y += swayY;

      camera.position.lerp(targetCam, 1 - Math.exp(-5.8 * dt));
      currentLookAt.current.lerp(desiredTarget.current, 1 - Math.exp(-6.2 * dt));
      camera.lookAt(currentLookAt.current);
      controls.target.copy(currentLookAt.current);
      return;
    }

    // 4) INSIDE — FREE ORBIT & WALK MODE
    if (isTransitioning.current) {
      camera.position.lerp(desiredPos.current, 1 - Math.exp(-5.0 * dt));
      controls.target.lerp(desiredTarget.current, 1 - Math.exp(-5.4 * dt));
      if (
        camera.position.distanceTo(desiredPos.current) < 0.04 &&
        controls.target.distanceTo(desiredTarget.current) < 0.04
      ) {
        isTransitioning.current = false;
      }
    }

    const keys = keysPressed.current;
    const kbForward =
      (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) - (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0);
    const kbRight =
      (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) - (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0);

    const forwardInput = kbForward + walkInputRef.current.forward;
    const rightInput = kbRight + walkInputRef.current.right;

    if (Math.abs(forwardInput) > 0.01 || Math.abs(rightInput) > 0.01) {
      isTransitioning.current = false;
      camera.getWorldDirection(forwardVec.current);
      forwardVec.current.y = 0;
      if (forwardVec.current.lengthSq() > 0.0001) {
        forwardVec.current.normalize();
      }
      rightVec.current.crossVectors(forwardVec.current, THREE.Object3D.DEFAULT_UP).normalize();

      const walkSpeed = 3.6;
      moveVec.current
        .set(0, 0, 0)
        .addScaledVector(forwardVec.current, forwardInput * walkSpeed * dt)
        .addScaledVector(rightVec.current, rightInput * walkSpeed * dt);

      const nextCamX = THREE.MathUtils.clamp(camera.position.x + moveVec.current.x, -4.3, 4.3);
      const nextCamZ = THREE.MathUtils.clamp(camera.position.z + moveVec.current.z, -3.2, 22.0);
      const actualDx = nextCamX - camera.position.x;
      const actualDz = nextCamZ - camera.position.z;

      camera.position.x = nextCamX;
      camera.position.z = nextCamZ;
      controls.target.x = THREE.MathUtils.clamp(controls.target.x + actualDx, -4.4, 4.4);
      controls.target.z = THREE.MathUtils.clamp(controls.target.z + actualDz, -3.8, 3.6);
    }

    controls.update();
  });

  const maxOrbitDist = aspect < 0.85 ? 24.5 : 17.5;

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={entranceStage === 'inside' && !focusedLayout}
      enableDamping
      dampingFactor={0.075}
      rotateSpeed={aspect < 0.85 ? 0.72 : 0.85}
      zoomSpeed={0.9}
      minDistance={1.8}
      maxDistance={maxOrbitDist}
      minPolarAngle={Math.PI * 0.14}
      maxPolarAngle={Math.PI * 0.49}
      minAzimuthAngle={-Math.PI * 0.58}
      maxAzimuthAngle={Math.PI * 0.58}
      onStart={() => {
        isTransitioning.current = false;
      }}
    />
  );
}
