/** Local-date helpers. Dates are stored as 'YYYY-MM-DD' strings in local time. */
export function iso(d: Date) {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function parse(s: string) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(s: string, n: number) {
  const d = parse(s);
  d.setDate(d.getDate() + n);
  return iso(d);
}

export function today() {
  return iso(new Date());
}

export function daysBetween(a: string, b: string) {
  return Math.round((parse(b).getTime() - parse(a).getTime()) / 86400000);
}

export function currentShift(): 'AM' | 'PM' {
  return new Date().getHours() < 14 ? 'AM' : 'PM';
}

const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_FULL_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONTHS_TA = ['ஜன', 'பிப்', 'மார்', 'ஏப்', 'மே', 'ஜூன்', 'ஜூலை', 'ஆக', 'செப்', 'அக்', 'நவ', 'டிச'];
const MONTHS_FULL_TA = ['ஜனவரி', 'பிப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்', 'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்'];
const DAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAYS_TA = ['ஞா', 'தி', 'செ', 'பு', 'வி', 'வெ', 'ச'];

export function fmtDay(s: string, lang: 'en' | 'ta' = 'en') {
  const d = parse(s);
  const m = lang === 'ta' ? MONTHS_TA : MONTHS_EN;
  return `${d.getDate()} ${m[d.getMonth()]}`;
}

export function fmtDayLong(s: string, lang: 'en' | 'ta' = 'en') {
  const d = parse(s);
  const days = lang === 'ta' ? DAYS_TA : DAYS_EN;
  return `${days[d.getDay()]}, ${fmtDay(s, lang)}`;
}

export function monthName(monthIdx: number, lang: 'en' | 'ta' = 'en') {
  return (lang === 'ta' ? MONTHS_FULL_TA : MONTHS_FULL_EN)[monthIdx];
}

export function weekdayShort(i: number, lang: 'en' | 'ta' = 'en') {
  return (lang === 'ta' ? DAYS_TA : DAYS_EN)[i];
}
