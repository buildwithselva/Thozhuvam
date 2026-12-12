export type Shift = 'AM' | 'PM';
export type Lang = 'en' | 'ta';
export type Role = 'farmer' | 'centre';

export type Centre = { id: string; name: string; village: string; cycleDays: number; owner: string };

export type Farmer = {
  id: string;
  code: string;
  name: string;
  nameTa: string;
  village: string;
  phone: string;
  joined: string;
  baseLitres: number;
};

export type CowStatus = 'milking' | 'pregnant' | 'dry';

export type Cow = {
  id: string;
  farmerId: string;
  name: string;
  nameTa: string;
  breed: string;
  coat: number;
  born: string;
  lastCalving: string;
  status: CowStatus;
  share: number;
};

export type Collection = {
  id: string;
  farmerId: string;
  date: string;
  shift: Shift;
  litres: number;
  fat: number;
  snf: number;
  rate: number;
  amount: number;
  time: string;
  by: string;
  locked: boolean;
};

export type Edit = {
  id: string;
  collectionId: string;
  field: 'litres' | 'fat' | 'snf';
  from: number;
  to: number;
  reason: string;
  by: string;
  at: string;
};

export type FlagStatus = 'open' | 'answered' | 'fixed';
export type Flag = {
  id: string;
  collectionId: string;
  farmerId: string;
  note: string;
  status: FlagStatus;
  reply?: string;
  at: string;
};

export type Payment = {
  id: string;
  farmerId: string;
  from: string;
  to: string;
  gross: number;
  feed: number;
  paidOn: string | null;
  method: 'Cash' | 'UPI' | null;
};

export type FeedSale = {
  id: string;
  farmerId: string;
  date: string;
  item: string;
  bags: number;
  amount: number;
};

export type FeedItem = 'green' | 'dry' | 'feed' | 'bran' | 'mineral';
export type FeedLog = {
  id: string;
  farmerId: string;
  cowId: string | null;
  date: string;
  item: FeedItem;
  qty: number;
  cost: number;
};

export type HealthType = 'insemination' | 'pregnancy' | 'calving' | 'vaccine' | 'deworm' | 'vet';
export type HealthEvent = {
  id: string;
  cowId: string;
  type: HealthType;
  date: string;
  note: string;
  done: boolean;
};

export type Dispatch = { id: string; date: string; shift: Shift; litres: number; fat: number; cans: number };
