import { addDays, currentShift, today } from './dates';
import type {
  Centre,
  Collection,
  Cow,
  Dispatch,
  Edit,
  FeedLog,
  FeedSale,
  Farmer,
  Flag,
  HealthEvent,
  Payment,
} from './types';

/** Sample data for the frontend. Replaced by Supabase later. */

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const round = (n: number, d = 1) => Math.round(n * 10 ** d) / 10 ** d;

/** Rate per litre from the centre's fat × SNF chart. */
export function rateFor(fat: number, snf: number) {
  return round(24 + (fat - 3) * 7 + (snf - 8) * 5, 2);
}

export const ME = 'f1024';
export const CENTRE: Centre = {
  id: 'c1',
  name: 'Annai Milk Centre',
  village: 'Kodumudi',
  cycleDays: 10,
  owner: 'Senthil Kumar',
};

const FARMERS_RAW: [string, string, string, string, number][] = [
  ['1024', 'Murugan K', 'முருகன் க', 'Kodumudi', 12.2],
  ['1001', 'Saraswathi P', 'சரஸ்வதி ப', 'Kodumudi', 8.4],
  ['1002', 'Ramasamy V', 'ராமசாமி வ', 'Sivagiri', 15.6],
  ['1003', 'Kannan M', 'கண்ணன் ம', 'Kodumudi', 6.2],
  ['1004', 'Valli A', 'வள்ளி அ', 'Unjalur', 9.8],
  ['1005', 'Palanisamy R', 'பழனிசாமி ர', 'Sivagiri', 21.4],
  ['1006', 'Meena S', 'மீனா ச', 'Kodumudi', 5.4],
  ['1007', 'Arumugam T', 'ஆறுமுகம் த', 'Unjalur', 11.0],
  ['1008', 'Selvi K', 'செல்வி க', 'Kodumudi', 7.6],
  ['1009', 'Velusamy N', 'வேலுசாமி ந', 'Sivagiri', 13.8],
  ['1010', 'Kaliyammal P', 'காளியம்மாள் ப', 'Kodumudi', 4.8],
  ['1011', 'Durai S', 'துரை ச', 'Unjalur', 18.2],
  ['1012', 'Pushpa R', 'புஷ்பா ர', 'Kodumudi', 6.8],
  ['1013', 'Mani V', 'மணி வ', 'Sivagiri', 10.4],
  ['1014', 'Lakshmi G', 'லட்சுமி க', 'Kodumudi', 8.9],
  ['1015', 'Chinnasamy K', 'சின்னசாமி க', 'Unjalur', 16.5],
  ['1016', 'Rani M', 'ராணி ம', 'Kodumudi', 5.9],
  ['1017', 'Subramani A', 'சுப்பிரமணி அ', 'Sivagiri', 12.9],
  ['1018', 'Jothi P', 'ஜோதி ப', 'Kodumudi', 7.2],
  ['1019', 'Ganesan R', 'கணேசன் ர', 'Unjalur', 9.4],
  ['1020', 'Amudha S', 'அமுதா ச', 'Kodumudi', 6.5],
  ['1021', 'Karuppusamy V', 'கருப்புசாமி வ', 'Sivagiri', 14.2],
  ['1022', 'Thenmozhi K', 'தேன்மொழி க', 'Kodumudi', 8.1],
  ['1023', 'Periyasamy M', 'பெரியசாமி ம', 'Unjalur', 19.6],
];

export function buildSeed() {
  const r = rng(20261212);
  const T = today();
  const shiftNow = currentShift();
  const DAYS = 75;

  const farmers: Farmer[] = FARMERS_RAW.map(([code, name, nameTa, village, base], i) => ({
    id: 'f' + code,
    code,
    name,
    nameTa,
    village,
    phone: `98${String(4321000 + i * 1379).slice(0, 8)}`,
    joined: addDays(T, -400 - i * 23),
    baseLitres: base,
  }));

  const cows: Cow[] = [
    { id: 'cw1', farmerId: ME, name: 'Lakshmi', nameTa: 'லட்சுமி', breed: 'HF cross', coat: 0, born: addDays(T, -6 * 365), lastCalving: addDays(T, -96), status: 'milking', share: 0.45 },
    { id: 'cw2', farmerId: ME, name: 'Kaveri', nameTa: 'காவேரி', breed: 'Red Sindhi', coat: 1, born: addDays(T, -5 * 365), lastCalving: addDays(T, -150), status: 'milking', share: 0.33 },
    { id: 'cw3', farmerId: ME, name: 'Gowri', nameTa: 'கௌரி', breed: 'Jersey', coat: 2, born: addDays(T, -9 * 365), lastCalving: addDays(T, -260), status: 'milking', share: 0.22 },
    { id: 'cw4', farmerId: ME, name: 'Nandhini', nameTa: 'நந்தினி', breed: 'Kangayam cross', coat: 3, born: addDays(T, -4 * 365), lastCalving: addDays(T, -420), status: 'pregnant', share: 0 },
  ];

  const collections: Collection[] = [];
  const risky = new Set(['f1003', 'f1010', 'f1016']);
  const absent = new Set(['f1019']);

  for (const f of farmers) {
    const fatBase = 3.9 + r() * 0.6;
    const snfBase = 8.3 + r() * 0.35;
    for (let d = DAYS; d >= 0; d--) {
      const date = addDays(T, -d);
      for (const shift of ['AM', 'PM'] as const) {
        if (d === 0) {
          if (shiftNow === 'AM' && shift === 'PM') continue;
          // current shift: about 60% have poured so far
          if (shift === shiftNow && (parseInt(f.code, 10) % 5 === 0 || parseInt(f.code, 10) % 3 === 0) && f.id !== ME) continue;
        }
        if (absent.has(f.id) && d < 4) continue;
        let base = f.baseLitres / 2;
        if (shift === 'PM') base *= 0.9;
        if (risky.has(f.id) && d < 9) base *= 0.62;
        // gentle lactation decline over the period
        base *= 1 + (d / DAYS) * 0.06;
        const litres = round(base * (0.9 + r() * 0.2));
        let fat = fatBase + (r() - 0.5) * 0.3;
        if (f.id === ME) fat = d < 7 ? 3.78 + (r() - 0.5) * 0.18 : 4.22 + (r() - 0.5) * 0.18;
        fat = round(fat);
        const snf = round(snfBase + (r() - 0.5) * 0.2);
        const rate = rateFor(fat, snf);
        const hh = shift === 'AM' ? 6 + Math.floor(r() * 2) : 17 + Math.floor(r() * 2);
        const mm = Math.floor(r() * 60);
        collections.push({
          id: `${f.id}-${date}-${shift}`,
          farmerId: f.id,
          date,
          shift,
          litres,
          fat,
          snf,
          rate,
          amount: round(litres * rate, 2),
          time: `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`,
          by: r() > 0.3 ? 'Prakash' : 'Senthil',
          locked: !(d === 0 && shift === shiftNow),
        });
      }
    }
  }

  // An edit the farmer can see
  const editedId = `${ME}-${addDays(T, -5)}-AM`;
  const edited = collections.find((c) => c.id === editedId)!;
  const oldFat = round(edited.fat - 0.3);
  const edits: Edit[] = [
    { id: 'e1', collectionId: editedId, field: 'fat', from: oldFat, to: edited.fat, reason: 'Sample re-tested, machine was not calibrated', by: 'Senthil', at: `${addDays(T, -5)} 09:12` },
  ];

  const flaggedId = `${ME}-${addDays(T, -2)}-PM`;
  const flags: Flag[] = [
    { id: 'fl1', collectionId: flaggedId, farmerId: ME, note: 'Fat looks lower than usual. Please check.', status: 'answered', reply: 'We re-checked the sample. Fat is correct. Green fodder may be low this week.', at: `${addDays(T, -2)} 18:40` },
    { id: 'fl2', collectionId: `f1005-${addDays(T, -1)}-AM`, farmerId: 'f1005', note: 'Litres should be 11.2, not 10.2', status: 'open', at: `${addDays(T, -1)} 08:05` },
    { id: 'fl3', collectionId: `f1011-${addDays(T, -1)}-PM`, farmerId: 'f1011', note: 'Rate is lower than last week', status: 'open', at: `${addDays(T, -1)} 19:22` },
    { id: 'fl4', collectionId: `f1002-${addDays(T, -3)}-AM`, farmerId: 'f1002', note: 'SNF missing on my slip', status: 'fixed', reply: 'Updated. Sorry for the mistake.', at: `${addDays(T, -3)} 07:51` },
  ];

  // Payments every 10 days
  const payments: Payment[] = [];
  const cycleStart = (offset: number) => addDays(T, -((DAYS - 9) - offset * 10));
  const feedSales: FeedSale[] = [
    { id: 's1', farmerId: ME, date: addDays(T, -18), item: 'Cattle feed 50 kg', bags: 1, amount: 1480 },
    { id: 's2', farmerId: ME, date: addDays(T, -9), item: 'Cattle feed 50 kg', bags: 2, amount: 2960 },
    { id: 's3', farmerId: ME, date: addDays(T, -3), item: 'Mineral mixture 1 kg', bags: 1, amount: 160 },
    { id: 's4', farmerId: 'f1002', date: addDays(T, -4), item: 'Cattle feed 50 kg', bags: 3, amount: 4440 },
    { id: 's5', farmerId: 'f1005', date: addDays(T, -2), item: 'Cattle feed 50 kg', bags: 2, amount: 2960 },
    { id: 's6', farmerId: 'f1011', date: addDays(T, -1), item: 'Wheat bran 40 kg', bags: 1, amount: 1150 },
  ];
  for (const f of farmers) {
    for (let k = 0; ; k++) {
      const from = cycleStart(k);
      const to = addDays(from, 9);
      if (from > T) break;
      const inCycle = collections.filter((c) => c.farmerId === f.id && c.date >= from && c.date <= to);
      const gross = round(inCycle.reduce((a, c) => a + c.amount, 0), 0);
      const feed = feedSales.filter((s) => s.farmerId === f.id && s.date >= from && s.date <= to).reduce((a, s) => a + s.amount, 0);
      const closed = to < T;
      payments.push({
        id: `p-${f.id}-${k}`,
        farmerId: f.id,
        from,
        to,
        gross,
        feed,
        paidOn: closed && addDays(to, 2) <= T ? addDays(to, 2) : null,
        method: closed && addDays(to, 2) <= T ? (r() > 0.5 ? 'UPI' : 'Cash') : null,
      });
    }
  }

  // The latest closed cycle is being paid out right now: about half done.
  const lastTo = payments.filter((p) => p.to < T).map((p) => p.to).sort().pop();
  for (const p of payments) {
    if (p.to !== lastTo) continue;
    const even = parseInt(p.farmerId.slice(1), 10) % 2 === 0;
    p.paidOn = even && p.farmerId !== ME ? T : null;
    p.method = p.paidOn ? (r() > 0.5 ? 'UPI' : 'Cash') : null;
  }

  // Feed log for my cows (last 35 days)
  const feedLogs: FeedLog[] = [];
  const perCow: Record<string, { green: number; dry: number; feed: number }> = {
    cw1: { green: 18, dry: 14, feed: 22 },
    cw2: { green: 15, dry: 12, feed: 18 },
    cw3: { green: 16, dry: 13, feed: 70 },
    cw4: { green: 14, dry: 12, feed: 10 },
  };
  for (let d = 34; d >= 0; d--) {
    const date = addDays(T, -d);
    for (const cw of cows) {
      const p = perCow[cw.id];
      if (d % 2 === 0) feedLogs.push({ id: `fd-${cw.id}-${d}-g`, farmerId: ME, cowId: cw.id, date, item: 'green', qty: 20, cost: p.green * 2 });
      if (d % 3 === 0) feedLogs.push({ id: `fd-${cw.id}-${d}-d`, farmerId: ME, cowId: cw.id, date, item: 'dry', qty: 8, cost: p.dry * 3 });
      feedLogs.push({ id: `fd-${cw.id}-${d}-f`, farmerId: ME, cowId: cw.id, date, item: 'feed', qty: 2, cost: p.feed });
    }
  }

  const health: HealthEvent[] = [
    { id: 'h1', cowId: 'cw4', type: 'insemination', date: addDays(T, -238), note: 'AI, Kangayam cross bull', done: true },
    { id: 'h2', cowId: 'cw4', type: 'pregnancy', date: addDays(T, -178), note: 'Confirmed by Dr. Ravi', done: true },
    { id: 'h3', cowId: 'cw4', type: 'calving', date: addDays(T, 42), note: 'Expected calving', done: false },
    { id: 'h4', cowId: 'cw1', type: 'vaccine', date: addDays(T, 6), note: 'FMD vaccine', done: false },
    { id: 'h5', cowId: 'cw2', type: 'vaccine', date: addDays(T, 6), note: 'FMD vaccine', done: false },
    { id: 'h6', cowId: 'cw3', type: 'deworm', date: addDays(T, 13), note: 'Deworming tablet', done: false },
    { id: 'h7', cowId: 'cw1', type: 'insemination', date: addDays(T, -21), note: 'AI, HF bull', done: true },
    { id: 'h8', cowId: 'cw1', type: 'pregnancy', date: addDays(T, 39), note: 'Pregnancy check due', done: false },
    { id: 'h9', cowId: 'cw3', type: 'vet', date: addDays(T, -12), note: 'Mild fever, treated', done: true },
    { id: 'h10', cowId: 'cw2', type: 'vaccine', date: addDays(T, -170), note: 'FMD vaccine', done: true },
  ];

  const dispatches: Dispatch[] = [];
  for (let d = 6; d >= 0; d--) {
    const date = addDays(T, -d);
    for (const shift of ['AM', 'PM'] as const) {
      if (d === 0 && (shift === shiftNow || shiftNow === 'AM')) continue;
      const cs = collections.filter((c) => c.date === date && c.shift === shift);
      const L = cs.reduce((a, c) => a + c.litres, 0);
      const fat = cs.reduce((a, c) => a + c.fat * c.litres, 0) / (L || 1);
      dispatches.push({ id: `d-${date}-${shift}`, date, shift, litres: round(L), fat: round(fat), cans: Math.ceil(L / 40) });
    }
  }

  return { farmers, cows, collections, edits, flags, payments, feedSales, feedLogs, health, dispatches };
}

export type Seed = ReturnType<typeof buildSeed>;
