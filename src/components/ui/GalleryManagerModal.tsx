import { useRef, useState } from 'react';
import {
  Check,
  Heart,
  ImagePlus,
  Music,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { CoupleProfile, FrameStyle, PhotoItem } from '../../types/gallery';
import {
  FRAME_SLOTS,
  FRAME_STYLE_PALETTE,
  SLOTS_PER_ROOM,
  getRoomIndexFromSlot,
  getRoomTheme,
  getSlotLayout,
} from '../../data/frameLayouts';
import { compressImageFile, readFileAsDataUrl } from '../../utils/storage';

interface GalleryManagerModalProps {
  initialTab: 'photos' | 'couple';
  initialEditingSlot?: number | null;
  initialRoomIndex?: number;
  roomCount: number;
  profile: CoupleProfile;
  photos: PhotoItem[];
  volume: number;
  onAddRoom: () => void;
  onChangeVolume: (v: number) => void;
  onSaveProfile: (profile: CoupleProfile) => void;
  onUpsertPhoto: (photo: PhotoItem) => void;
  onDeletePhoto: (slotIndex: number) => void;
  onResetDefaults: () => void;
  onClose: () => void;
}

export function GalleryManagerModal({
  initialTab,
  initialEditingSlot = null,
  initialRoomIndex = 0,
  roomCount,
  profile,
  photos,
  volume,
  onAddRoom,
  onChangeVolume,
  onSaveProfile,
  onUpsertPhoto,
  onDeletePhoto,
  onResetDefaults,
  onClose,
}: GalleryManagerModalProps) {
  const [tab, setTab] = useState<'photos' | 'couple'>(initialTab);
  const [selectedRoom, setSelectedRoom] = useState<number>(
    initialEditingSlot !== null ? getRoomIndexFromSlot(initialEditingSlot) : initialRoomIndex
  );
  const [editingSlot, setEditingSlot] = useState<number | null>(initialEditingSlot);

  // Photo editor draft state
  const existingForSlot =
    editingSlot !== null ? photos.find((p) => p.slotIndex === editingSlot) ?? null : null;

  const [draftTitle, setDraftTitle] = useState(existingForSlot?.title ?? '');
  const [draftDate, setDraftDate] = useState(
    existingForSlot?.date ?? new Date().toISOString().slice(0, 10)
  );
  const [draftLocation, setDraftLocation] = useState(existingForSlot?.location ?? '');
  const [draftTag, setDraftTag] = useState(existingForSlot?.tag ?? '');
  const [draftCaption, setDraftCaption] = useState(existingForSlot?.caption ?? '');
  const [draftImageUrl, setDraftImageUrl] = useState(existingForSlot?.imageUrl ?? '');
  const [draftFrameStyle, setDraftFrameStyle] = useState<FrameStyle>(
    existingForSlot?.frameStyle ??
      (editingSlot !== null ? getSlotLayout(editingSlot).defaultFrameStyle : 'blush')
  );
  const [uploadError, setUploadError] = useState('');
  const [isCompressing, setIsCompressing] = useState(false);

  // Couple profile draft state
  const [nameA, setNameA] = useState(profile.nameA);
  const [nameB, setNameB] = useState(profile.nameB);
  const [anniversaryDate, setAnniversaryDate] = useState(profile.anniversaryDate);
  const [galleryTitle, setGalleryTitle] = useState(profile.galleryTitle);
  const [subtitle, setSubtitle] = useState(profile.subtitle);
  const [customAudioUrl, setCustomAudioUrl] = useState(profile.customAudioUrl ?? '');
  const [customAudioName, setCustomAudioName] = useState(profile.customAudioName ?? '');
  const [savedToast, setSavedToast] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);

  const openSlotEditor = (globalSlotIndex: number) => {
    const existing = photos.find((p) => p.slotIndex === globalSlotIndex);
    const slotLayout = getSlotLayout(globalSlotIndex);
    setEditingSlot(globalSlotIndex);
    setDraftTitle(existing?.title ?? '');
    setDraftDate(existing?.date ?? new Date().toISOString().slice(0, 10));
    setDraftLocation(existing?.location ?? '');
    setDraftTag(existing?.tag ?? 'ความทรงจำ 🩷');
    setDraftCaption(existing?.caption ?? '');
    setDraftImageUrl(existing?.imageUrl ?? '');
    setDraftFrameStyle(existing?.frameStyle ?? slotLayout.defaultFrameStyle);
    setUploadError('');
  };

  const handleImageFiles = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('กรุณาเลือกไฟล์รูปภาพ (JPG, PNG, WebP)');
      return;
    }
    setUploadError('');
    setIsCompressing(true);
    try {
      const dataUrl = await compressImageFile(file, 1400, 0.86);
      setDraftImageUrl(dataUrl);
      if (!draftTitle.trim()) {
        setDraftTitle(file.name.replace(/\.[^.]+$/, ''));
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'ไม่สามารถโหลดรูปภาพได้');
    } finally {
      setIsCompressing(false);
    }
  };

  const handleAudioFile = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      setUploadError('ไฟล์เพลงใหญ่เกิน 15MB กรุณาเลือกไฟล์ขนาดเล็กกว่านี้');
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setCustomAudioUrl(dataUrl);
      setCustomAudioName(file.name);
      setUploadError('');
    } catch {
      setUploadError('ไม่สามารถอ่านไฟล์เสียงได้');
    }
  };

  const handleSavePhoto = () => {
    if (editingSlot === null) return;
    if (!draftImageUrl) {
      setUploadError('กรุณาอัปโหลดรูปภาพก่อนบันทึกนะ');
      return;
    }
    const existing = photos.find((p) => p.slotIndex === editingSlot);
    onUpsertPhoto({
      id: existing?.id ?? `photo-slot-${editingSlot}-${Date.now()}`,
      slotIndex: editingSlot,
      title: draftTitle.trim() || 'ความทรงจำของเรา',
      date: draftDate,
      location: draftLocation.trim(),
      tag: draftTag.trim(),
      caption: draftCaption.trim(),
      imageUrl: draftImageUrl,
      frameStyle: draftFrameStyle,
      hearts: existing?.hearts ?? 1,
      isSample: false,
    });
    setEditingSlot(null);
    setSavedToast(
      import.meta.env.DEV
        ? 'บันทึกถาวรลงไฟล์โปรเจกต์เรียบร้อยแล้ว 🩷'
        : 'บันทึกรูปขึ้นผนัง 3D เรียบร้อยแล้ว 🩷'
    );
    window.setTimeout(() => setSavedToast(''), 2800);
  };

  const handleSaveCoupleProfile = () => {
    onSaveProfile({
      nameA: nameA.trim() || 'เรา',
      nameB: nameB.trim() || 'เธอ',
      anniversaryDate: anniversaryDate || '2024-02-14',
      galleryTitle: galleryTitle.trim() || 'Our Little Memory Gallery',
      subtitle: subtitle.trim(),
      customAudioUrl: customAudioUrl || undefined,
      customAudioName: customAudioName || undefined,
    });
    setSavedToast(
      import.meta.env.DEV
        ? 'บันทึกถาวรลงโปรเจกต์แล้ว! ป้ายในห้องอัปเดตทันที ✨'
        : 'บันทึกข้อมูลคู่รักแล้ว! ป้ายในห้องอัปเดตทันที ✨'
    );
    window.setTimeout(() => setSavedToast(''), 2800);
  };

  return (
    <div
      className="safe-top safe-bottom safe-x fixed inset-0 z-40 flex items-center justify-center bg-[#3a2832]/45 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-pop-in flex max-h-[88dvh] w-full max-w-3xl flex-col overflow-hidden rounded-[28px] border-2 border-white/90 bg-[#fffaf6] text-[#5a4242] shadow-2xl sm:rounded-[32px]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#f3e1db] bg-gradient-to-r from-[#fff1f4] via-[#fff8f0] to-[#f4f9f5] px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-cute text-lg font-bold text-[#68474b] sm:text-xl">
              ✨ ตกแต่งแกลเลอรี่ของเรา
            </h2>
            <p className="text-xs text-[#9c797c]">
              อัปโหลดรูปคู่ แก้ไขแคปชัน เปลี่ยนสีกรอบ หรือตั้งชื่อกับวันครบรอบได้ทันที
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/80 text-[#7d5c60] shadow-sm transition hover:bg-[#fde2e8]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center justify-between gap-2 border-b border-[#f5e6e0] bg-[#fffcf9] px-5 py-2.5 sm:px-6">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setTab('photos');
                setEditingSlot(null);
                setUploadError('');
              }}
              className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition sm:text-sm ${
                tab === 'photos'
                  ? 'bg-[#f48ba6] text-white shadow-sm'
                  : 'bg-[#f8ece7] text-[#7c5d60] hover:bg-[#f5dde2]'
              }`}
            >
              <ImagePlus className="h-4 w-4" />
              <span>รูปภาพทั้งหมด ({photos.length} รูป)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('couple');
                setEditingSlot(null);
                setUploadError('');
              }}
              className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition sm:text-sm ${
                tab === 'couple'
                  ? 'bg-[#f48ba6] text-white shadow-sm'
                  : 'bg-[#f8ece7] text-[#7c5d60] hover:bg-[#f5dde2]'
              }`}
            >
              <Heart className="h-4 w-4" />
              <span>ข้อมูลคู่รัก &amp; เพลง</span>
            </button>
          </div>

          {savedToast && (
            <span className="hidden items-center gap-1 rounded-full bg-[#e6f6ec] px-3 py-1 text-xs font-medium text-[#3b7f58] sm:inline-flex">
              <Check className="h-3.5 w-3.5" />
              {savedToast}
            </span>
          )}
        </div>

        {/* Body */}
        <div className="cute-scroll flex-1 overflow-y-auto p-5 sm:p-6">
          {tab === 'photos' && editingSlot === null && (
            <div className="space-y-4">
              {/* Room Tabs + Add Unlimited Room Button */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {Array.from({ length: roomCount }, (_, rIdx) => {
                    const countInRoom = photos.filter(
                      (p) => getRoomIndexFromSlot(p.slotIndex) === rIdx
                    ).length;
                    const theme = getRoomTheme(rIdx);
                    const active = selectedRoom === rIdx;
                    return (
                      <button
                        key={rIdx}
                        type="button"
                        onClick={() => setSelectedRoom(rIdx)}
                        className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                          active
                            ? 'bg-[#f48ba6] text-white shadow-xs'
                            : 'bg-[#f7ece8] text-[#7c5d60] hover:bg-[#f5dde2]'
                        }`}
                      >
                        <span>
                          {theme.name} ({countInRoom}/{SLOTS_PER_ROOM})
                        </span>
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => {
                      const nextIdx = roomCount;
                      onAddRoom();
                      setSelectedRoom(nextIdx);
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-dashed border-[#e5a8b8] bg-[#fff5f7] px-3 py-1.5 text-xs font-semibold text-[#cf5d7a] transition hover:bg-[#fde7ed]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    เพิ่มห้องใหม่
                  </button>
                </div>
                <span className="text-[11px] text-[#a68387]">
                  {getRoomTheme(selectedRoom).badge}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {FRAME_SLOTS.map((slot) => {
                  const globalSlot = selectedRoom * SLOTS_PER_ROOM + slot.slotIndex;
                  const photo = photos.find((p) => p.slotIndex === globalSlot);
                  const swatch =
                    FRAME_STYLE_PALETTE[photo?.frameStyle ?? slot.defaultFrameStyle]?.swatch ??
                    '#f1b8c2';

                  return (
                    <button
                      key={globalSlot}
                      type="button"
                      onClick={() => openSlotEditor(globalSlot)}
                      className="group flex items-center gap-3.5 rounded-2xl border border-[#f2dfd9] bg-white p-3 text-left transition-all hover:-translate-y-0.5 hover:border-[#f4a5b8] hover:shadow-md"
                    >
                      {photo ? (
                        <div className="relative h-18 w-18 shrink-0 overflow-hidden rounded-xl border-2 border-[#f8e6e0]">
                          <img
                            src={photo.imageUrl}
                            alt={photo.title}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                          <span
                            className="absolute right-1 bottom-1 h-3 w-3 rounded-full border border-white shadow-xs"
                            style={{ backgroundColor: swatch }}
                          />
                        </div>
                      ) : (
                        <div className="flex h-18 w-18 shrink-0 flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#eac7cf] bg-[#fff5f7] text-[#df8aa0]">
                          <Plus className="h-5 w-5" />
                          <span className="text-[10px]">เพิ่มรูป</span>
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-medium text-[#b5878d]">
                          ห้อง {selectedRoom + 1} • ช่องที่ {slot.slotIndex + 1} ({slot.label})
                        </div>
                        <div className="font-cute truncate text-sm font-bold text-[#5a4242]">
                          {photo ? photo.title : 'ช่องว่าง (กดเพื่อเพิ่มรูป)'}
                        </div>
                        <div className="mt-0.5 truncate text-xs text-[#9c7b7e]">
                          {photo
                            ? photo.caption || 'กดเพื่อแก้ไขรูปหรือแคปชัน'
                            : slot.isPolaroid
                              ? 'แสดงเป็นกรอบโพลารอยด์น่ารักบนผนัง'
                              : 'แสดงเป็นกรอบรูปแกลเลอรี่บนผนัง'}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between rounded-2xl bg-[#fff4f0] px-4 py-3 text-xs text-[#8d6b6d]">
                <span>
                  {import.meta.env.DEV
                    ? '💾 แก้คำ/รูปที่นี่แล้วจะบันทึกถาวรลง public/gallery-data.json อัตโนมัติทันที'
                    : '💡 เพิ่มห้องใหม่ได้ไม่จำกัด และข้อมูลจะบันทึกอัตโนมัติในเบราว์เซอร์นี้'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (!window.confirm('ต้องการคืนค่ารูปและข้อความกลับเป็นค่าเริ่มต้นทั้งหมดใช่ไหม?')) {
                      return;
                    }
                    onResetDefaults();
                    setSelectedRoom(0);
                    setSavedToast('คืนค่ารูปและข้อความเริ่มต้นแล้ว 🩷');
                    window.setTimeout(() => setSavedToast(''), 2500);
                  }}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-3 py-1.5 font-medium text-[#a36f74] shadow-xs transition hover:bg-[#fde8ed]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  คืนค่ารูปเริ่มต้น
                </button>
              </div>
            </div>
          )}

          {/* Individual Photo Slot Editor */}
          {tab === 'photos' && editingSlot !== null && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setEditingSlot(null)}
                  className="text-xs font-semibold text-[#d46884] hover:underline"
                >
                  ← กลับไปดูทุกช่องกรอบรูป
                </button>
                <span className="rounded-full bg-[#fde9ee] px-3 py-1 text-xs font-medium text-[#c05d77]">
                  ห้อง {getRoomIndexFromSlot(editingSlot) + 1} • ช่องที่{' '}
                  {(editingSlot % SLOTS_PER_ROOM) + 1}: {getSlotLayout(editingSlot).label}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-5">
                {/* Left: Drag & Drop Photo Uploader */}
                <div className="sm:col-span-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => void handleImageFiles(e.target.files)}
                  />
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      void handleImageFiles(e.dataTransfer.files);
                    }}
                    className="group relative flex aspect-[4/3] max-h-56 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-3xl border-2 border-dashed border-[#eabcc7] bg-[#fff5f7] transition hover:border-[#eb7b98] sm:aspect-[4/5] sm:max-h-none"
                  >
                    {draftImageUrl ? (
                      <>
                        <img
                          src={draftImageUrl}
                          alt="Preview"
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#3a252d]/45 text-white opacity-0 transition group-hover:opacity-100">
                          <Upload className="mb-1 h-6 w-6" />
                          <span className="text-xs font-semibold">คลิกหรือลากรูปใหม่มาวาง</span>
                        </div>
                      </>
                    ) : (
                      <div className="p-4 text-center text-[#c97e91]">
                        <Upload className="mx-auto mb-2 h-8 w-8" />
                        <p className="font-cute text-sm font-bold">
                          {isCompressing ? 'กำลังย่อขนาดรูป...' : 'คลิกหรือลากรูปคู่มาวาง'}
                        </p>
                        <p className="mt-1 text-[11px] opacity-80">รองรับ JPG, PNG, WebP</p>
                      </div>
                    )}
                  </div>

                  {/* Frame Color Swatches */}
                  <div className="mt-3">
                    <label className="mb-1.5 block text-xs font-semibold text-[#7d5e61]">
                      สีกรอบรูป 3D
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {(Object.keys(FRAME_STYLE_PALETTE) as FrameStyle[]).map((styleKey) => {
                        const p = FRAME_STYLE_PALETTE[styleKey];
                        const active = draftFrameStyle === styleKey;
                        return (
                          <button
                            key={styleKey}
                            type="button"
                            onClick={() => setDraftFrameStyle(styleKey)}
                            className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                              active
                                ? 'border-[#e87292] bg-[#fff0f4] text-[#c75272] shadow-xs'
                                : 'border-[#efe0dc] bg-white text-[#7e6265] hover:bg-[#fff8f6]'
                            }`}
                          >
                            <span
                              className="h-3 w-3 rounded-full border border-black/10"
                              style={{ backgroundColor: p.swatch }}
                            />
                            {p.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Right: Metadata Fields */}
                <div className="space-y-3 sm:col-span-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#7d5e61]">
                      ชื่อความทรงจำ
                    </label>
                    <input
                      type="text"
                      value={draftTitle}
                      onChange={(e) => setDraftTitle(e.target.value)}
                      placeholder="เช่น เดตแรกของเราที่คาเฟ่"
                      className="w-full rounded-2xl border border-[#eedbd5] bg-white px-3.5 py-2.5 text-base outline-none focus:border-[#f08aa5] sm:text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#7d5e61]">
                        วันที่
                      </label>
                      <input
                        type="date"
                        value={draftDate}
                        onChange={(e) => setDraftDate(e.target.value)}
                        className="w-full rounded-2xl border border-[#eedbd5] bg-white px-3 py-2 text-base outline-none focus:border-[#f08aa5] sm:text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#7d5e61]">
                        แท็กสั้นๆ
                      </label>
                      <input
                        type="text"
                        value={draftTag}
                        onChange={(e) => setDraftTag(e.target.value)}
                        placeholder="เช่น ทริปทะเล 🌊"
                        className="w-full rounded-2xl border border-[#eedbd5] bg-white px-3 py-2 text-base outline-none focus:border-[#f08aa5] sm:text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#7d5e61]">
                      สถานที่
                    </label>
                    <input
                      type="text"
                      value={draftLocation}
                      onChange={(e) => setDraftLocation(e.target.value)}
                      placeholder="เช่น หาดบางแสน, สยาม, คาเฟ่แถวบ้าน"
                      className="w-full rounded-2xl border border-[#eedbd5] bg-white px-3.5 py-2 text-base outline-none focus:border-[#f08aa5] sm:text-sm"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#7d5e61]">
                      เรื่องราว / แคปชันความทรงจำ
                    </label>
                    <textarea
                      rows={4}
                      value={draftCaption}
                      onChange={(e) => setDraftCaption(e.target.value)}
                      placeholder="เล่าเรื่องน่ารักๆ ของวันนั้นให้แฟนอ่านเวลาเปิดดู..."
                      className="w-full resize-none rounded-2xl border border-[#eedbd5] bg-white px-3.5 py-2.5 text-base outline-none focus:border-[#f08aa5] sm:text-sm"
                    />
                  </div>

                  {uploadError && (
                    <p className="rounded-xl bg-[#ffebef] px-3 py-2 text-xs font-medium text-[#d44c6a]">
                      {uploadError}
                    </p>
                  )}

                  <div className="flex items-center justify-between pt-1">
                    {photos.some((p) => p.slotIndex === editingSlot) ? (
                      <button
                        type="button"
                        onClick={() => {
                          onDeletePhoto(editingSlot);
                          setEditingSlot(null);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#ffedf0] px-3.5 py-2 text-xs font-semibold text-[#d9536f] transition hover:bg-[#ffdce3]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        นำรูปออกจากกรอบ
                      </button>
                    ) : (
                      <span />
                    )}

                    <button
                      type="button"
                      onClick={handleSavePhoto}
                      disabled={isCompressing}
                      className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#ff87a4] to-[#f49c8d] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:scale-[1.02] hover:shadow-md disabled:opacity-50"
                    >
                      <Check className="h-4 w-4" />
                      บันทึกลงกรอบ 3D
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Couple Profile & Music Settings */}
          {tab === 'couple' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#7d5e61]">
                    ชื่อเรา (คนแรก)
                  </label>
                  <input
                    type="text"
                    value={nameA}
                    onChange={(e) => setNameA(e.target.value)}
                    placeholder="เช่น Minnie"
                    className="w-full rounded-2xl border border-[#eedbd5] bg-white px-3.5 py-2.5 text-base outline-none focus:border-[#f08aa5] sm:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#7d5e61]">
                    ชื่อแฟน (คนที่สอง)
                  </label>
                  <input
                    type="text"
                    value={nameB}
                    onChange={(e) => setNameB(e.target.value)}
                    placeholder="เช่น Beam"
                    className="w-full rounded-2xl border border-[#eedbd5] bg-white px-3.5 py-2.5 text-base outline-none focus:border-[#f08aa5] sm:text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#7d5e61]">
                    วันเริ่มคบกัน (Anniversary Date)
                  </label>
                  <input
                    type="date"
                    value={anniversaryDate}
                    onChange={(e) => setAnniversaryDate(e.target.value)}
                    className="w-full rounded-2xl border border-[#eedbd5] bg-white px-3.5 py-2.5 text-base outline-none focus:border-[#f08aa5] sm:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#7d5e61]">
                    ชื่อป้ายบนผนังแกลเลอรี่ 3D
                  </label>
                  <input
                    type="text"
                    value={galleryTitle}
                    onChange={(e) => setGalleryTitle(e.target.value)}
                    placeholder="Our Little Memory Gallery"
                    className="w-full rounded-2xl border border-[#eedbd5] bg-white px-3.5 py-2.5 text-base outline-none focus:border-[#f08aa5] sm:text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#7d5e61]">
                  ข้อความต้อนรับใต้ชื่อแกลเลอรี่
                </label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="ทุกช่วงเวลาธรรมดา กลายเป็นความทรงจำพิเศษเมื่อมีเธอ 🩷"
                  className="w-full rounded-2xl border border-[#eedbd5] bg-white px-3.5 py-2.5 text-base outline-none focus:border-[#f08aa5] sm:text-sm"
                />
              </div>

              {/* Music Settings Card */}
              <div className="rounded-3xl border border-[#f2dfd9] bg-[#fff5f2] p-4">
                <div className="mb-3 flex items-center gap-2">
                  <Music className="h-4 w-4 text-[#e8708f]" />
                  <span className="font-cute text-sm font-bold">เพลงประกอบแกลเลอรี่</span>
                </div>

                <div className="mb-3 flex items-center gap-3">
                  <span className="text-xs text-[#8d6b6d]">ระดับเสียง</span>
                  <input
                    type="range"
                    min={0.05}
                    max={0.85}
                    step={0.05}
                    value={volume}
                    onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
                    className="h-2 flex-1 cursor-pointer accent-[#f482a0]"
                  />
                  <span className="w-10 text-right text-xs font-semibold text-[#c9627d]">
                    {Math.round((volume / 0.85) * 100)}%
                  </span>
                </div>

                <input
                  ref={audioInputRef}
                  type="file"
                  accept="audio/*"
                  className="hidden"
                  onChange={(e) => void handleAudioFile(e.target.files)}
                />

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white px-3.5 py-2.5 text-xs">
                  <div className="truncate text-[#6e5054]">
                    {customAudioUrl ? (
                      <span>🎵 เพลงของคุณ: <strong>{customAudioName || 'Custom Audio'}</strong></span>
                    ) : (
                      <span>🎶 กำลังใช้: <strong>Cozy Pastel Music Box (กล่องดนตรีในตัว)</strong></span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => audioInputRef.current?.click()}
                      className="rounded-full bg-[#fde8ee] px-3 py-1 font-semibold text-[#cf5d7a] transition hover:bg-[#fad6e0]"
                    >
                      อัปโหลดเพลง MP3 เอง
                    </button>
                    {customAudioUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setCustomAudioUrl('');
                          setCustomAudioName('');
                        }}
                        className="rounded-full bg-[#f5ebe7] px-3 py-1 text-[#876568] hover:bg-[#ebd9d3]"
                      >
                        ใช้กล่องดนตรีเดิม
                      </button>
                    )}
                  </div>
                </div>
                {uploadError && (
                  <p className="mt-2.5 rounded-xl bg-[#ffebef] px-3 py-2 text-xs font-medium text-[#d44c6a]">
                    {uploadError}
                  </p>
                )}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleSaveCoupleProfile}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#ff87a4] to-[#f49c8d] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:scale-[1.02] hover:shadow-md"
                >
                  <Check className="h-4 w-4" />
                  บันทึกข้อมูลคู่รัก
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
