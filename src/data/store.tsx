import { createContext, useContext, useMemo, useReducer, type ReactNode } from 'react';

import { addDays, currentShift, today } from './dates';
import { buildSeed, ME, rateFor, type Seed } from './seed';
import type { Collection, FeedItem, FlagStatus, HealthType, Lang, Role } from './types';

type Session = { role: Role | null; farmerId: string; staff: string };

export type State = Seed & {
  lang: Lang;
  session: Session;
  closedShifts: string[];
  readAloud: boolean;
};

type Action =
  | { type: 'lang'; lang: Lang }
  | { type: 'signIn'; role: Role; farmerId?: string }
  | { type: 'signOut' }
  | { type: 'addCollection'; farmerId: string; litres: number; fat: number; snf: number }
  | { type: 'closeShift'; key: string }
  | { type: 'flag'; collectionId: string; note: string }
  | { type: 'answerFlag'; flagId: string; reply: string; status: FlagStatus }
  | { type: 'feed'; cowId: string | null; item: FeedItem; qty: number; cost: number }
  | { type: 'health'; cowId: string; kind: HealthType; date: string; note: string }
  | { type: 'healthDone'; id: string }
  | { type: 'markPaid'; paymentId: string; method: 'Cash' | 'UPI' }
  | { type: 'feedSale'; farmerId: string; item: string; bags: number; amount: number }
  | { type: 'readAloud'; on: boolean };

const uid = () => Math.random().toString(36).slice(2, 9);
const now = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'lang':
      return { ...s, lang: a.lang };
    case 'readAloud':
      return { ...s, readAloud: a.on };
    case 'signIn':
      return { ...s, session: { ...s.session, role: a.role, farmerId: a.farmerId ?? s.session.farmerId } };
    case 'signOut':
      return { ...s, session: { ...s.session, role: null } };
    case 'addCollection': {
      const date = today();
      const shift = currentShift();
      const rate = rateFor(a.fat, a.snf);
      const id = `${a.farmerId}-${date}-${shift}`;
      const c: Collection = {
        id,
        farmerId: a.farmerId,
        date,
        shift,
        litres: a.litres,
        fat: a.fat,
        snf: a.snf,
        rate,
        amount: Math.round(a.litres * rate * 100) / 100,
        time: now(),
        by: s.session.staff,
        locked: false,
      };
      return { ...s, collections: [...s.collections.filter((x) => x.id !== id), c] };
    }
    case 'closeShift': {
      const [date, shift] = a.key.split('|');
      return {
        ...s,
        closedShifts: [...s.closedShifts, a.key],
        collections: s.collections.map((c) => (c.date === date && c.shift === shift ? { ...c, locked: true } : c)),
      };
    }
    case 'flag':
      return {
        ...s,
        flags: [
          { id: uid(), collectionId: a.collectionId, farmerId: s.session.farmerId, note: a.note, status: 'open', at: `${today()} ${now()}` },
          ...s.flags,
        ],
      };
    case 'answerFlag':
      return { ...s, flags: s.flags.map((f) => (f.id === a.flagId ? { ...f, reply: a.reply, status: a.status } : f)) };
    case 'feed':
      return {
        ...s,
        feedLogs: [...s.feedLogs, { id: uid(), farmerId: s.session.farmerId, cowId: a.cowId, date: today(), item: a.item, qty: a.qty, cost: a.cost }],
      };
    case 'health':
      return { ...s, health: [...s.health, { id: uid(), cowId: a.cowId, type: a.kind, date: a.date, note: a.note, done: a.date <= today() }] };
    case 'healthDone':
      return { ...s, health: s.health.map((h) => (h.id === a.id ? { ...h, done: true } : h)) };
    case 'markPaid':
      return {
        ...s,
        payments: s.payments.map((p) => (p.id === a.paymentId ? { ...p, paidOn: today(), method: a.method } : p)),
      };
    case 'feedSale':
      return {
        ...s,
        feedSales: [...s.feedSales, { id: uid(), farmerId: a.farmerId, date: today(), item: a.item, bags: a.bags, amount: a.amount }],
      };
  }
}

type Ctx = { s: State; dispatch: (a: Action) => void };
const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, dispatch] = useReducer(reducer, undefined, () => ({
    ...buildSeed(),
    lang: 'en' as Lang,
    session: { role: null, farmerId: ME, staff: 'Prakash' },
    closedShifts: [],
    readAloud: true,
  }));
  const value = useMemo(() => ({ s, dispatch }), [s]);
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('StoreProvider missing');
  return c;
}

export { addDays, ME };
