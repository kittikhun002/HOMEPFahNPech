export type FrameStyle = 'blush' | 'oak' | 'butter' | 'sage' | 'lavender' | 'gold';

export type LightingMood = 'morning' | 'sunset' | 'night';

export interface PhotoItem {
  id: string;
  slotIndex: number;
  title: string;
  date: string; // YYYY-MM-DD
  caption: string;
  location?: string;
  tag?: string;
  imageUrl: string;
  frameStyle: FrameStyle;
  hearts: number;
  isSample?: boolean;
}

export interface CoupleProfile {
  nameA: string;
  nameB: string;
  anniversaryDate: string; // YYYY-MM-DD
  galleryTitle: string;
  subtitle: string;
  customAudioUrl?: string;
  customAudioName?: string;
}

export interface GalleryExportData {
  version: 1;
  exportedAt: string;
  profile: CoupleProfile;
  photos: PhotoItem[];
  mood: LightingMood;
}

export interface HeartBurstEvent {
  id: number;
  position: [number, number, number];
}
