/** Pure logic: data shapes, the built-in checklist, expiry and reminders. No React, no device APIs. */
import { lang, tr } from './lang';

/** A category id. Categories are the person's own (shared by all bags); "other" always exists and is last */
export type Cat = string;
export type Category = { id: Cat; name: string };
export const OTHER: Cat = 'other';

/** Categories a new install starts with; the checklist below files its items under these ids */
export const DEFAULT_CATS: Category[] = [
  { id: 'food', name: tr('飲水食物', 'Water & food') },
  { id: 'power', name: tr('照明通訊', 'Light & power') },
  { id: 'medical', name: tr('醫療衛生', 'Health & hygiene') },
  { id: 'clothes', name: tr('衣物保暖', 'Clothing & warmth') },
  { id: 'docs', name: tr('證件現金', 'Documents & cash') },
  { id: 'family', name: tr('特別需求', 'Special needs') },
  { id: OTHER, name: tr('其他', 'Other') },
];

export type Item = {
  id: string;
  cat: Cat;
  name: string;
  emoji: string;
  qty: number;
  unit: string;
  /** "YYYY-MM-DD", the expiry day printed on the package. null = does not expire */
  expiry: string | null;
  photo: string | null;
};

export type Bag = { id: string; name: string; emoji: string; items: Item[] };

export type Family = { adults: number; kids: number; baby: boolean; elder: boolean; pet: boolean; chronic: boolean };

/** family: answers from the first launch, reused when making another bag */
export type Data = { bags: Bag[]; cats: Category[]; unlocked: boolean; lastCheck: string | null; family: Family | null };

export const emptyData: Data = { bags: [], cats: DEFAULT_CATS, unlocked: false, lastCheck: null, family: null };

/** Bags allowed without the one-time purchase */
export const FREE_BAGS = 1;

export function canAddBag(d: Data): boolean {
  return d.unlocked || d.bags.length < FREE_BAGS;
}

type Entry = {
  name: string;
  /** English name; units are left out in English */
  en: string;
  cat: Cat;
  emoji: string;
  unit: string;
  /** Quantity per person (adults + kids) or a fixed quantity */
  perPerson?: number;
  fixed?: number;
  expires: boolean;
  when?: keyof Pick<Family, 'baby' | 'elder' | 'pet' | 'chronic'>;
};

/**
 * Based on the emergency bag list published by Taiwan's National Fire Agency and reprinted by local governments
 * (3 liters of water per person, food for 3 days, plus extras for babies, elders and pets). Quantities are a starting point.
 */
export const CHECKLIST: Entry[] = [
  { name: '瓶裝水 600ml', en: 'Bottled water 600 ml', cat: 'food', emoji: '💧', unit: '瓶', perPerson: 5, expires: true },
  { name: '乾糧（餅乾、罐頭）', en: 'Non-perishable food', cat: 'food', emoji: '🥫', unit: '份', perPerson: 3, expires: true },
  { name: '手電筒', en: 'Flashlight', cat: 'power', emoji: '🔦', unit: '支', fixed: 1, expires: false },
  { name: '電池', en: 'Batteries', cat: 'power', emoji: '🔋', unit: '顆', fixed: 4, expires: true },
  { name: '收音機', en: 'Radio', cat: 'power', emoji: '📻', unit: '台', fixed: 1, expires: false },
  { name: '行動電源', en: 'Power bank', cat: 'power', emoji: '🔌', unit: '個', fixed: 1, expires: false },
  { name: '急救包', en: 'First aid kit', cat: 'medical', emoji: '🩹', unit: '組', fixed: 1, expires: true },
  { name: '哨子', en: 'Whistle', cat: 'power', emoji: '📯', unit: '個', perPerson: 1, expires: false },
  { name: '口罩', en: 'Face masks', cat: 'medical', emoji: '😷', unit: '個', perPerson: 3, expires: true },
  { name: '輕便雨衣', en: 'Rain poncho', cat: 'clothes', emoji: '🧥', unit: '件', perPerson: 1, expires: false },
  { name: '保暖衣物或毯子', en: 'Warm clothes or blanket', cat: 'clothes', emoji: '🧣', unit: '件', perPerson: 1, expires: false },
  { name: '衛生紙、濕紙巾', en: 'Tissues & wet wipes', cat: 'medical', emoji: '🧻', unit: '包', fixed: 2, expires: true },
  { name: '工作手套', en: 'Work gloves', cat: 'clothes', emoji: '🧤', unit: '雙', perPerson: 1, expires: false },
  { name: '小額現金', en: 'Small cash', cat: 'docs', emoji: '💵', unit: '份', fixed: 1, expires: false },
  { name: '證件影本', en: 'ID copies', cat: 'docs', emoji: '🪪', unit: '份', fixed: 1, expires: false },
  { name: '奶粉', en: 'Baby formula', cat: 'family', emoji: '🍼', unit: '罐', fixed: 1, expires: true, when: 'baby' },
  { name: '尿布', en: 'Diapers', cat: 'family', emoji: '👶', unit: '片', fixed: 10, expires: false, when: 'baby' },
  { name: '老花眼鏡', en: 'Reading glasses', cat: 'family', emoji: '👓', unit: '副', fixed: 1, expires: false, when: 'elder' },
  { name: '成人紙尿褲', en: 'Adult diapers', cat: 'family', emoji: '🩲', unit: '片', fixed: 6, expires: false, when: 'elder' },
  { name: '寵物飼料', en: 'Pet food', cat: 'family', emoji: '🐾', unit: '包', fixed: 1, expires: true, when: 'pet' },
  { name: '牽繩、外出籠', en: 'Leash & carrier', cat: 'family', emoji: '🐕', unit: '組', fixed: 1, expires: false, when: 'pet' },
  { name: '常備藥（7 天份）', en: 'Regular medicine (7 days)', cat: 'family', emoji: '💊', unit: '份', fixed: 1, expires: true, when: 'chronic' },
  { name: '藥單影本', en: 'Prescription copies', cat: 'family', emoji: '📄', unit: '份', fixed: 1, expires: false, when: 'chronic' },
];

const nameOf = (e: Entry) => (lang === 'zh' ? e.name : e.en);
const unitOf = (e: Entry) => (lang === 'zh' ? e.unit : '');

/** Entries that apply to this family, with quantities worked out */
export function checklistFor(f: Family): { name: string; cat: Cat; emoji: string; unit: string; qty: number; expires: boolean }[] {
  const people = Math.max(1, f.adults + f.kids);
  return CHECKLIST.filter((e) => !e.when || f[e.when]).map((e) => ({
    name: nameOf(e),
    cat: e.cat,
    emoji: e.emoji,
    unit: unitOf(e),
    qty: e.perPerson ? e.perPerson * people : (e.fixed ?? 1),
    expires: e.expires,
  }));
}

/** A new bag; checklist items whose category was deleted go to "other" */
/** Kits for other places, shown as empty slots on the bags tab: the household is not always at home */
export type PlaceId = 'car' | 'office' | 'parents';
export type Place = { id: PlaceId; name: string; short: string; emoji: string; label: string };
export const PLACES: Place[] = [
  { id: 'car', name: tr('車上的防災包', 'Car kit'), short: tr('車上', 'In the car'), emoji: '🚗', label: tr('車用', 'Car') },
  { id: 'office', name: tr('公司的防災包', 'Work kit'), short: tr('公司', 'At work'), emoji: '🏢', label: tr('辦公室', 'Office') },
  { id: 'parents', name: tr('爸媽家的防災包', "Parents' kit"), short: tr('爸媽家', "At my parents'"), emoji: '👵', label: tr('長輩', 'Older adults') },
];

/** Suggested lists (not the National Fire Agency's, which covers the home bag only) */
const CAR_LIST: Entry[] = [
  { name: '三角警示牌', en: 'Warning triangle', cat: 'power', emoji: '⚠️', unit: '個', fixed: 1, expires: false },
  { name: '反光背心', en: 'Reflective vest', cat: 'clothes', emoji: '🦺', unit: '件', fixed: 1, expires: false },
  { name: '救車線', en: 'Jumper cables', cat: 'power', emoji: '🔌', unit: '組', fixed: 1, expires: false },
  { name: '手電筒', en: 'Flashlight', cat: 'power', emoji: '🔦', unit: '支', fixed: 1, expires: false },
  { name: '車充或行動電源', en: 'Car charger or power bank', cat: 'power', emoji: '🔋', unit: '個', fixed: 1, expires: false },
  { name: '瓶裝水 600ml', en: 'Bottled water 600 ml', cat: 'food', emoji: '💧', unit: '瓶', fixed: 4, expires: true },
  { name: '乾糧（餅乾、罐頭）', en: 'Non-perishable food', cat: 'food', emoji: '🥫', unit: '份', fixed: 4, expires: true },
  { name: '保暖毯', en: 'Emergency blanket', cat: 'clothes', emoji: '🧣', unit: '件', fixed: 1, expires: false },
  { name: '輕便雨衣', en: 'Rain poncho', cat: 'clothes', emoji: '🧥', unit: '件', fixed: 2, expires: false },
  { name: '急救包', en: 'First aid kit', cat: 'medical', emoji: '🩹', unit: '組', fixed: 1, expires: true },
  { name: '擊破器（破窗、割安全帶）', en: 'Window breaker & belt cutter', cat: 'power', emoji: '🔨', unit: '個', fixed: 1, expires: false },
  { name: '衛生紙', en: 'Tissues', cat: 'medical', emoji: '🧻', unit: '包', fixed: 1, expires: false },
];
const OFFICE_LIST: Entry[] = [
  { name: '平底鞋或運動鞋', en: 'Flat shoes or sneakers', cat: 'clothes', emoji: '👟', unit: '雙', fixed: 1, expires: false },
  { name: '瓶裝水 600ml', en: 'Bottled water 600 ml', cat: 'food', emoji: '💧', unit: '瓶', fixed: 3, expires: true },
  { name: '乾糧（餅乾、罐頭）', en: 'Non-perishable food', cat: 'food', emoji: '🥫', unit: '份', fixed: 2, expires: true },
  { name: '手電筒', en: 'Flashlight', cat: 'power', emoji: '🔦', unit: '支', fixed: 1, expires: false },
  { name: '口罩', en: 'Face masks', cat: 'medical', emoji: '😷', unit: '個', fixed: 3, expires: true },
  { name: '個人常備藥', en: 'Personal medicine', cat: 'medical', emoji: '💊', unit: '份', fixed: 1, expires: true },
  { name: '行動電源', en: 'Power bank', cat: 'power', emoji: '🔌', unit: '個', fixed: 1, expires: false },
  { name: '哨子', en: 'Whistle', cat: 'power', emoji: '📯', unit: '個', fixed: 1, expires: false },
  { name: '輕便雨衣或薄外套', en: 'Rain poncho or light jacket', cat: 'clothes', emoji: '🧥', unit: '件', fixed: 1, expires: false },
  { name: '證件影本', en: 'ID copies', cat: 'docs', emoji: '🪪', unit: '份', fixed: 1, expires: false },
];
const PARENTS: Family = { adults: 2, kids: 0, baby: false, elder: true, pet: false, chronic: true };

export function placeList(id: PlaceId): { name: string; cat: Cat; emoji: string; unit: string; qty: number; expires: boolean }[] {
  if (id === 'parents') return checklistFor(PARENTS);
  return (id === 'car' ? CAR_LIST : OFFICE_LIST).map((e) => ({ name: nameOf(e), cat: e.cat, emoji: e.emoji, unit: unitOf(e), qty: e.fixed ?? 1, expires: e.expires }));
}

export function makePlaceBag(id: string, place: Place, newId: () => string, cats: Category[]): Bag {
  const has = (c: Cat) => cats.some((x) => x.id === c);
  const items: Item[] = placeList(place.id).map((e) => ({ id: newId(), name: e.name, cat: has(e.cat) ? e.cat : OTHER, emoji: e.emoji, unit: e.unit, qty: e.qty, expiry: null, photo: null }));
  return { id, name: place.name, emoji: place.emoji, items };
}

/** Places that don't have a kit yet (matched by name, so a renamed kit brings its slot back) */
export function missingPlaces(d: Data): Place[] {
  return PLACES.filter((p) => !d.bags.some((b) => b.name === p.name));
}

export function makeBag(id: string, name: string, emoji: string, f: Family | null, newId: () => string, cats: Category[]): Bag {
  const has = (c: Cat) => cats.some((x) => x.id === c);
  const items: Item[] = f
    ? checklistFor(f).map((e) => ({ id: newId(), name: e.name, cat: has(e.cat) ? e.cat : OTHER, emoji: e.emoji, unit: e.unit, qty: e.qty, expiry: null, photo: null }))
    : [];
  return { id, name, emoji, items };
}

/** Expiry "YYYY-MM-DD" to a local date */
export function expiryDate(ymd: string): Date {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Days in a month (month 1-12), for the day wheel */
export function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function toYmd(year: number, month: number, day: number): string {
  const d = Math.min(day, daysInMonth(year, month));
  return `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

function startOfDay(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

/** Whole days from today until the expiry day; negative once past it */
export function daysLeft(ym: string, now = new Date()): number {
  return Math.round((startOfDay(expiryDate(ym)) - startOfDay(now)) / 86400000);
}

export type Status = 'expired' | 'soon' | 'ok' | 'unset' | 'never';

/** Within this many days counts as "soon" */
export const SOON_DAYS = 30;

export function status(item: Item, expires: boolean, now = new Date()): Status {
  if (!item.expiry) return expires ? 'unset' : 'never';
  const d = daysLeft(item.expiry, now);
  if (d < 0) return 'expired';
  if (d <= SOON_DAYS) return 'soon';
  return 'ok';
}

export type Dated = { item: Item; bag: Bag; days: number };

/** Every item with an expiry date, earliest first */
export function byExpiry(d: Data, now = new Date()): Dated[] {
  const out: Dated[] = [];
  for (const bag of d.bags) for (const item of bag.items) if (item.expiry) out.push({ item, bag, days: daysLeft(item.expiry, now) });
  return out.sort((a, b) => a.days - b.days);
}

export function soonCount(d: Data, now = new Date()): number {
  return byExpiry(d, now).filter((x) => x.days <= SOON_DAYS).length;
}

export function soonInBag(bag: Bag, now = new Date()): number {
  return bag.items.filter((i) => i.expiry && daysLeft(i.expiry, now) <= SOON_DAYS).length;
}

/** Text for the days-left tag */
export function daysLabel(days: number, ym: string): string {
  if (days < 0) return tr('已過期', 'Expired');
  if (days === 0) return tr('今天到期', 'Expires today');
  if (days <= SOON_DAYS) return tr(`剩 ${days} 天`, `${days} days left`);
  const [y, m, d] = ym.split('-');
  return `${y}/${Number(m)}/${Number(d)}`;
}

export type Reminder = { id: string; at: Date; title: string; body: string };

export const REMIND_BEFORE = [30, 7];

/** iOS keeps at most 64 pending local notifications; leave room for the two yearly check reminders */
export const MAX_REMINDERS = 60;

/** Expiry reminders still in the future, 09:00 on the day, earliest first, capped */
export function expiryReminders(d: Data, now = new Date()): Reminder[] {
  const out: Reminder[] = [];
  for (const bag of d.bags)
    for (const item of bag.items) {
      if (!item.expiry) continue;
      const end = expiryDate(item.expiry);
      for (const before of REMIND_BEFORE) {
        const at = new Date(end.getFullYear(), end.getMonth(), end.getDate() - before, 9, 0, 0);
        if (at.getTime() <= now.getTime()) continue;
        out.push({
          id: `${item.id}-${before}`,
          at,
          title: tr(`${item.name}再 ${before} 天過期`, `${item.name} expires in ${before} days`),
          body: tr(`${bag.name}・先拿出來吃掉或用掉，再補新的`, `${bag.name} · Use it up, then buy a replacement`),
        });
      }
    }
  return out.sort((a, b) => a.at.getTime() - b.at.getTime()).slice(0, MAX_REMINDERS);
}

/** Twice-a-year check: 9/21 (National Disaster Prevention Day) and 3/21 */
export const CHECK_DAYS = [
  { month: 9, day: 21 },
  { month: 3, day: 21 },
];

/** Change one item in one bag, returning new data */
export function updateItem(d: Data, bagId: string, item: Item): Data {
  return {
    ...d,
    bags: d.bags.map((b) =>
      b.id !== bagId
        ? b
        : { ...b, items: b.items.some((i) => i.id === item.id) ? b.items.map((i) => (i.id === item.id ? item : i)) : [...b.items, item] },
    ),
  };
}

export function removeItem(d: Data, bagId: string, itemId: string): Data {
  return { ...d, bags: d.bags.map((b) => (b.id !== bagId ? b : { ...b, items: b.items.filter((i) => i.id !== itemId) })) };
}

/** Put an item back where it was (undo after delete) */
export function restoreItem(d: Data, bagId: string, item: Item, index: number): Data {
  return {
    ...d,
    bags: d.bags.map((b) => {
      if (b.id !== bagId || b.items.some((i) => i.id === item.id)) return b;
      const items = [...b.items];
      items.splice(Math.min(index, items.length), 0, item);
      return { ...b, items };
    }),
  };
}

/** Read saved JSON; anything broken falls back to empty data */
export function parseData(text: string | null): Data {
  if (!text) return emptyData;
  try {
    const v = JSON.parse(text);
    const isItem = (i: any) => i && typeof i.id === 'string' && typeof i.name === 'string' && typeof i.qty === 'number';
    const bags: Bag[] = Array.isArray(v.bags)
      ? v.bags
          .filter((b: any) => b && typeof b.id === 'string' && Array.isArray(b.items))
          .map((b: any) => ({
            id: b.id,
            name: String(b.name ?? ''),
            emoji: String(b.emoji ?? '🎒'),
            items: b.items.filter(isItem).map((i: any) => ({
              id: i.id,
              name: i.name,
              cat: typeof i.cat === 'string' ? i.cat : catByName(i.name),
              emoji: String(i.emoji ?? '📦'),
              qty: i.qty,
              unit: String(i.unit ?? ''),
              expiry: typeof i.expiry === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(i.expiry) ? i.expiry : null,
              photo: typeof i.photo === 'string' ? i.photo : null,
            })),
          }))
      : [];
    const f = v.family;
    const family: Family | null =
      f && typeof f.adults === 'number' && typeof f.kids === 'number'
        ? { adults: f.adults, kids: f.kids, baby: f.baby === true, elder: f.elder === true, pet: f.pet === true, chronic: f.chronic === true }
        : null;
    const saved: Category[] = Array.isArray(v.cats)
      ? v.cats.filter((c: any) => c && typeof c.id === 'string' && typeof c.name === 'string' && c.id !== OTHER).map((c: any) => ({ id: c.id, name: c.name }))
      : DEFAULT_CATS.filter((c) => c.id !== OTHER);
    const otherName = Array.isArray(v.cats) ? v.cats.find((c: any) => c && c.id === OTHER)?.name : undefined;
    const cats = [...saved, { id: OTHER, name: typeof otherName === 'string' ? otherName : tr('其他', 'Other') }];
    // An item pointing at a category that no longer exists goes to "other"
    const known = new Set(cats.map((c) => c.id));
    for (const b of bags) for (const i of b.items) if (!known.has(i.cat)) i.cat = OTHER;
    return { bags, cats, unlocked: v.unlocked === true, lastCheck: typeof v.lastCheck === 'string' ? v.lastCheck : null, family };
  } catch {
    return emptyData;
  }
}

/** Whether a catalog item (by name) is one that expires; custom items are treated as expiring */
export function expiresByName(name: string): boolean {
  const e = CHECKLIST.find((x) => x.name === name || x.en === name);
  return e ? e.expires : true;
}



/** Icons to choose from when adding or editing an item */
export const ICONS = [
  '💧', '🥫', '🍪', '🍫', '🍜', '🍼', '🧃', '🍬',
  '🔦', '🔋', '📻', '🔌', '🕯️', '🔥', '🧯', '🔪',
  '🩹', '💊', '😷', '🧴', '🪥', '🧻', '🧷', '🩲',
  '🧥', '🧣', '🧤', '👟', '📯', '🗺️', '💵', '🪪',
  '📄', '👓', '🐾', '🐕', '👶', '⛑️', '🎒', '📦',
];

/** Category of a checklist item by name; anything else is "other" */
export function catByName(name: string): Cat {
  return CHECKLIST.find((x) => x.name === name || x.en === name)?.cat ?? OTHER;
}

export type Section = { cat: Cat; name: string; items: Item[] };

/** A bag's items grouped in category order, keeping each item's order within the bag; empty groups left out */
export function sections(bag: Bag, cats: Category[]): Section[] {
  return cats.map((c) => ({ cat: c.id, name: c.name, items: bag.items.filter((i) => i.cat === c.id) })).filter((x) => x.items.length);
}

/** Items in a category across all bags */
export function countInCat(d: Data, cat: Cat): number {
  return d.bags.reduce((n, b) => n + b.items.filter((i) => i.cat === cat).length, 0);
}

/** Add a category just before "other" */
export function addCat(d: Data, id: Cat, name: string): Data {
  const n = d.cats.length - 1;
  return { ...d, cats: [...d.cats.slice(0, n), { id, name }, ...d.cats.slice(n)] };
}

export function renameCat(d: Data, id: Cat, name: string): Data {
  return { ...d, cats: d.cats.map((c) => (c.id === id ? { ...c, name } : c)) };
}

/** Delete a category; its items move to "other". "other" itself cannot be deleted */
export function removeCat(d: Data, id: Cat): Data {
  if (id === OTHER) return d;
  return {
    ...d,
    cats: d.cats.filter((c) => c.id !== id),
    bags: d.bags.map((b) => ({ ...b, items: b.items.map((i) => (i.cat === id ? { ...i, cat: OTHER } : i)) })),
  };
}

/** Undo a delete: put the category back at its place and its items back in it */
export function restoreCat(d: Data, cat: Category, index: number, itemIds: string[]): Data {
  if (d.cats.some((c) => c.id === cat.id)) return d;
  const cats = [...d.cats];
  cats.splice(Math.min(index, cats.length - 1), 0, cat);
  const ids = new Set(itemIds);
  return { ...d, cats, bags: d.bags.map((b) => ({ ...b, items: b.items.map((i) => (ids.has(i.id) ? { ...i, cat: cat.id } : i)) })) };
}

/** Reorder categories; "other" stays last */
export function moveCat(d: Data, from: number, to: number): Data {
  const last = d.cats.length - 1;
  if (from === to || from < 0 || from >= last || to < 0 || to >= last) return d;
  const cats = [...d.cats];
  const [c] = cats.splice(from, 1);
  cats.splice(to, 0, c);
  return { ...d, cats };
}

/** Whether a group needs attention: something expired, expiring soon, or an expiring item with no date yet */
export function needsAttention(items: Item[], now = new Date()): boolean {
  return items.some((i) => (i.expiry ? daysLeft(i.expiry, now) <= SOON_DAYS : expiresByName(i.name)));
}



/**
 * Move an item to a category, placed before another item of that category, or after its last item when
 * beforeId is null (dropped at the end of a group, or on a closed group)
 */
export function moveTo(d: Data, bagId: string, itemId: string, cat: Cat, beforeId: string | null): Data {
  return {
    ...d,
    bags: d.bags.map((b) => {
      const it = b.items.find((i) => i.id === itemId);
      if (b.id !== bagId || !it || itemId === beforeId) return b;
      const items = b.items.filter((i) => i.id !== itemId);
      const moved = { ...it, cat };
      let at = beforeId ? items.findIndex((i) => i.id === beforeId) : -1;
      if (at < 0) {
        const lastInCat = items.map((i) => i.cat).lastIndexOf(cat);
        at = lastInCat < 0 ? items.length : lastInCat + 1;
      }
      items.splice(at, 0, moved);
      return { ...b, items };
    }),
  };
}

/** A row of the bag page while dragging: a group heading or an item, with its height */
export type FlatRow = { key: string; head: boolean; cat: Cat; height: number };

/**
 * Where a dragged row lands. Returns the insertion position among the other rows (the dragged one taken out),
 * never before the first heading when the list starts with one. Rows are laid out top to bottom with their heights.
 */
export function flatDrop(rows: FlatRow[], from: number, dy: number): number {
  'worklet';
  let top = 0;
  for (let j = 0; j < from; j++) top += rows[j].height;
  const h = rows[from].height;
  const center = top + h / 2 + dy;
  // Count the other rows whose middle (where they are now) is above the dragged row's center
  let y = 0;
  let t = 0;
  for (let j = 0; j < rows.length; j++) {
    if (j !== from && y + rows[j].height / 2 < center) t++;
    y += rows[j].height;
  }
  return Math.max(rows[0].head ? 1 : 0, t);
}

/** Category and the item to go before, for an insertion position from flatDrop */
export function dropTarget(rows: FlatRow[], from: number, t: number): { cat: Cat; beforeKey: string | null } {
  const rest = rows.filter((_, j) => j !== from);
  let cat = rest[0].cat;
  for (let j = 0; j < t && j < rest.length; j++) if (rest[j].head) cat = rest[j].cat;
  const next = rest[t];
  return { cat, beforeKey: next && !next.head ? next.key : null };
}
