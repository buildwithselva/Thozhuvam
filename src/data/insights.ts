import { addDays, daysBetween, parse, today } from './dates';
import type { State } from './store';
import type { Collection } from './types';

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const avg = (xs: number[]) => (xs.length ? sum(xs) / xs.length : 0);

export function farmerCollections(s: State, farmerId: string) {
  return s.collections.filter((c) => c.farmerId === farmerId).sort((a, b) => (a.date + a.shift < b.date + b.shift ? 1 : -1));
}

export function inRange(cs: Collection[], from: string, to: string) {
  return cs.filter((c) => c.date >= from && c.date <= to);
}

/** Totals for one day. */
export function dayTotals(cs: Collection[], date: string) {
  const d = cs.filter((c) => c.date === date);
  const am = d.find((c) => c.shift === 'AM');
  const pm = d.find((c) => c.shift === 'PM');
  const litres = sum(d.map((c) => c.litres));
  const fat = litres ? sum(d.map((c) => c.fat * c.litres)) / litres : 0;
  return { am, pm, litres, fat, amount: sum(d.map((c) => c.amount)) };
}

/** Daily amounts for the last n days (oldest first). */
export function dailySeries(cs: Collection[], n: number) {
  const T = today();
  return Array.from({ length: n }, (_, i) => {
    const date = addDays(T, -(n - 1 - i));
    const t = dayTotals(cs, date);
    return { date, ...t };
  });
}

export function monthTotals(cs: Collection[], year: number, month: number) {
  const m = cs.filter((c) => {
    const d = parse(c.date);
    return d.getFullYear() === year && d.getMonth() === month;
  });
  const litres = sum(m.map((c) => c.litres));
  return { litres, amount: sum(m.map((c) => c.amount)), fat: litres ? sum(m.map((c) => c.fat * c.litres)) / litres : 0, days: new Set(m.map((c) => c.date)).size };
}

/** Next month's income as a range. Needs 3+ weeks of data. */
export function forecast(cs: Collection[]) {
  const T = today();
  const last14 = inRange(cs, addDays(T, -14), addDays(T, -1));
  const days = new Set(last14.map((c) => c.date)).size;
  if (days < 10) return null;
  const litresPerDay = sum(last14.map((c) => c.litres)) / days;
  const rate = avg(last14.map((c) => c.rate));
  const d = parse(T);
  const nextMonthDays = new Date(d.getFullYear(), d.getMonth() + 2, 0).getDate();
  const lactation = 0.98;
  const mid = litresPerDay * lactation * nextMonthDays * rate;
  return { mid, low: mid * 0.94, high: mid * 1.05, litresPerDay, rate, nextMonthDays, lactation };
}

/** 7-day vs 30-day fat average. */
export function fatTrend(cs: Collection[]) {
  const T = today();
  const w = inRange(cs, addDays(T, -6), T);
  const m = inRange(cs, addDays(T, -30), T);
  const wl = sum(w.map((c) => c.litres));
  const ml = sum(m.map((c) => c.litres));
  const f7 = wl ? sum(w.map((c) => c.fat * c.litres)) / wl : 0;
  const f30 = ml ? sum(m.map((c) => c.fat * c.litres)) / ml : 0;
  const drop = f30 - f7;
  // money lost per day vs. the 30-day fat level (rate moves ₹7 per 1.0 fat)
  const perDay = (wl / 7) * drop * 7;
  return { f7, f30, drop, alert: drop >= 0.3, lossPerDay: Math.max(0, perDay) };
}

/** Milk income, feed cost and profit per cow over the last 30 days. */
export function cowEconomics(s: State, cowId: string) {
  const cow = s.cows.find((c) => c.id === cowId)!;
  const T = today();
  const cs = inRange(farmerCollections(s, cow.farmerId), addDays(T, -29), T);
  const income = sum(cs.map((c) => c.amount)) * cow.share;
  const litres = sum(cs.map((c) => c.litres)) * cow.share;
  const feed = sum(s.feedLogs.filter((f) => f.cowId === cowId && f.date >= addDays(T, -29)).map((f) => f.cost));
  return { income, litres, feed, profit: income - feed, perDay: litres / 30 };
}

export function cowDailyLitres(s: State, cowId: string, n: number) {
  const cow = s.cows.find((c) => c.id === cowId)!;
  return dailySeries(farmerCollections(s, cow.farmerId), n).map((d) => ({ date: d.date, litres: d.litres * cow.share }));
}

export function lactationDays(lastCalving: string) {
  return daysBetween(lastCalving, today());
}

/** Farmers whose milk dropped 25%+ vs their 4-week average, or who missed 3+ shifts. */
export function atRisk(s: State) {
  const T = today();
  return s.farmers
    .map((f) => {
      const cs = farmerCollections(s, f.id);
      const w = inRange(cs, addDays(T, -7), addDays(T, -1));
      const m = inRange(cs, addDays(T, -28), addDays(T, -1));
      const l7 = sum(w.map((c) => c.litres)) / 7;
      const l28 = sum(m.map((c) => c.litres)) / 28;
      const expected = 14;
      const missed = expected - w.length;
      const drop = l28 ? 1 - l7 / l28 : 0;
      return { farmer: f, l7, l28, drop, missed };
    })
    .filter((x) => x.drop >= 0.25 || x.missed >= 3)
    .sort((a, b) => b.drop + b.missed / 10 - (a.drop + a.missed / 10));
}

/** Current payment cycle for a farmer. */
export function currentCycle(s: State, farmerId: string) {
  const T = today();
  const ps = s.payments.filter((p) => p.farmerId === farmerId);
  const cur = ps.find((p) => p.from <= T && p.to >= T) ?? ps[ps.length - 1] ?? { id: `p-${farmerId}-none`, farmerId, from: T, to: addDays(T, 9), gross: 0, feed: 0, paidOn: null, method: null };
  const cs = inRange(farmerCollections(s, farmerId), cur.from, cur.to);
  const gross = sum(cs.map((c) => c.amount));
  const feed = sum(s.feedSales.filter((x) => x.farmerId === farmerId && x.date >= cur.from && x.date <= cur.to).map((x) => x.amount));
  return { ...cur, gross, feed, net: gross - feed, payDay: addDays(cur.to, 2), litres: sum(cs.map((c) => c.litres)) };
}

export function shiftSummary(s: State, date: string, shift: 'AM' | 'PM') {
  const cs = s.collections.filter((c) => c.date === date && c.shift === shift);
  const litres = sum(cs.map((c) => c.litres));
  return {
    entries: cs,
    litres,
    amount: sum(cs.map((c) => c.amount)),
    fat: litres ? sum(cs.map((c) => c.fat * c.litres)) / litres : 0,
    snf: litres ? sum(cs.map((c) => c.snf * c.litres)) / litres : 0,
    poured: new Set(cs.map((c) => c.farmerId)),
  };
}

export { sum, avg };
