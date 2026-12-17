import {
  byExpiry,
  canAddBag,
  checklistFor,
  daysInMonth,
  daysLabel,
  toYmd,
  dropIndex,
  moveItem,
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
const item = (over: Partial<Item> = {}): Item => ({ id: id(), name: '水', emoji: '💧', qty: 1, unit: '瓶', expiry: null, photo: null, ...over });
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
    const b = makeBag('b', '家', '🏠', fam, id);
    expect(b.items.length).toBe(checklistFor(fam).length);
    expect(b.items.every((i) => i.expiry === null)).toBe(true);
    expect(makeBag('b', '車', '🚗', null, id).items).toEqual([]);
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

describe('reorder', () => {
  const ids = (d: Data) => d.bags[0].items.map((i) => i.id);
  const three = () => data([item({ id: 'a' }), item({ id: 'b' }), item({ id: 'c' })]);
  test('move down and up', () => {
    expect(ids(moveItem(three(), 'b1', 0, 2))).toEqual(['b', 'c', 'a']);
    expect(ids(moveItem(three(), 'b1', 2, 0))).toEqual(['c', 'a', 'b']);
    expect(ids(moveItem(three(), 'b1', 1, 1))).toEqual(['a', 'b', 'c']);
    expect(ids(moveItem(three(), 'b1', 5, 0))).toEqual(['a', 'b', 'c']);
  });
  test('drop index rounds to rows and stays inside', () => {
    expect(dropIndex(1, 30, 64, 5)).toBe(1);
    expect(dropIndex(1, 40, 64, 5)).toBe(2);
    expect(dropIndex(1, -500, 64, 5)).toBe(0);
    expect(dropIndex(1, 9999, 64, 5)).toBe(4);
  });
});
