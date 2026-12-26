import { useEffect, useRef, useState } from 'react';
import {
  CalendarHeart,
  Disc3,
  Heart,
  Moon,
  Pencil,
  Sun,
  Sunrise,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { CoupleProfile, LightingMood } from '../../types/gallery';
import { computeAnniversaryStats } from '../../utils/dateUtils';

interface TopBarProps {
  profile: CoupleProfile;
  mood: LightingMood;
  isMusicPlaying: boolean;
  onChangeMood: (mood: LightingMood) => void;
  onToggleMusic: () => void;
  onOpenCoupleSettings: () => void;
}

export function TopBar({
  profile,
  mood,
  isMusicPlaying,
  onChangeMood,
  onToggleMusic,
  onOpenCoupleSettings,
}: TopBarProps) {
  const [showCounterDetail, setShowCounterDetail] = useState(false);
  const counterWrapRef = useRef<HTMLDivElement>(null);
  const stats = computeAnniversaryStats(profile.anniversaryDate);
  const isNight = mood === 'night';

  // Close anniversary popover when tapping outside or pressing Escape
  useEffect(() => {
    if (!showCounterDetail) return;
    const onPointerDown = (e: PointerEvent) => {
      if (counterWrapRef.current && !counterWrapRef.current.contains(e.target as Node)) {
        setShowCounterDetail(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowCounterDetail(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [showCounterDetail]);

  const glassClass = isNight
    ? 'pastel-glass-night text-[#fff4f6]'
    : 'pastel-glass text-[#5a4242]';

  return (
    <header className="safe-top safe-x pointer-events-none fixed inset-x-0 top-0 z-20 flex items-start justify-between gap-2 sm:gap-3">
      {/* Left: Couple Badge & Live Anniversary Counter */}
      <div ref={counterWrapRef} className="pointer-events-auto relative min-w-0">
        <button
          type="button"
          onClick={() => setShowCounterDetail((v) => !v)}
          className={`${glassClass} group flex items-center gap-2 rounded-full px-2.5 py-1.5 text-left transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] sm:gap-3 sm:px-4 sm:py-2.5`}
          title="ดูรายละเอียดวันครบรอบ"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#ff9eb5] to-[#f47697] text-white shadow-sm sm:h-9 sm:w-9">
            <Heart className="animate-heart-beat h-3.5 w-3.5 fill-current sm:h-4 sm:w-4" />
          </span>
          <div className="min-w-0 leading-tight">
            <div className="font-cute flex items-center gap-1 truncate text-xs font-bold sm:gap-1.5 sm:text-base">
              <span className="truncate">{profile.nameA}</span>
              <span className="text-[#f07695]">&amp;</span>
              <span className="truncate">{profile.nameB}</span>
            </div>
            <div
              className={`flex items-center gap-1 text-[11px] sm:gap-1.5 sm:text-xs ${
                isNight ? 'text-[#f8c8d8]' : 'text-[#9e7178]'
              }`}
            >
              <span className="font-semibold text-[#eb6e8e]">
                {stats.totalDays.toLocaleString()} วัน
              </span>
              <span className="hidden opacity-75 sm:inline">ที่อยู่ด้วยกัน</span>
            </div>
          </div>
        </button>

        {/* Expandable Anniversary Detail Popover */}
        {showCounterDetail && (
          <div
            className={`${glassClass} animate-pop-in absolute top-full left-0 mt-2.5 w-[min(19rem,calc(100vw-1.5rem))] rounded-3xl p-4 sm:w-80`}
          >
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarHeart className="h-4 w-4 text-[#eb6e8e]" />
                <span className="font-cute text-sm font-bold">ตัวนับวันของเรา</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowCounterDetail(false);
                  onOpenCoupleSettings();
                }}
                className="flex items-center gap-1 rounded-full bg-[#ff9eb5]/20 px-2.5 py-1 text-xs font-medium text-[#e06383] transition hover:bg-[#ff9eb5]/35"
              >
                <Pencil className="h-3 w-3" />
                แก้ไข
              </button>
            </div>

            <div
              className={`rounded-2xl p-3 text-center ${
                isNight ? 'bg-white/10' : 'bg-[#fff3f5]'
              }`}
            >
              <div className="font-cute text-3xl font-bold text-[#eb6e8e]">
                {stats.totalDays.toLocaleString()} <span className="text-base">วัน</span>
              </div>
              <div className="mt-1 text-xs opacity-85">
                {stats.years > 0 ? `${stats.years} ปี ` : ''}
                {stats.months > 0 ? `${stats.months} เดือน ` : ''}
                {stats.days} วัน • ตั้งแต่ {stats.formattedStartThai}
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between text-xs opacity-85">
              <span>เป้าหมายถัดไป ({stats.nextMilestoneDays.toLocaleString()} วัน)</span>
              <span className="font-semibold text-[#e67390]">
                อีก {stats.daysUntilNextMilestone.toLocaleString()} วัน ✨
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Right: Mood Switcher & Music Toggle */}
      <div className="pointer-events-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
        {/* Lighting Mood Segmented Pill */}
        <div className={`${glassClass} flex items-center gap-0.5 rounded-full p-1 sm:gap-1`}>
          {(
            [
              { id: 'morning', label: 'เช้าละมุน', icon: Sun },
              { id: 'sunset', label: 'เย็นอบอุ่น', icon: Sunrise },
              { id: 'night', label: 'ดาวกลางคืน', icon: Moon },
            ] as const
          ).map(({ id, label, icon: Icon }) => {
            const active = mood === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChangeMood(id)}
                className={`flex h-8 w-8 items-center justify-center gap-1.5 rounded-full text-xs font-medium transition-all md:h-auto md:w-auto md:px-3 md:py-1.5 ${
                  active
                    ? isNight
                      ? 'bg-[#f49ab4] text-[#281e38] shadow-sm'
                      : 'bg-[#f48ba6] text-white shadow-sm'
                    : isNight
                      ? 'text-[#e3d7f2] hover:bg-white/10'
                      : 'text-[#876568] hover:bg-[#fae4e8]'
                }`}
                title={label}
                aria-label={label}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden md:inline">{label}</span>
              </button>
            );
          })}
        </div>

        {/* Music Box Toggle Pill */}
        <button
          type="button"
          onClick={onToggleMusic}
          className={`${glassClass} flex h-10 w-10 items-center justify-center gap-2 rounded-full text-xs font-medium transition-all hover:scale-[1.03] active:scale-[0.97] sm:h-auto sm:w-auto sm:px-3 sm:py-2`}
          title={isMusicPlaying ? 'ปิดเพลงคลอ' : 'เปิดเพลงคลอเบาๆ'}
          aria-label={isMusicPlaying ? 'ปิดเพลงคลอ' : 'เปิดเพลงคลอเบาๆ'}
        >
          {isMusicPlaying ? (
            <>
              <Disc3 className="animate-spin-slow h-4 w-4 text-[#eb6e8e]" />
              <Volume2 className="hidden h-3.5 w-3.5 text-[#eb6e8e] sm:block" />
              <span className="hidden sm:inline">กำลังเล่นเพลง</span>
            </>
          ) : (
            <>
              <VolumeX className="h-4 w-4 opacity-70" />
              <span className="hidden sm:inline opacity-75">เปิดเพลง</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
}
