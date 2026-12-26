import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  CoupleProfile,
  GalleryExportData,
  HeartBurstEvent,
  LightingMood,
  PhotoItem,
} from './types/gallery';
import { DEFAULT_COUPLE_PROFILE, createDefaultSamplePhotos } from './data/defaultGallery';
import {
  SLOTS_PER_ROOM,
  getRoomIndexFromSlot,
  getRoomTheme,
  getSlotLayout,
} from './data/frameLayouts';
import {
  clearLocalState,
  fetchBundledGalleryData,
  loadLocalState,
  saveLocalState,
  savePermanentToProject,
} from './utils/storage';
import { musicBox } from './utils/musicBox';
import { useViewport } from './hooks/useViewport';
import { GalleryScene } from './components/scene/GalleryScene';
import type { EntranceStage } from './components/scene/CottageEntranceDoor';
import { TopBar } from './components/ui/TopBar';
import { BottomControls } from './components/ui/BottomControls';
import { PhotoDetailCard } from './components/ui/PhotoDetailCard';
import { GalleryManagerModal } from './components/ui/GalleryManagerModal';
import { ShareExportModal } from './components/ui/ShareExportModal';
import { WelcomeOverlay } from './components/ui/WelcomeOverlay';

const MOOD_ORDER: LightingMood[] = ['morning', 'sunset', 'night'];

export default function App() {
  const viewport = useViewport();
  const [profile, setProfile] = useState<CoupleProfile>(DEFAULT_COUPLE_PROFILE);
  const [photos, setPhotos] = useState<PhotoItem[]>(() => createDefaultSamplePhotos());
  const [mood, setMood] = useState<LightingMood>('morning');
  const [isLoaded, setIsLoaded] = useState(false);

  const [entranceStage, setEntranceStage] = useState<EntranceStage>('welcome');
  const [welcomeSoundEnabled, setWelcomeSoundEnabled] = useState(true);
  const [activeRoomIndex, setActiveRoomIndex] = useState(0);
  const [extraRooms, setExtraRooms] = useState(0);
  const [selectedPhotoId, setSelectedPhotoId] = useState<string | null>(null);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [volume, setVolume] = useState(0.35);
  const [isAutoTour, setIsAutoTour] = useState(false);
  const [resetTrigger, setResetTrigger] = useState(0);

  const [managerOpen, setManagerOpen] = useState(false);
  const [managerTab, setManagerTab] = useState<'photos' | 'couple'>('photos');
  const [managerEditSlot, setManagerEditSlot] = useState<number | null>(null);
  const [shareOpen, setShareOpen] = useState(false);

  const [heartBursts, setHeartBursts] = useState<HeartBurstEvent[]>([]);
  const [toastMessage, setToastMessage] = useState('');

  const walkInputRef = useRef({ forward: 0, right: 0 });
  const burstIdRef = useRef(1);
  const didSkipInitialSaveRef = useRef(false);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? '' : curr));
    }, 2600);
  }, []);

  // Preload default custom BGM immediately on mount so clicking Enter plays synchronously on iOS Safari!
  useEffect(() => {
    if (DEFAULT_COUPLE_PROFILE.customAudioUrl) {
      musicBox.setCustomAudio(DEFAULT_COUPLE_PROFILE.customAudioUrl);
    }
  }, []);

  // Load saved state: prioritize public/gallery-data.json (permanent project file!) when present,
  // falling back to local IndexedDB edits or built-in defaults.
  useEffect(() => {
    let mounted = true;
    (async () => {
      const [bundled, local] = await Promise.all([
        fetchBundledGalleryData(),
        loadLocalState(),
      ]);

      // In dev mode or when a permanent public/gallery-data.json exists, prefer bundled permanent data
      // unless local IndexedDB is strictly newer (e.g. a visitor interacting on a deployed site).
      const bundledTime = bundled ? Date.parse(bundled.exportedAt) || 0 : 0;
      const localTime = local?.updatedAt ?? 0;

      if (mounted && bundled && (import.meta.env.DEV || bundledTime >= localTime || !local)) {
        setProfile(bundled.profile);
        setPhotos(bundled.photos);
        setMood(bundled.mood ?? 'morning');
        if (bundled.profile.customAudioUrl) {
          musicBox.setCustomAudio(bundled.profile.customAudioUrl);
        }
        setIsLoaded(true);
        return;
      }

      if (mounted && local && local.profile && Array.isArray(local.photos)) {
        const isOnlyOldSamples =
          local.photos.length > 0 && local.photos.every((p) => p.isSample === true);

        const nextProfile: CoupleProfile =
          isOnlyOldSamples ||
          (local.profile.nameA === 'Minnie' && local.profile.nameB === 'Beam')
            ? {
                ...DEFAULT_COUPLE_PROFILE,
                customAudioUrl: local.profile.customAudioUrl,
                customAudioName: local.profile.customAudioName,
              }
            : local.profile;

        const nextPhotos = isOnlyOldSamples ? createDefaultSamplePhotos() : local.photos;

        setProfile(nextProfile);
        setPhotos(nextPhotos);
        setMood(local.mood ?? 'morning');
        if (nextProfile.customAudioUrl) {
          musicBox.setCustomAudio(nextProfile.customAudioUrl);
        }
        setIsLoaded(true);
        return;
      }

      if (mounted) setIsLoaded(true);
    })();
    return () => {
      mounted = false;
      musicBox.stop();
    };
  }, []);

  // Auto-persist changes to IndexedDB AND permanently to public/gallery-data.json in local dev mode!
  useEffect(() => {
    if (!isLoaded) return;
    if (!didSkipInitialSaveRef.current) {
      didSkipInitialSaveRef.current = true;
      return;
    }
    const now = Date.now();
    void saveLocalState({
      profile,
      photos,
      mood,
      updatedAt: now,
    });
    if (import.meta.env.DEV) {
      void savePermanentToProject({
        version: 1,
        exportedAt: new Date(now).toISOString(),
        profile,
        photos,
        mood,
      });
    }
  }, [isLoaded, profile, photos, mood]);

  const sortedPhotos = useMemo(
    () => [...photos].sort((a, b) => a.slotIndex - b.slotIndex),
    [photos]
  );

  const roomCount = useMemo(() => {
    const maxRoomFromPhotos = sortedPhotos.reduce(
      (max, p) => Math.max(max, getRoomIndexFromSlot(p.slotIndex) + 1),
      2
    );
    return Math.max(maxRoomFromPhotos, 2 + extraRooms);
  }, [sortedPhotos, extraRooms]);

  const roomPhotoCounts = useMemo(
    () =>
      Array.from(
        { length: roomCount },
        (_, rIdx) => sortedPhotos.filter((p) => getRoomIndexFromSlot(p.slotIndex) === rIdx).length
      ),
    [sortedPhotos, roomCount]
  );

  const selectedIndex = useMemo(
    () => sortedPhotos.findIndex((p) => p.id === selectedPhotoId),
    [sortedPhotos, selectedPhotoId]
  );

  const selectedPhoto = selectedIndex >= 0 ? sortedPhotos[selectedIndex] : null;

  // Automatically switch to the room containing the selected photo (for Next/Prev/Auto-Tour!)
  useEffect(() => {
    if (!selectedPhoto) return;
    const targetRoom = getRoomIndexFromSlot(selectedPhoto.slotIndex);
    if (targetRoom !== activeRoomIndex) {
      setActiveRoomIndex(targetRoom);
    }
  }, [selectedPhoto, activeRoomIndex]);

  const triggerHeartBurst = useCallback((position: [number, number, number]) => {
    const id = burstIdRef.current++;
    setHeartBursts((prev) => [...prev, { id, position }]);
    window.setTimeout(() => {
      setHeartBursts((prev) => prev.filter((b) => b.id !== id));
    }, 1900);
  }, []);

  // Keyboard shortcuts while viewing a zoomed photo
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (managerOpen || shareOpen || entranceStage !== 'inside') return;
      if (!selectedPhoto) return;

      if (e.key === 'Escape') {
        setSelectedPhotoId(null);
        setIsAutoTour(false);
      } else if (e.key === 'ArrowRight') {
        const nextIdx = (selectedIndex + 1) % sortedPhotos.length;
        setSelectedPhotoId(sortedPhotos[nextIdx]?.id ?? null);
      } else if (e.key === 'ArrowLeft') {
        const prevIdx = (selectedIndex - 1 + sortedPhotos.length) % sortedPhotos.length;
        setSelectedPhotoId(sortedPhotos[prevIdx]?.id ?? null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [managerOpen, shareOpen, entranceStage, selectedPhoto, selectedIndex, sortedPhotos]);

  // Guided Auto-Tour Mode (starts cleanly from the current room's first photo and flows across all rooms)
  useEffect(() => {
    if (!isAutoTour || sortedPhotos.length === 0) return;

    setSelectedPhotoId((currId) => {
      if (currId) return currId;
      const firstInCurrentRoom = sortedPhotos.find(
        (p) => getRoomIndexFromSlot(p.slotIndex) === activeRoomIndex
      );
      return (firstInCurrentRoom ?? sortedPhotos[0]).id;
    });

    const timer = window.setInterval(() => {
      setSelectedPhotoId((currId) => {
        const idx = sortedPhotos.findIndex((p) => p.id === currId);
        const next = (idx + 1) % sortedPhotos.length;
        return sortedPhotos[next]?.id ?? null;
      });
    }, 6200);

    return () => window.clearInterval(timer);
  }, [isAutoTour, sortedPhotos, activeRoomIndex]);

  const handleEnterGallery = useCallback(() => {
    if (entranceStage !== 'welcome') return;
    setEntranceStage('entering');
    if (welcomeSoundEnabled) {
      if (profile.customAudioUrl) {
        musicBox.setCustomAudio(profile.customAudioUrl);
      }
      musicBox.setVolume(volume);
      musicBox.start();
      setIsMusicPlaying(true);
    } else {
      musicBox.stop();
      setIsMusicPlaying(false);
    }
    // Trigger celebratory 3D heart burst right through the opening doorway!
    window.setTimeout(() => {
      triggerHeartBurst([0, 2.0, 3.9]);
    }, 350);
  }, [entranceStage, welcomeSoundEnabled, profile.customAudioUrl, volume, triggerHeartBurst]);

  const handleEntranceComplete = useCallback(() => {
    setEntranceStage('inside');
  }, []);

  const handleToggleMusic = useCallback(() => {
    if (profile.customAudioUrl) {
      musicBox.setCustomAudio(profile.customAudioUrl);
    }
    musicBox.setVolume(volume);
    const playing = musicBox.toggle();
    setIsMusicPlaying(playing);
    showToast(playing ? '🎵 เปิดเสียงเพลงแล้ว' : '🔇 ปิดเสียงเพลงแล้ว');
  }, [profile.customAudioUrl, volume, showToast]);

  const handleCycleMood = useCallback(() => {
    setMood((curr) => {
      const next = MOOD_ORDER[(MOOD_ORDER.indexOf(curr) + 1) % MOOD_ORDER.length];
      const labels: Record<LightingMood, string> = {
        morning: '☀️ เปลี่ยนบรรยากาศเป็น: เช้าละมุน',
        sunset: '🌅 เปลี่ยนบรรยากาศเป็น: เย็นอบอุ่น',
        night: '🌙 เปลี่ยนบรรยากาศเป็น: ดาวกลางคืน',
      };
      showToast(labels[next]);
      return next;
    });
  }, [showToast]);

  const handleSendHeart = useCallback(
    (photo: PhotoItem) => {
      musicBox.playCuteChime();
      setPhotos((prev) =>
        prev.map((p) => (p.id === photo.id ? { ...p, hearts: p.hearts + 1 } : p))
      );
      const layout = getSlotLayout(photo.slotIndex);
      const offsetX = layout.wall === 'left' ? 0.35 : layout.wall === 'right' ? -0.35 : 0;
      const offsetZ = layout.wall === 'back' ? 0.35 : 0;
      triggerHeartBurst([
        layout.position[0] + offsetX,
        layout.position[1],
        layout.position[2] + offsetZ,
      ]);
    },
    [triggerHeartBurst]
  );

  const handlePlushieInteract = useCallback(
    (pos: [number, number, number]) => {
      musicBox.playCuteChime();
      triggerHeartBurst(pos);
      showToast('🧸🐰 น้องหมีกับน้องกระต่ายส่งหัวใจให้ทั้งสองคน!');
    },
    [triggerHeartBurst, showToast]
  );

  const handleCatInteract = useCallback(
    (pos: [number, number, number]) => {
      musicBox.playCuteChime();
      triggerHeartBurst(pos);
      showToast('🐱 น้องแมวส้มตื่นมาอ้อนและส่งหัวใจให้เพชรกับฟ้า!');
    },
    [triggerHeartBurst, showToast]
  );

  const handleUpsertPhoto = (newPhoto: PhotoItem) => {
    setPhotos((prev) => {
      const withoutSlot = prev.filter((p) => p.slotIndex !== newPhoto.slotIndex);
      return [...withoutSlot, newPhoto];
    });
    if (selectedPhoto && selectedPhoto.slotIndex === newPhoto.slotIndex) {
      setSelectedPhotoId(newPhoto.id);
    }
  };

  const handleDeletePhoto = (slotIndex: number) => {
    setPhotos((prev) => {
      const removed = prev.find((p) => p.slotIndex === slotIndex);
      if (removed && removed.id === selectedPhotoId) {
        setSelectedPhotoId(null);
      }
      return prev.filter((p) => p.slotIndex !== slotIndex);
    });
  };

  const handleSaveProfile = (nextProfile: CoupleProfile) => {
    setProfile(nextProfile);
    musicBox.setCustomAudio(nextProfile.customAudioUrl);
  };

  const handleResetDefaults = () => {
    void (async () => {
      await clearLocalState();
      const bundled = await fetchBundledGalleryData();
      if (bundled) {
        setProfile(bundled.profile);
        setPhotos(bundled.photos);
        setMood(bundled.mood ?? 'sunset');
        musicBox.setCustomAudio(bundled.profile.customAudioUrl);
      } else {
        setProfile(DEFAULT_COUPLE_PROFILE);
        setPhotos(createDefaultSamplePhotos());
        setMood('morning');
        musicBox.setCustomAudio(DEFAULT_COUPLE_PROFILE.customAudioUrl);
      }
      setActiveRoomIndex(0);
      setExtraRooms(0);
      setSelectedPhotoId(null);
    })();
  };

  const handleImportData = (data: GalleryExportData) => {
    setProfile(data.profile);
    setPhotos(data.photos);
    setMood(data.mood ?? 'morning');
    setSelectedPhotoId(null);
    musicBox.setCustomAudio(data.profile.customAudioUrl);
  };

  const openManager = (tab: 'photos' | 'couple', slotIndex: number | null = null) => {
    setIsAutoTour(false);
    setManagerTab(tab);
    setManagerEditSlot(slotIndex);
    setManagerOpen(true);
  };

  const isModalOpen = managerOpen || shareOpen || entranceStage !== 'inside';
  const showInsideUI = entranceStage === 'inside';

  return (
    <main className="relative h-[100dvh] w-screen overflow-hidden">
      {/* Interactive 3D Pastel Gallery Scene */}
      <GalleryScene
        profile={profile}
        photos={sortedPhotos}
        roomIndex={activeRoomIndex}
        mood={mood}
        selectedPhotoId={selectedPhotoId}
        isMusicPlaying={isMusicPlaying}
        resetTrigger={resetTrigger}
        heartBursts={heartBursts}
        walkInputRef={walkInputRef}
        isModalOpen={isModalOpen}
        isMobile={viewport.isMobile}
        useBottomCard={viewport.useBottomCard}
        entranceStage={entranceStage}
        onDoorClick={handleEnterGallery}
        onEntranceComplete={handleEntranceComplete}
        onSelectPhoto={(photo) => {
          setIsAutoTour(false);
          setSelectedPhotoId(photo ? photo.id : null);
          if (photo) musicBox.playCuteChime();
        }}
        onToggleMusic={handleToggleMusic}
        onCycleMood={handleCycleMood}
        onOpenCoupleSettings={() => openManager('couple')}
        onPlushieInteract={handlePlushieInteract}
        onCatInteract={handleCatInteract}
      />

      {/* Top Glass HUD: Couple Anniversary Counter, Mood Switcher & Music */}
      {showInsideUI && (
        <TopBar
          profile={profile}
          mood={mood}
          isMusicPlaying={isMusicPlaying}
          onChangeMood={(next) => setMood(next)}
          onToggleMusic={handleToggleMusic}
          onOpenCoupleSettings={() => openManager('couple')}
        />
      )}

      {/* Cute Floating Toast Notification (adapts to Night Mode & iPhone safe-area) */}
      {toastMessage && showInsideUI && (
        <div className="pointer-events-none fixed top-[calc(max(0.75rem,env(safe-area-inset-top))+3.9rem)] left-1/2 z-30 max-w-[92vw] -translate-x-1/2">
          <div
            className={`${
              mood === 'night'
                ? 'pastel-glass-night text-[#fff4f6]'
                : 'pastel-glass text-[#7a5057]'
            } animate-pop-in truncate rounded-full px-4 py-2 text-xs font-semibold shadow-md`}
          >
            {toastMessage}
          </div>
        </div>
      )}

      {/* Photo Memory Detail Card (when zoomed on a frame) */}
      {selectedPhoto && showInsideUI && (
        <PhotoDetailCard
          photo={selectedPhoto}
          currentIndex={selectedIndex}
          totalPhotos={sortedPhotos.length}
          mood={mood}
          useBottomCard={viewport.useBottomCard}
          onClose={() => {
            setIsAutoTour(false);
            setSelectedPhotoId(null);
          }}
          onPrev={() => {
            setIsAutoTour(false);
            const prevIdx = (selectedIndex - 1 + sortedPhotos.length) % sortedPhotos.length;
            setSelectedPhotoId(sortedPhotos[prevIdx]?.id ?? null);
            musicBox.playCuteChime();
          }}
          onNext={() => {
            setIsAutoTour(false);
            const nextIdx = (selectedIndex + 1) % sortedPhotos.length;
            setSelectedPhotoId(sortedPhotos[nextIdx]?.id ?? null);
            musicBox.playCuteChime();
          }}
          onSendHeart={handleSendHeart}
          onEditPhoto={(photo) => openManager('photos', photo.slotIndex)}
        />
      )}

      {/* Bottom Floating Navigation & Walk Controls */}
      {showInsideUI && (
        <BottomControls
          mood={mood}
          photoCount={sortedPhotos.length}
          maxSlots={roomCount * SLOTS_PER_ROOM}
          activeRoomIndex={activeRoomIndex}
          roomPhotoCounts={roomPhotoCounts}
          isAutoTour={isAutoTour}
          isZoomed={Boolean(selectedPhoto)}
          useBottomCard={viewport.useBottomCard}
          walkInputRef={walkInputRef}
          onSelectRoom={(nextRoom) => {
            setIsAutoTour(false);
            setSelectedPhotoId(null);
            setActiveRoomIndex(nextRoom);
            const theme = getRoomTheme(nextRoom);
            showToast(`✨ เข้าสู่ ${theme.name} (${theme.badge})`);
          }}
          onToggleAutoTour={() => {
            if (sortedPhotos.length === 0) {
              showToast('ยังไม่มีรูปในแกลเลอรี่ กด "จัดการรูปภาพ" เพื่อเพิ่มรูปก่อนนะ');
              return;
            }
            setIsAutoTour((v) => !v);
          }}
          onResetView={() => {
            setIsAutoTour(false);
            setSelectedPhotoId(null);
            setResetTrigger((n) => n + 1);
          }}
          onOpenManager={() => openManager('photos')}
          onOpenShare={() => {
            setIsAutoTour(false);
            setShareOpen(true);
          }}
        />
      )}

      {/* Photo & Couple Settings Modal */}
      {managerOpen && (
        <GalleryManagerModal
          initialTab={managerTab}
          initialEditingSlot={managerEditSlot}
          initialRoomIndex={activeRoomIndex}
          roomCount={roomCount}
          profile={profile}
          photos={sortedPhotos}
          volume={volume}
          onAddRoom={() => setExtraRooms((n) => n + 1)}
          onChangeVolume={(v) => {
            setVolume(v);
            musicBox.setVolume(v);
          }}
          onSaveProfile={handleSaveProfile}
          onUpsertPhoto={handleUpsertPhoto}
          onDeletePhoto={handleDeletePhoto}
          onResetDefaults={handleResetDefaults}
          onClose={() => setManagerOpen(false)}
        />
      )}

      {/* Share / Export / Import Modal */}
      {shareOpen && (
        <ShareExportModal
          profile={profile}
          photos={sortedPhotos}
          mood={mood}
          onImportData={handleImportData}
          onClose={() => setShareOpen(false)}
        />
      )}

      {/* Porch Welcome Overlay (shows while standing outside the pastel cottage door) */}
      {entranceStage === 'welcome' && (
        <WelcomeOverlay
          profile={profile}
          soundEnabled={welcomeSoundEnabled}
          onToggleSound={() => setWelcomeSoundEnabled((v) => !v)}
          onEnter={handleEnterGallery}
        />
      )}
    </main>
  );
}
