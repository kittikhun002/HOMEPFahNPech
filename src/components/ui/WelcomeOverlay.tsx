import { DoorOpen, Heart, Music, Sparkles, VolumeX } from 'lucide-react';
import type { CoupleProfile } from '../../types/gallery';
import { computeAnniversaryStats } from '../../utils/dateUtils';

interface WelcomeOverlayProps {
  profile: CoupleProfile;
  onEnter: (withMusic: boolean) => void;
}

export function WelcomeOverlay({ profile, onEnter }: WelcomeOverlayProps) {
  const stats = computeAnniversaryStats(profile.anniversaryDate);

  return (
    <div className="safe-bottom safe-x pointer-events-none fixed inset-x-0 bottom-0 z-50 flex flex-col items-center justify-end pb-5 sm:pb-7">
      {/* Sleek Floating Porch Welcome Card positioned cleanly at the bottom so the 3D pastel house & front door shine unobstructed above! */}
      <div className="animate-pop-in pointer-events-auto relative w-full max-w-md overflow-hidden rounded-[30px] border-2 border-white/90 bg-[#fffbf7]/86 p-5 text-center text-[#5a4242] shadow-[0_20px_50px_rgba(120,76,82,0.24)] backdrop-blur-md sm:rounded-[34px] sm:p-6">
        <div className="pointer-events-none absolute -top-10 -left-10 h-28 w-28 rounded-full bg-[#ffd5df]/50 blur-2xl" />
        <div className="pointer-events-none absolute -right-10 -bottom-10 h-28 w-28 rounded-full bg-[#ffe6c4]/50 blur-2xl" />

        <div className="relative">
          {/* Anniversary Pill */}
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#fde8ee] px-3 py-1 text-xs font-semibold text-[#d15c7a]">
            <Heart className="h-3.5 w-3.5 fill-current" />
            <span>
              {profile.nameA} &amp; {profile.nameB} • {stats.totalDays.toLocaleString()} วันด้วยกัน
            </span>
          </div>

          {/* Title */}
          <h1 className="font-cute text-xl leading-snug font-bold text-[#654549] sm:text-2xl">
            {profile.galleryTitle}
          </h1>

          <p className="mt-1.5 text-xs leading-relaxed text-[#8d6b70] sm:text-sm">
            {profile.subtitle || 'กดเปิดประตูเพื่อเดินเข้าไปดูความทรงจำของเราสองคนนะ 🩷'}
          </p>

          {/* Door-Open Action Buttons */}
          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-center">
            <button
              type="button"
              onClick={() => onEnter(true)}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#ff85a3] via-[#f68fa3] to-[#f4a490] px-5 py-3 text-sm font-semibold text-white shadow-md transition-all hover:scale-[1.02] hover:shadow-lg active:scale-[0.97]"
            >
              <DoorOpen className="h-4 w-4" />
              <span>เปิดประตูเข้าบ้านพร้อมเพลง</span>
              <Music className="h-3.5 w-3.5 opacity-90" />
            </button>

            <button
              type="button"
              onClick={() => onEnter(false)}
              className="flex items-center justify-center gap-1.5 rounded-full bg-[#f8ece7] px-4 py-2.5 text-xs font-medium text-[#876568] transition hover:bg-[#f2ded8] sm:py-3"
            >
              <VolumeX className="h-3.5 w-3.5" />
              <span>ปิดเสียง</span>
            </button>
          </div>

          <p className="mt-2.5 inline-flex items-center gap-1 text-[11px] text-[#a78589]">
            <Sparkles className="h-3 w-3 text-[#eb7994]" />
            <span>คลิกเปิดประตูเพื่อเดินเข้าสู่ห้องความทรงจำ 3D ของเรา</span>
          </p>
        </div>
      </div>
    </div>
  );
}
