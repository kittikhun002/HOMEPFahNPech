import type { CoupleProfile, PhotoItem } from '../types/gallery';

export const DEFAULT_COUPLE_PROFILE: CoupleProfile = {
  nameA: 'เพชร',
  nameB: 'ฟ้า',
  anniversaryDate: '2026-10-03',
  galleryTitle: 'Pech & Fah Memory Gallery',
  subtitle: 'รวมความทรงจำของน้องเพชรกับฟ้า ส่งท้ายปีด้วยกันนะ 🩷✨',
  customAudioUrl: '/audio/bgm.m4a',
  customAudioName: 'Until I Found You - Stephen Sanchez ft. Em Beihold (Full Cover).m4a',
};

/**
 * All 16 real couple photos of Petch & Fah optimized from
 * C:\Users\pechz\Desktop\happy new year\image
 * Split evenly across Room 1 (slots 0..7) and Room 2 (slots 10..17),
 * matching landscape photos to landscape frames and portrait photos to portrait frames.
 */
export function createDefaultSamplePhotos(): PhotoItem[] {
  return [
    // ================= ROOM 1 (Oct – Early Nov 2026) =================
    {
      id: 'pf-photo-01',
      slotIndex: 0, // Back Center Hero (Landscape)
      title: 'ความทรงจำแสนพิเศษของเรา #1',
      date: '2026-10-03',
      tag: 'รูปไฮไลต์ 💛',
      caption: 'หนึ่งในโมเมนต์แรกๆ ที่เก็บไว้ในใจเสมอ ขอบคุณที่เข้ามาเติมสีสันให้ทุกวันของเพชรนะฟ้า 🩷',
      imageUrl: '/photos/photo-01.jpg',
      frameStyle: 'gold',
      hearts: 12,
      isSample: false,
    },
    {
      id: 'pf-photo-04',
      slotIndex: 1, // Back Left (Portrait)
      title: 'วันดีๆ ที่มีฟ้าอยู่ข้างๆ',
      date: '2026-10-24',
      tag: 'ตุลาคม 🌸',
      caption: 'แค่มีฟ้าอยู่ข้างๆ วันธรรมดาก็กลายเป็นวันที่น่ารักที่สุดเลย (กดแก้ไขเพื่อเขียนเรื่องราวของวันนี้ได้นะ!)',
      imageUrl: '/photos/photo-04.jpg',
      frameStyle: 'blush',
      hearts: 9,
      isSample: false,
    },
    {
      id: 'pf-photo-05',
      slotIndex: 2, // Back Right (Portrait)
      title: 'ความน่ารักส่งท้ายเดือนตุลา',
      date: '2026-10-31',
      tag: 'ฮาโลวีน 🎃',
      caption: 'เก็บภาพความทรงจำวันส่งท้ายเดือนตุลาคมไว้ดูด้วยกันนานๆ นะ',
      imageUrl: '/photos/photo-05.jpg',
      frameStyle: 'sage',
      hearts: 10,
      isSample: false,
    },
    {
      id: 'pf-photo-06',
      slotIndex: 3, // Left Inner (Portrait)
      title: 'รอยยิ้มในค่ำคืนพิเศษ',
      date: '2026-10-31',
      tag: 'โมเมนต์หวาน ✨',
      caption: 'ชอบทุกครั้งที่เห็นฟ้ายิ้มแบบนี้ อยากเก็บรอยยิ้มนี้ไว้ตลอดไปเลย',
      imageUrl: '/photos/photo-06.jpg',
      frameStyle: 'lavender',
      hearts: 8,
      isSample: false,
    },
    {
      id: 'pf-photo-07',
      slotIndex: 4, // Left Front (Portrait)
      title: 'ความทรงจำต้นเดือนพฤศจิกา #1',
      date: '2026-11-03',
      tag: 'พฤศจิกา 🩷',
      caption: 'ทุกภาพที่ถ่ายด้วยกันมีความหมายกับเพชรมากๆ เลยนะ',
      imageUrl: '/photos/photo-07.jpg',
      frameStyle: 'butter',
      hearts: 7,
      isSample: false,
    },
    {
      id: 'pf-photo-08',
      slotIndex: 5, // Right Inner (Portrait)
      title: 'ความทรงจำต้นเดือนพฤศจิกา #2',
      date: '2026-11-03',
      tag: 'น่ารักที่สุด 🧸',
      caption: 'อีกหนึ่งรูปน่ารักๆ ของเราสองคนที่เปิดดูทีไรก็ยิ้มตามทุกที',
      imageUrl: '/photos/photo-08.jpg',
      frameStyle: 'oak',
      hearts: 9,
      isSample: false,
    },
    {
      id: 'pf-photo-02',
      slotIndex: 6, // Right Center Hero (Landscape)
      title: 'วันที่ 3 ตุลาคม — ช็อตโปรด',
      date: '2026-10-03',
      tag: 'จุดเริ่มต้น 💕',
      caption: 'ช็อตต่อมาที่น่ารักไม่แพ้กันเลย เก็บไว้คู่กันบนผนังแกลเลอรี่ของเรา',
      imageUrl: '/photos/photo-02.jpg',
      frameStyle: 'blush',
      hearts: 11,
      isSample: false,
    },
    {
      id: 'pf-photo-03',
      slotIndex: 7, // Right Front (Landscape)
      title: 'ช่วงเวลาอบอุ่นของเพชรกับฟ้า',
      date: '2026-10-03',
      tag: 'ความทรงจำ 📷',
      caption: 'ขอบคุณทุกช่วงเวลาดีๆ ที่เราได้ใช้ร่วมกันนะฟ้า',
      imageUrl: '/photos/photo-03.jpg',
      frameStyle: 'lavender',
      hearts: 8,
      isSample: false,
    },

    // ================= ROOM 2 (Late Nov – Dec 2026) =================
    {
      id: 'pf-photo-16',
      slotIndex: 10, // Room 2 Back Center Hero (Landscape)
      title: 'ส่งท้ายปีไปด้วยกันนะฟ้า',
      date: '2026-12-16',
      tag: 'Happy New Year 🎆',
      caption: 'ขอบคุณที่อยู่ข้างๆ เพชรมาตลอดปีนี้นะ ปีหน้าและปีต่อๆ ไปก็มาสร้างความทรงจำน่ารักๆ ด้วยกันอีกเยอะๆ เลย 🩷',
      imageUrl: '/photos/photo-16.jpg',
      frameStyle: 'gold',
      hearts: 18,
      isSample: false,
    },
    {
      id: 'pf-photo-09',
      slotIndex: 11, // Room 2 Back Left (Portrait)
      title: 'ค่ำคืนดีๆ เดือนพฤศจิกายน #1',
      date: '2026-11-21',
      tag: 'ความสุข 💫',
      caption: 'อีกหนึ่งวันที่มีความสุขมากๆ เวลาได้อยู่กับฟ้า',
      imageUrl: '/photos/photo-09.jpg',
      frameStyle: 'lavender',
      hearts: 10,
      isSample: false,
    },
    {
      id: 'pf-photo-10',
      slotIndex: 12, // Room 2 Back Right (Portrait)
      title: 'ค่ำคืนดีๆ เดือนพฤศจิกายน #2',
      date: '2026-11-21',
      tag: 'รูปคู่ 🩷',
      caption: 'ชอบบรรยากาศวันนั้นมากเลย ไว้ไปเที่ยวด้วยกันอีกบ่อยๆ นะ',
      imageUrl: '/photos/photo-10.jpg',
      frameStyle: 'blush',
      hearts: 11,
      isSample: false,
    },
    {
      id: 'pf-photo-11',
      slotIndex: 13, // Room 2 Left Inner (Portrait)
      title: 'วันน่ารักๆ ปลายเดือนพฤศจิกา',
      date: '2026-11-24',
      tag: 'อบอุ่น ☁️',
      caption: 'ไม่ว่าจะไปที่ไหน แค่มีฟ้าไปด้วยก็สนุกและอบอุ่นที่สุดแล้ว',
      imageUrl: '/photos/photo-11.jpg',
      frameStyle: 'sage',
      hearts: 9,
      isSample: false,
    },
    {
      id: 'pf-photo-12',
      slotIndex: 14, // Room 2 Left Front (Portrait)
      title: 'บ่ายวันอาทิตย์สุดชิล',
      date: '2026-11-29',
      tag: 'วันพักผ่อน ☀️',
      caption: 'เก็บรูปวันสบายๆ ส่งท้ายเดือนพฤศจิกายนไว้ในห้องความทรงจำของเรา',
      imageUrl: '/photos/photo-12.jpg',
      frameStyle: 'butter',
      hearts: 8,
      isSample: false,
    },
    {
      id: 'pf-photo-15',
      slotIndex: 15, // Room 2 Right Inner (Portrait)
      title: 'ลมหนาวเดือนธันวากับเธอ',
      date: '2026-12-13',
      tag: 'ธันวาคม ❄️',
      caption: 'อากาศเดือนธันวาคมดีขึ้นเยอะเลยเวลาได้อยู่ใกล้ๆ ฟ้า',
      imageUrl: '/photos/photo-15.jpg',
      frameStyle: 'oak',
      hearts: 12,
      isSample: false,
    },
    {
      id: 'pf-photo-13',
      slotIndex: 16, // Room 2 Right Center Hero (Landscape)
      title: 'ความทรงจำต้นเดือนธันวาคม',
      date: '2026-12-03',
      tag: 'เดตหวาน 🎀',
      caption: 'เปิดเดือนธันวาคมด้วยรอยยิ้มและความสุขเต็มหัวใจ',
      imageUrl: '/photos/photo-13.jpg',
      frameStyle: 'blush',
      hearts: 13,
      isSample: false,
    },
    {
      id: 'pf-photo-14',
      slotIndex: 17, // Room 2 Right Front (Landscape)
      title: 'วันพิเศษของเราสองคน',
      date: '2026-12-06',
      tag: 'รักนะ 🩷',
      caption: 'ขอบคุณที่เป็นความสบายใจของเพชรในทุกๆ วันเลยนะฟ้า',
      imageUrl: '/photos/photo-14.jpg',
      frameStyle: 'lavender',
      hearts: 14,
      isSample: false,
    },
  ];
}
