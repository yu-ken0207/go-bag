// The app follows the phone's language; these tests use Chinese unless they load the module again in English
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'zh' }] }));

import {
  byExpiry,
  canAddBag,
  checklistFor,
  addCat,
  countInCat,
  DEFAULT_CATS,
  moveCat,
  removeCat,
  renameCat,
  restoreCat,
  daysInMonth,
  dropTarget,
  flatDrop,
  moveTo,
  type FlatRow,
  needsAttention,
  sections,
  daysLabel,
  toYmd,
  daysLeft,
  emptyData,
  expiryDate,
  expiryReminders,
  makeBag,
  MAX_REMINDERS,
  parseData,
  removeItem,
  restoreItem,
  soonCount,
  status,
  updateItem,
  type Data,
  type Item,
} from '../src/logic';

const fam = { adults: 2, kids: 1, baby: false, elder: false, pet: false, chronic: false };
let n = 0;
const id = () => `i${n++}`;
const item = (over: Partial<Item> = {}): Item => ({ id: id(), cat: 'other', name: '水', emoji: '💧', qty: 1, unit: '瓶', expiry: null, photo: null, ...over });
const data = (items: Item[]): Data => ({ ...emptyData, bags: [{ id: 'b1', name: '家裡的防災包', emoji: '🏠', items }] });
const now = new Date(2026, 11, 17, 10, 0); // 2026-12-17

describe('checklist', () => {
  test('per-person quantities follow family size', () => {
    const water = checklistFor(fam).find((e) => e.name.startsWith('瓶裝水'))!;
    expect(water.qty).toBe(15);
    expect(checklistFor({ ...fam, adults: 1, kids: 0 }).find((e) => e.name.startsWith('瓶裝水'))!.qty).toBe(5);
  });
  test('special items only when chosen', () => {
    expect(checklistFor(fam).some((e) => e.name === '奶粉')).toBe(false);
    const all = checklistFor({ ...fam, baby: true, elder: true, pet: true, chronic: true });
    for (const name of ['奶粉', '老花眼鏡', '寵物飼料', '常備藥（7 天份）']) expect(all.some((e) => e.name === name)).toBe(true);
  });
  test('zero people still gets one person', () => {
    expect(checklistFor({ ...fam, adults: 0, kids: 0 }).find((e) => e.name === '哨子')!.qty).toBe(1);
  });
  test('makeBag turns the checklist into items without dates', () => {
    const b = makeBag('b', '家', '🏠', fam, id, DEFAULT_CATS);
    expect(b.items.length).toBe(checklistFor(fam).length);
    expect(b.items.every((i) => i.expiry === null)).toBe(true);
    expect(makeBag('b', '車', '🚗', null, id, DEFAULT_CATS).items).toEqual([]);
  });
});

describe('expiry', () => {
  test('full date and month lengths', () => {
    expect(expiryDate('2027-02-14')).toEqual(new Date(2027, 1, 14));
    expect(daysInMonth(2027, 2)).toBe(28);
    expect(daysInMonth(2028, 2)).toBe(29);
    expect(toYmd(2027, 2, 31)).toBe('2027-02-28');
    expect(toYmd(2027, 9, 5)).toBe('2027-09-05');
  });
  test('the expiry day itself is today, the day after is expired', () => {
    expect(daysLeft('2026-12-17', now)).toBe(0);
    expect(daysLeft('2026-12-16', now)).toBe(-1);
  });
  test('days left counts whole days', () => {
    expect(daysLeft('2026-12-31', now)).toBe(14);
    expect(daysLeft('2026-11-30', now)).toBe(-17);
  });
  test('status', () => {
    expect(status(item({ expiry: '2026-11-30' }), true, now)).toBe('expired');
    expect(status(item({ expiry: '2026-12-31' }), true, now)).toBe('soon'); // 14 days
    expect(status(item({ expiry: '2027-01-31' }), true, now)).toBe('ok'); // 45 days
    expect(status(item(), true, now)).toBe('unset');
    expect(status(item(), false, now)).toBe('never');
  });
  test('labels', () => {
    expect(daysLabel(-1, '2026-11-30')).toBe('已過期');
    expect(daysLabel(0, '2026-12-31')).toBe('今天到期');
    expect(daysLabel(5, '2026-12-31')).toBe('剩 5 天');
    expect(daysLabel(200, '2027-07-15')).toBe('2027/7/15');
  });
  test('sorted earliest first and soon count', () => {
    const d = data([item({ expiry: '2028-01-31' }), item({ expiry: '2026-12-31' }), item(), item({ expiry: '2026-10-31' })]);
    expect(byExpiry(d, now).map((x) => x.item.expiry)).toEqual(['2026-10-31', '2026-12-31', '2028-01-31']);
    expect(soonCount(d, now)).toBe(2);
  });
});

describe('reminders', () => {
  test('30 and 7 days before, at 09:00, future only', () => {
    const r = expiryReminders(data([item({ id: 'w', expiry: '2026-12-31' })]), now);
    // Dec 31 - 30 = Dec 1 (past), Dec 31 - 7 = Dec 24
    expect(r.map((x) => x.id)).toEqual(['w-7']);
    expect(r[0].at).toEqual(new Date(2026, 11, 24, 9, 0, 0));
    expect(r[0].title).toContain('7 天');
  });
  test('capped for the iOS limit', () => {
    const many = Array.from({ length: 50 }, () => item({ expiry: '2028-06-30' }));
    expect(expiryReminders(data(many), now).length).toBe(MAX_REMINDERS);
  });
});

describe('editing', () => {
  test('update replaces or appends', () => {
    const a = item({ id: 'a' });
    let d = data([a]);
    d = updateItem(d, 'b1', { ...a, qty: 9 });
    expect(d.bags[0].items[0].qty).toBe(9);
    d = updateItem(d, 'b1', item({ id: 'c' }));
    expect(d.bags[0].items.map((i) => i.id)).toEqual(['a', 'c']);
  });
  test('remove then restore at the same place', () => {
    const items = [item({ id: 'a' }), item({ id: 'b' }), item({ id: 'c' })];
    const d = removeItem(data(items), 'b1', 'b');
    expect(d.bags[0].items.map((i) => i.id)).toEqual(['a', 'c']);
    const back = restoreItem(d, 'b1', items[1], 1);
    expect(back.bags[0].items.map((i) => i.id)).toEqual(['a', 'b', 'c']);
    expect(restoreItem(back, 'b1', items[1], 1).bags[0].items.length).toBe(3);
  });
  test('one free bag, more after unlocking', () => {
    expect(canAddBag(emptyData)).toBe(true);
    expect(canAddBag(data([]))).toBe(false);
    expect(canAddBag({ ...data([]), unlocked: true })).toBe(true);
  });
});

describe('saved data', () => {
  test('round trip', () => {
    const d = { ...data([item({ id: 'a', expiry: '2027-05-31', photo: 'file:///p.jpg' })]), family: fam };
    expect(parseData(JSON.stringify(d))).toEqual(d);
  });
  test('broken input falls back', () => {
    expect(parseData(null)).toEqual(emptyData);
    expect(parseData('{oops')).toEqual(emptyData);
    const bad = parseData(JSON.stringify({ bags: [{ id: 'b', items: [{ id: 'x', name: 'n', qty: 1, expiry: '2027-05' }, { nope: 1 }] }] }));
    expect(bad.bags[0].items).toHaveLength(1);
    expect(bad.bags[0].items[0].expiry).toBeNull();
  });
});


describe('categories', () => {
  test('checklist items carry their category; groups follow category order', () => {
    const b = makeBag('b', '家', '🏠', { ...fam, pet: true }, id, DEFAULT_CATS);
    expect(b.items.find((i) => i.name === '手電筒')!.cat).toBe('power');
    expect(b.items.find((i) => i.name === '寵物飼料')!.cat).toBe('family');
    expect(sections(b, DEFAULT_CATS).map((x) => x.cat)).toEqual(['food', 'power', 'medical', 'clothes', 'docs', 'family']);
  });
  test('saved items without a category get one from the checklist name', () => {
    const d = parseData(JSON.stringify({ bags: [{ id: 'b', items: [{ id: 'x', name: '口罩', qty: 1 }, { id: 'y', name: '自己的', qty: 1 }] }] }));
    expect(d.bags[0].items.map((i) => i.cat)).toEqual(['medical', 'other']);
  });
  test('attention', () => {
    const soon = item({ name: '口罩', expiry: '2026-12-20' });
    const later = item({ name: '口罩', expiry: '2028-01-01' });
    const flash = item({ name: '手電筒' });
    expect(needsAttention([later, flash], now)).toBe(false);
    expect(needsAttention([soon], now)).toBe(true);
    expect(needsAttention([item({ name: '口罩' })], now)).toBe(true);
  });
});

describe('drag across categories', () => {
  const H = (cat: any, key = cat): FlatRow => ({ key: 'h-' + key, head: true, cat, height: 50 });
  const I = (key: string, cat: any): FlatRow => ({ key, head: false, cat, height: 64 });
  // food: a b | power: p | clothes (closed)
  const rows = [H('food'), I('a', 'food'), I('b', 'food'), H('power'), I('p', 'power'), H('clothes')];
  test('small moves stay, a row down lands after the next row', () => {
    expect(flatDrop(rows, 1, 10)).toBe(1);
    expect(flatDrop(rows, 1, 70)).toBe(2);
    expect(flatDrop(rows, 2, -70)).toBe(1);
  });
  test('never above the first heading', () => {
    expect(flatDrop(rows, 1, -500)).toBe(1);
  });
  test('target category and neighbour', () => {
    // a dragged past the power heading, before p
    expect(dropTarget(rows, 1, 3)).toEqual({ cat: 'power', beforeKey: 'p' });
    // a dropped after the closed clothes heading
    expect(dropTarget(rows, 1, 5)).toEqual({ cat: 'clothes', beforeKey: null });
    // a stays in food at the end
    expect(dropTarget(rows, 1, 2)).toEqual({ cat: 'food', beforeKey: null });
  });
  test('moveTo changes category and position', () => {
    const d = data([item({ id: 'a', cat: 'food' }), item({ id: 'b', cat: 'food' }), item({ id: 'p', cat: 'power' })]);
    const one = moveTo(d, 'b1', 'a', 'power', 'p').bags[0].items;
    expect(one.map((i) => `${i.id}:${i.cat}`)).toEqual(['b:food', 'a:power', 'p:power']);
    const end = moveTo(d, 'b1', 'a', 'food', null).bags[0].items;
    expect(end.map((i) => i.id)).toEqual(['b', 'a', 'p']);
    const fresh = moveTo(d, 'b1', 'b', 'docs', null).bags[0].items;
    expect(fresh.map((i) => `${i.id}:${i.cat}`)).toEqual(['a:food', 'p:power', 'b:docs']);
  });
});

describe('custom categories', () => {
  const two = () => data([item({ id: 'a', cat: 'food' }), item({ id: 'b', cat: 'power' })]);
  test('add goes before other, rename, count', () => {
    let d = addCat(two(), 'c1', '車用');
    expect(d.cats.map((c) => c.id).slice(-2)).toEqual(['c1', 'other']);
    d = renameCat(d, 'c1', '汽車');
    expect(d.cats.find((c) => c.id === 'c1')!.name).toBe('汽車');
    expect(countInCat(d, 'food')).toBe(1);
  });
  test('delete moves items to other; undo puts them back; other cannot be deleted', () => {
    const d = two();
    const gone = removeCat(d, 'food');
    expect(gone.cats.some((c) => c.id === 'food')).toBe(false);
    expect(gone.bags[0].items[0].cat).toBe('other');
    const back = restoreCat(gone, { id: 'food', name: '飲水食物' }, 0, ['a']);
    expect(back.cats[0].id).toBe('food');
    expect(back.bags[0].items[0].cat).toBe('food');
    expect(removeCat(d, 'other')).toBe(d);
  });
  test('reorder keeps other last', () => {
    const d = two();
    expect(moveCat(d, 0, 2).cats.map((c) => c.id).slice(0, 3)).toEqual(['power', 'medical', 'food']);
    expect(moveCat(d, 0, d.cats.length - 1)).toBe(d);
  });
  test('saved categories: kept, other always last, unknown item categories go to other', () => {
    const d = parseData(JSON.stringify({ cats: [{ id: 'x', name: '自訂' }], bags: [{ id: 'b', items: [{ id: 'i', name: 'n', qty: 1, cat: 'gone' }, { id: 'j', name: 'n', qty: 1, cat: 'x' }] }] }));
    expect(d.cats).toEqual([{ id: 'x', name: '自訂' }, { id: 'other', name: '其他' }]);
    expect(d.bags[0].items.map((i) => i.cat)).toEqual(['other', 'x']);
    expect(parseData('{}').cats).toEqual(DEFAULT_CATS);
  });
  test('new bag after a checklist category was deleted', () => {
    const cats = DEFAULT_CATS.filter((c) => c.id !== 'docs');
    const b = makeBag('b', '家', '🏠', fam, id, cats);
    expect(b.items.find((i) => i.name === '證件影本')!.cat).toBe('other');
  });
});

describe('place kits', () => {
  const { PLACES, placeList, makePlaceBag, missingPlaces, emptyData, DEFAULT_CATS } = require('../src/logic');
  test('each place has its own list', () => {
    expect(placeList('car')).toHaveLength(12);
    expect(placeList('office')).toHaveLength(10);
    expect(placeList('parents').map((e: any) => e.name)).toEqual(expect.arrayContaining(['老花眼鏡', '藥單影本']));
    expect(placeList('car').map((e: any) => e.name)).toContain('三角警示牌');
  });
  test('a place disappears from the slots once its kit exists', () => {
    let n = 0;
    const bag = makePlaceBag('b1', PLACES[0], () => `i${n++}`, DEFAULT_CATS);
    expect(bag.items).toHaveLength(12);
    expect(missingPlaces({ ...emptyData, bags: [bag] }).map((p: any) => p.id)).toEqual(['office', 'parents']);
    expect(missingPlaces(emptyData)).toHaveLength(3);
  });
});

describe('english', () => {
  const load = () => {
    let m: typeof import('../src/logic') = null as any;
    jest.isolateModules(() => {
      jest.doMock('../src/lang', () => ({ lang: 'en', tr: (_zh: string, en: string) => en }));
      m = require('../src/logic');
    });
    return m;
  };
  it('names the checklist, categories and places in English, without units', () => {
    const m = load();
    const list = m.checklistFor({ adults: 1, kids: 0, baby: true, elder: true, pet: true, chronic: true });
    expect(list[0]).toMatchObject({ name: 'Bottled water 600 ml', unit: '', qty: 5 });
    expect(list.every((e) => !/[\u4e00-\u9fff]/.test(e.name))).toBe(true);
    expect(m.DEFAULT_CATS.map((c) => c.name)).toContain('Water & food');
    expect(m.PLACES[0].name).toBe('Car kit');
    for (const p of m.PLACES) expect(m.placeList(p.id).every((e) => !/[\u4e00-\u9fff]/.test(e.name))).toBe(true);
    expect(m.daysLabel(3, '2030-01-01')).toBe('3 days left');
  });
  it('still knows Chinese item names saved before', () => {
    const m = load();
    expect(m.catByName('瓶裝水 600ml')).toBe('food');
    expect(m.expiresByName('手電筒')).toBe(false);
    expect(m.expiresByName('Flashlight')).toBe(false);
  });
});
