import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  DoorOpen,
  Gift,
  Home,
  Images,
  Pause,
  Play,
  Sparkles,
} from 'lucide-react';
import type { LightingMood } from '../../types/gallery';
import { getRoomTheme } from '../../data/frameLayouts';

interface BottomControlsProps {
  mood: LightingMood;
  photoCount: number;
  maxSlots: number;
  activeRoomIndex: number;
  roomPhotoCounts: number[];
  isAutoTour: boolean;
  isZoomed: boolean;
  useBottomCard: boolean;
  walkInputRef: React.MutableRefObject<{ forward: number; right: number }>;
  onSelectRoom: (roomIndex: number) => void;
  onToggleAutoTour: () => void;
  onResetView: () => void;
  onOpenManager: () => void;
  onOpenShare: () => void;
}

export function BottomControls({
  mood,
  photoCount,
  maxSlots,
  activeRoomIndex,
  roomPhotoCounts,
  isAutoTour,
  isZoomed,
  useBottomCard,
  walkInputRef,
  onSelectRoom,
  onToggleAutoTour,
  onResetView,
  onOpenManager,
  onOpenShare,
}: BottomControlsProps) {
  // On portrait iPhone/iPad while zoomed into a photo, hide bottom dock so the Memory Card sits cleanly at the bottom
  if (useBottomCard && isZoomed) {
    return null;
  }

  const isNight = mood === 'night';
  const glassClass = isNight
    ? 'pastel-glass-night text-[#fff4f6]'
    : 'pastel-glass text-[#5a4242]';

  const setWalk = (forward: number, right: number) => {
    walkInputRef.current.forward = forward;
    walkInputRef.current.right = right;
  };

  return (
    <div className="safe-bottom safe-x pointer-events-none fixed inset-x-0 bottom-0 z-20 flex flex-col items-center gap-2">
      {/* Subtle Walkthrough Hint + Compact Touch/Mouse Walk Pad (hidden when zoomed) */}
      {!isZoomed && (
        <div className="flex w-full items-end justify-between px-1">
          {/* Compact On-Screen Walk D-Pad (Bottom Left) */}
          <div
            className={`${glassClass} pointer-events-auto hidden flex-col items-center gap-1 rounded-2xl p-1.5 sm:flex`}
            title="กดค้างเพื่อเดินชมในห้อง (หรือใช้ปุ่ม WASD)"
          >
            <button
              type="button"
              onPointerDown={() => setWalk(1, 0)}
              onPointerUp={() => setWalk(0, 0)}
              onPointerLeave={() => setWalk(0, 0)}
              className="flex h-7 w-7 items-center justify-center rounded-xl transition hover:bg-[#f48ba6]/25 active:bg-[#f48ba6] active:text-white"
              aria-label="เดินไปข้างหน้า"
            >
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onPointerDown={() => setWalk(0, -1)}
                onPointerUp={() => setWalk(0, 0)}
                onPointerLeave={() => setWalk(0, 0)}
                className="flex h-7 w-7 items-center justify-center rounded-xl transition hover:bg-[#f48ba6]/25 active:bg-[#f48ba6] active:text-white"
                aria-label="เดินไปทางซ้าย"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onPointerDown={() => setWalk(-1, 0)}
                onPointerUp={() => setWalk(0, 0)}
                onPointerLeave={() => setWalk(0, 0)}
                className="flex h-7 w-7 items-center justify-center rounded-xl transition hover:bg-[#f48ba6]/25 active:bg-[#f48ba6] active:text-white"
                aria-label="เดินถอยหลัง"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onPointerDown={() => setWalk(0, 1)}
                onPointerUp={() => setWalk(0, 0)}
                onPointerLeave={() => setWalk(0, 0)}
                className="flex h-7 w-7 items-center justify-center rounded-xl transition hover:bg-[#f48ba6]/25 active:bg-[#f48ba6] active:text-white"
                aria-label="เดินไปทางขวา"
              >
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Interactive Tips Pill (Bottom Right) */}
          <div
            className={`${glassClass} hidden items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] opacity-90 lg:flex`}
          >
            <Sparkles className="h-3.5 w-3.5 text-[#eb6e8e]" />
            <span>คลิกที่รูปเพื่อซูม • ลากหมุนห้อง • กดน้องตุ๊กตา / เครื่องเล่นแผ่นเสียง / โคมไฟได้นะ!</span>
          </div>
        </div>
      )}

      {/* Multi-Room Switcher Pill */}
      {roomPhotoCounts.length > 1 && (
        <div
          className={`${glassClass} pointer-events-auto flex items-center gap-1 rounded-full p-1`}
        >
          <span className="hidden items-center gap-1 px-2 text-[11px] font-medium opacity-75 sm:inline-flex">
            <DoorOpen className="h-3.5 w-3.5 text-[#eb7994]" />
            <span>ห้อง:</span>
          </span>
          {roomPhotoCounts.map((count, rIdx) => {
            const active = activeRoomIndex === rIdx;
            const theme = getRoomTheme(rIdx);
            return (
              <button
                key={rIdx}
                type="button"
                onClick={() => onSelectRoom(rIdx)}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                  active
                    ? isNight
                      ? 'bg-[#f49ab4] text-[#281e38] shadow-sm'
                      : 'bg-[#f48ba6] text-white shadow-sm'
                    : isNight
                      ? 'text-[#e3d7f2] hover:bg-white/10'
                      : 'text-[#876568] hover:bg-[#fae4e8]'
                }`}
                title={`${theme.name} — ${theme.badge}`}
              >
                <span>{theme.name}</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                    active ? 'bg-white/25' : isNight ? 'bg-white/10' : 'bg-[#f5e3e7]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Main Centered Action Dock */}
      <nav
        className={`${glassClass} pointer-events-auto flex max-w-full items-center justify-center gap-1 rounded-full px-2 py-1.5 sm:gap-2 sm:px-3 sm:py-2`}
      >
        <button
          type="button"
          onClick={onToggleAutoTour}
          className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-xs font-semibold transition-all hover:scale-[1.03] active:scale-[0.97] sm:px-3.5 sm:text-sm ${
            isAutoTour
              ? 'bg-gradient-to-r from-[#ff8ba7] to-[#f47296] text-white shadow-md'
              : isNight
                ? 'bg-white/10 text-[#ffeef3] hover:bg-white/20'
                : 'bg-[#fde9ee] text-[#b9526d] hover:bg-[#fbd8e1]'
          }`}
        >
          {isAutoTour ? <Pause className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> : <Play className="h-3.5 w-3.5 sm:h-4 sm:w-4" />}
          <span className="sm:hidden">{isAutoTour ? 'หยุด' : 'ทัวร์'}</span>
          <span className="hidden sm:inline">{isAutoTour ? 'หยุดทัวร์' : 'พาเดินชม'}</span>
        </button>

        <button
          type="button"
          onClick={onResetView}
          className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-2 text-xs font-medium transition-all hover:scale-[1.03] active:scale-[0.97] sm:px-3 sm:text-sm ${
            isNight ? 'hover:bg-white/10' : 'hover:bg-[#fae8e2]'
          }`}
          title="กลับมามองภาพรวมทั้งห้อง"
          aria-label="กลับมามองภาพรวมทั้งห้อง"
        >
          <Home className="h-4 w-4 text-[#eb7994]" />
          <span className="hidden sm:inline">มุมภาพรวม</span>
        </button>

        <div className={`h-5 w-px shrink-0 ${isNight ? 'bg-white/15' : 'bg-[#e6ccc6]'}`} />

        <button
          type="button"
          onClick={onOpenManager}
          className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-[#f792ab] to-[#f4a593] px-3 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:scale-[1.03] hover:shadow-md active:scale-[0.97] sm:px-4 sm:text-sm"
        >
          <Images className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          <span className="sm:hidden">รูปภาพ</span>
          <span className="hidden sm:inline">จัดการรูปภาพ</span>
          <span className="rounded-full bg-white/25 px-1.5 py-0.5 text-[10px] sm:text-[11px]">
            {photoCount}/{maxSlots}
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenShare}
          className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-2 text-xs font-medium transition-all hover:scale-[1.03] active:scale-[0.97] sm:px-3.5 sm:text-sm ${
            isNight
              ? 'bg-white/10 hover:bg-white/20'
              : 'bg-[#fff1dc] text-[#9b6c46] hover:bg-[#fce5c2]'
          }`}
          title="แชร์ให้แฟน"
          aria-label="แชร์ให้แฟน"
        >
          <Gift className="h-4 w-4" />
          <span className="hidden sm:inline">แชร์ให้แฟน</span>
        </button>
      </nav>
    </div>
  );
}
