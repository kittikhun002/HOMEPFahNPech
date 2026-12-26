import { useRef, useState } from 'react';
import { Check, Download, FolderUp, Gift, Sparkles, Upload, X } from 'lucide-react';
import type { CoupleProfile, GalleryExportData, LightingMood, PhotoItem } from '../../types/gallery';
import { downloadGalleryJson } from '../../utils/storage';

interface ShareExportModalProps {
  profile: CoupleProfile;
  photos: PhotoItem[];
  mood: LightingMood;
  onImportData: (data: GalleryExportData) => void;
  onClose: () => void;
}

export function ShareExportModal({
  profile,
  photos,
  mood,
  onImportData,
  onClose,
}: ShareExportModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleExport = () => {
    downloadGalleryJson({
      version: 1,
      exportedAt: new Date().toISOString(),
      profile,
      photos,
      mood,
    });
    setErrorMsg('');
    setStatusMsg('ดาวน์โหลดไฟล์ gallery-data.json เรียบร้อยแล้ว!');
  };

  const handleImportFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<GalleryExportData>;
      if (!parsed.profile || !Array.isArray(parsed.photos)) {
        throw new Error('โครงสร้างไฟล์ไม่ถูกต้อง กรุณาเลือกไฟล์ gallery-data.json ที่ส่งออกจากเว็บนี้');
      }
      onImportData({
        version: 1,
        exportedAt: parsed.exportedAt ?? new Date().toISOString(),
        profile: parsed.profile,
        photos: parsed.photos,
        mood: parsed.mood ?? 'morning',
      });
      setErrorMsg('');
      setStatusMsg('นำเข้าความทรงจำสำเร็จ! แกลเลอรี่อัปเดตเรียบร้อยแล้ว 🩷');
    } catch (err) {
      setStatusMsg('');
      setErrorMsg(err instanceof Error ? err.message : 'ไม่สามารถอ่านไฟล์ JSON ได้');
    }
  };

  return (
    <div
      className="safe-top safe-bottom safe-x fixed inset-0 z-40 flex items-center justify-center bg-[#3a2832]/45 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-pop-in cute-scroll max-h-[88dvh] w-full max-w-lg overflow-y-auto rounded-[28px] border-2 border-white/90 bg-[#fffaf6] text-[#5a4242] shadow-2xl sm:rounded-[32px]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#f3e1db] bg-gradient-to-r from-[#fff0f4] to-[#fff6e9] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#ff93ae] text-white shadow-xs">
              <Gift className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-cute text-lg font-bold">ส่งต่อแกลเลอรี่ให้แฟน</h2>
              <p className="text-xs text-[#9c797c]">
                บันทึกข้อมูลรูปและแคปชันทั้งหมดเป็นไฟล์เดียว เพื่ออัปขึ้นเว็บหรือสำรองข้อมูล
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/80 hover:bg-[#fde2e8]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          {/* Primary Export & Import Actions */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleExport}
              className="flex flex-col items-center justify-center gap-1.5 rounded-3xl bg-gradient-to-br from-[#ff8ba8] to-[#f4a292] p-4 text-white shadow-sm transition hover:scale-[1.02] hover:shadow-md active:scale-[0.98]"
            >
              <Download className="h-6 w-6" />
              <span className="font-cute text-sm font-bold">ส่งออกไฟล์ความทรงจำ</span>
              <span className="text-[11px] opacity-90">ดาวน์โหลด gallery-data.json</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => void handleImportFile(e.target.files?.[0])}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center justify-center gap-1.5 rounded-3xl border-2 border-[#f2d6dd] bg-white p-4 text-[#704f54] transition hover:border-[#f092aa] hover:bg-[#fff6f8]"
            >
              <Upload className="h-6 w-6 text-[#eb7994]" />
              <span className="font-cute text-sm font-bold">นำเข้าไฟล์ความทรงจำ</span>
              <span className="text-[11px] text-[#9b7b7f]">เปิดไฟล์ .json ที่บันทึกไว้</span>
            </button>
          </div>

          {statusMsg && (
            <div className="flex items-center gap-2 rounded-2xl bg-[#e8f8ee] px-4 py-2.5 text-xs font-medium text-[#357a54]">
              <Check className="h-4 w-4 shrink-0" />
              <span>{statusMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-2xl bg-[#ffebef] px-4 py-2.5 text-xs font-medium text-[#cf4967]">
              {errorMsg}
            </div>
          )}

          {/* Easy 3-step Hosting Guide */}
          <div className="rounded-3xl bg-[#fff4ee] p-4">
            <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-[#8d5d5e]">
              <Sparkles className="h-4 w-4 text-[#eb7994]" />
              วิธีเอาขึ้นเว็บออนไลน์ส่งลิงก์ให้แฟนเปิดดูได้จากมือถือ
            </div>
            <ol className="space-y-2 text-xs leading-relaxed text-[#7c5f61]">
              <li className="flex gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#f8c6d2] text-[11px] font-bold text-[#9c4059]">
                  1
                </span>
                <span>
                  อัปโหลดรูปและเขียนแคปชันในเว็บนี้ให้ครบ แล้วกดปุ่ม{' '}
                  <strong>ส่งออกไฟล์ความทรงจำ</strong> ด้านบน
                </span>
              </li>
              <li className="flex gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#f8c6d2] text-[11px] font-bold text-[#9c4059]">
                  2
                </span>
                <span>
                  นำไฟล์ <code className="rounded bg-white px-1.5 py-0.5 font-semibold">gallery-data.json</code>{' '}
                  ไปวางไว้ในโฟลเดอร์ <code className="rounded bg-white px-1.5 py-0.5">public/</code> ของโปรเจกต์
                </span>
              </li>
              <li className="flex gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#f8c6d2] text-[11px] font-bold text-[#9c4059]">
                  3
                </span>
                <span>
                  นำโปรเจกต์ขึ้น <strong>Vercel</strong> หรือ <strong>Cloudflare Pages</strong> ฟรี
                  ทุกคนที่เปิดลิงก์จะเห็นรูปและแคปชันของคุณทั้งสองคนทันที!
                </span>
              </li>
            </ol>
            <div className="mt-3 flex items-center gap-1.5 text-[11px] text-[#a37f82]">
              <FolderUp className="h-3.5 w-3.5" />
              <span>ปัจจุบันมี {photos.length} รูปภาพในแกลเลอรี่พร้อมส่งออก</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
