export interface AnniversaryStats {
  totalDays: number;
  years: number;
  months: number;
  days: number;
  nextMilestoneDays: number;
  daysUntilNextMilestone: number;
  formattedStartThai: string;
}

const THAI_MONTHS_SHORT = [
  'ม.ค.',
  'ก.พ.',
  'มี.ค.',
  'เม.ย.',
  'พ.ค.',
  'มิ.ย.',
  'ก.ค.',
  'ส.ค.',
  'ก.ย.',
  'ต.ค.',
  'พ.ย.',
  'ธ.ค.',
];

export function formatThaiDate(dateStr: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const [y, m, d] = parts;
  const monthName = THAI_MONTHS_SHORT[(m - 1 + 12) % 12] ?? '';
  return `${d} ${monthName} ${y + 543}`;
}

export function formatEnglishShortDate(dateStr: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const [y, m, d] = parts;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${d} ${months[(m - 1 + 12) % 12]} ${y}`;
}

export function computeAnniversaryStats(startDateStr: string): AnniversaryStats {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const parts = startDateStr.split('-').map(Number);
  const start =
    parts.length === 3 && !parts.some(Number.isNaN)
      ? new Date(parts[0], parts[1] - 1, parts[2])
      : new Date(today.getFullYear() - 1, today.getMonth(), today.getDate());

  const diffMs = today.getTime() - start.getTime();
  const totalDays = Math.max(1, Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1);

  let years = today.getFullYear() - start.getFullYear();
  let months = today.getMonth() - start.getMonth();
  let days = today.getDate() - start.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonthLastDay = new Date(today.getFullYear(), today.getMonth(), 0).getDate();
    days += prevMonthLastDay;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  if (years < 0) {
    years = 0;
    months = 0;
    days = 0;
  }

  // Find next sweet milestone (every 100 days or 365*n)
  const milestones = [
    100, 200, 300, 365, 500, 730, 1000, 1095, 1461, 1500, 1826, 2000, 2500, 3000, 3652,
  ];
  let nextMilestoneDays = milestones.find((m) => m > totalDays) ?? Math.ceil((totalDays + 1) / 500) * 500;
  const daysUntilNextMilestone = Math.max(0, nextMilestoneDays - totalDays);

  return {
    totalDays,
    years,
    months,
    days,
    nextMilestoneDays,
    daysUntilNextMilestone,
    formattedStartThai: formatThaiDate(startDateStr),
  };
}
