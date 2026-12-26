import { useRef } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Heart, MapPin, Pencil, X } from 'lucide-react';
import type { LightingMood, PhotoItem } from '../../types/gallery';
import { formatThaiDate } from '../../utils/dateUtils';

interface PhotoDetailCardProps {
  photo: PhotoItem;
  currentIndex: number;
  totalPhotos: number;
  mood: LightingMood;
  useBottomCard: boolean;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSendHeart: (photo: PhotoItem) => void;
  onEditPhoto: (photo: PhotoItem) => void;
}

export function PhotoDetailCard({
  photo,
  currentIndex,
  totalPhotos,
  mood,
  useBottomCard,
  onClose,
  onPrev,
  onNext,
  onSendHeart,
  onEditPhoto,
}: PhotoDetailCardProps) {
  const touchStartX = useRef<number | null>(null);
  const isNight = mood === 'night';
  const glassClass = isNight
    ? 'pastel-glass-night text-[#fff4f6]'
    : 'pastel-glass text-[#5a4242]';

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(diff) > 52) {
      if (diff < 0) onNext();
      else onPrev();
    }
  };

  const containerClass = useBottomCard
    ? 'safe-bottom safe-x pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center'
    : 'pointer-events-none fixed top-1/2 right-5 z-30 -translate-y-1/2';

  const cardWidthClass = useBottomCard
    ? 'w-full max-w-md md:max-w-lg rounded-[26px] p-4 sm:p-5'
    : 'w-full max-w-[320px] rounded-[28px] p-4 sm:p-5';

  return (
    <aside className={containerClass}>
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className={`${glassClass} animate-pop-in pointer-events-auto ${cardWidthClass}`}
      >
        {/* Top Row: Tag + Frame Counter + Close */}
        <div className="mb-2 flex items-center justify-between gap-2 sm:mb-3">
          <div className="flex items-center gap-2">
            {photo.tag ? (
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold sm:px-3 sm:py-1 sm:text-xs ${
                  isNight
                    ? 'bg-[#ff9eb5]/25 text-[#ffd3df]'
                    : 'bg-[#fde5ec] text-[#d45d7b]'
                }`}
              >
                {photo.tag}
              </span>
            ) : (
              <span className="rounded-full bg-[#fde5ec] px-2.5 py-0.5 text-[11px] font-semibold text-[#d45d7b] sm:px-3 sm:py-1 sm:text-xs">
                ความทรงจำ 🩷
              </span>
            )}
            <span className="text-xs opacity-65">
              {currentIndex + 1} / {totalPhotos}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className={`flex h-8 w-8 items-center justify-center rounded-full transition ${
              isNight ? 'hover:bg-white/15' : 'hover:bg-[#f6dfe3]'
            }`}
            title="กลับมามองภาพรวม (Esc)"
            aria-label="ปิดการ์ดความทรงจำ"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Title & Date */}
        <h2 className="font-cute text-lg leading-snug font-bold sm:text-xl">{photo.title}</h2>

        <div
          className={`mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs ${
            isNight ? 'text-[#e5d2e8]' : 'text-[#967376]'
          }`}
        >
          {photo.date && (
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-[#eb7994]" />
              {formatThaiDate(photo.date)}
            </span>
          )}
          {photo.location && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-[#eb7994]" />
              {photo.location}
            </span>
          )}
        </div>

        {/* Heartfelt Caption Box (scrollable if long on compact iPhones) */}
        <div
          className={`cute-scroll mt-2.5 max-h-24 overflow-y-auto rounded-2xl p-3 text-xs leading-relaxed sm:mt-3.5 sm:max-h-40 sm:p-3.5 sm:text-sm ${
            isNight ? 'bg-white/10 text-[#fff5f8]' : 'bg-[#fff6f2] text-[#6a4e4e]'
          }`}
        >
          {photo.caption || 'ยังไม่ได้เขียนแคปชันความทรงจำ กดแก้ไขเพื่อเพิ่มเรื่องราวได้เลยนะ 🩷'}
        </div>

        {/* Heart Button + Edit Button */}
        <div className="mt-3 flex items-center justify-between gap-2 sm:mt-4">
          <button
            type="button"
            onClick={() => onSendHeart(photo)}
            className="group flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-[#ff85a2] to-[#f46b8e] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:scale-[1.04] hover:shadow-md active:scale-[0.95]"
          >
            <Heart className="h-3.5 w-3.5 fill-current transition-transform group-hover:scale-125" />
            <span>ส่งหัวใจ</span>
            <span className="rounded-full bg-white/25 px-2 py-0.5 text-[11px]">
              {photo.hearts}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onEditPhoto(photo)}
            className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-xs font-medium transition ${
              isNight
                ? 'bg-white/10 hover:bg-white/20'
                : 'bg-[#f8ece7] text-[#7a5a5a] hover:bg-[#f2dfd9]'
            }`}
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>เปลี่ยนรูป / แก้ไข</span>
          </button>
        </div>

        {/* Prev / Next Gallery Navigation */}
        <div
          className={`mt-3 flex items-center justify-between border-t pt-2.5 sm:mt-4 sm:pt-3.5 ${
            isNight ? 'border-white/15' : 'border-[#f1dcd7]'
          }`}
        >
          <button
            type="button"
            onClick={onPrev}
            className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium transition ${
              isNight ? 'hover:bg-white/10' : 'hover:bg-[#fae7eb]'
            }`}
          >
            <ChevronLeft className="h-4 w-4" />
            <span>รูปก่อนหน้า</span>
          </button>

          {useBottomCard && (
            <span className="text-[10px] opacity-55">ปัดซ้าย-ขวาได้</span>
          )}

          <button
            type="button"
            onClick={onNext}
            className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium transition ${
              isNight ? 'hover:bg-white/10' : 'hover:bg-[#fae7eb]'
            }`}
          >
            <span>รูปถัดไป</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
