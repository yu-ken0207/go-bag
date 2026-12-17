import { createIap, type StoreApi } from '../src/iap';

const ID = 'app.fullunlock';
const bought = (over = {}) => ({ id: 't1', productId: ID, purchaseState: 'purchased', ...over });
const err = (code: string) => Object.assign(new Error(code), { code });

function setup(over: Record<string, unknown> = {}) {
  let listener: (x: unknown) => void = () => {};
  const remove = jest.fn();
  const api = {
    initConnection: jest.fn(async () => true),
    fetchProducts: jest.fn(async () => [{ id: ID, displayPrice: '$9.99' }]),
    requestPurchase: jest.fn(async () => bought()),
    finishTransaction: jest.fn(async () => undefined),
    getAvailablePurchases: jest.fn(async () => []),
    restorePurchases: jest.fn(async () => undefined),
    purchaseUpdatedListener: jest.fn((fn: (x: unknown) => void) => {
      listener = fn;
      return { remove };
    }),
    ...over,
  };
  const unlock = jest.fn();
  const iap = createIap(api as unknown as StoreApi, ID);
  const stop = iap.start(unlock);
  return { api, iap, unlock, stop, remove, emit: (x: unknown) => listener(x) };
}
const settle = () => new Promise((r) => setTimeout(r, 0));

describe('買斷多個防災包', () => {
  test('買成功：解鎖，並跟商店說處理完了（不是消耗品）', async () => {
    const { api, iap, unlock } = setup();
    expect(await iap.buy()).toBe('done');
    expect(unlock).toHaveBeenCalled();
    expect(api.finishTransaction).toHaveBeenCalledWith({ purchase: bought(), isConsumable: false });
  });

  test('同一筆從購買結果和監聽各來一次：只結案一次', async () => {
    const { api, iap, emit } = setup();
    await iap.buy();
    emit(bought());
    await settle();
    expect(api.finishTransaction).toHaveBeenCalledTimes(1);
  });

  test.each([
    ['user-cancelled', 'cancelled'],
    ['deferred-payment', 'pending'],
    ['network-error', 'failed'],
    ['sku-not-found', 'failed'],
  ])('商店回 %s：結果是 %s，不解鎖', async (code, result) => {
    const { iap, unlock } = setup({ requestPurchase: jest.fn(async () => Promise.reject(err(code))) });
    expect(await iap.buy()).toBe(result);
    expect(unlock).not.toHaveBeenCalled();
  });

  test('記下商店回的錯誤，下一次購買成功就清掉', async () => {
    const e = Object.assign(err('user-cancelled'), { debugMessage: 'SKErrorDomain 2' });
    const { iap } = setup({ requestPurchase: jest.fn(async () => bought()).mockRejectedValueOnce(e) });
    expect(await iap.buy()).toBe('cancelled');
    expect(iap.lastError()).toBe('user-cancelled / SKErrorDomain 2');
    expect(await iap.buy()).toBe('done');
    expect(iap.lastError()).toBe('');
  });

  test('商店沒回交易也沒報錯：錯誤寫 no transaction returned', async () => {
    const { iap } = setup({ requestPurchase: jest.fn(async () => null) });
    expect(await iap.buy()).toBe('failed');
    expect(iap.lastError()).toBe('no transaction returned');
  });

  test('Android 付款中：不解鎖，也不結案', async () => {
    const { api, iap, unlock } = setup({ requestPurchase: jest.fn(async () => [bought({ purchaseState: 'pending' })]) });
    expect(await iap.buy()).toBe('pending');
    expect(unlock).not.toHaveBeenCalled();
    expect(api.finishTransaction).not.toHaveBeenCalled();
  });

  test('已經買過：直接解鎖', async () => {
    const { iap, unlock } = setup({
      requestPurchase: jest.fn(async () => Promise.reject(err('already-owned'))),
      getAvailablePurchases: jest.fn(async () => [bought()]),
    });
    expect(await iap.buy()).toBe('done');
    expect(unlock).toHaveBeenCalled();
  });

  test('家長之後同意：監聽收到就解鎖；停止監聽後不再解鎖', async () => {
    const { unlock, emit, stop, remove } = setup();
    emit(bought());
    expect(unlock).toHaveBeenCalledTimes(1);
    stop();
    expect(remove).toHaveBeenCalled();
    emit(bought({ id: 't2' }));
    expect(unlock).toHaveBeenCalledTimes(1);
  });

  test('打開 App 時自動找回買過的；別的商品不算', async () => {
    const a = setup({ getAvailablePurchases: jest.fn(async () => [bought()]) });
    await settle();
    expect(a.unlock).toHaveBeenCalled();
    const b = setup({ getAvailablePurchases: jest.fn(async () => [bought({ productId: 'other' })]) });
    await settle();
    expect(b.unlock).not.toHaveBeenCalled();
  });

  test('恢復購買：找到、沒買過、連不上', async () => {
    expect(await setup({ getAvailablePurchases: jest.fn(async () => [bought()]) }).iap.restore()).toBe('done');
    expect(await setup().iap.restore()).toBe('none');
    expect(await setup({ restorePurchases: jest.fn(async () => Promise.reject(err('sync-error'))) }).iap.restore()).toBe('failed');
  });

  test('結案失敗：還是解鎖，下次收到會再試', async () => {
    const finishTransaction = jest.fn(async () => Promise.reject(err('network-error')));
    const { iap, unlock, emit } = setup({ finishTransaction });
    expect(await iap.buy()).toBe('done');
    expect(unlock).toHaveBeenCalled();
    emit(bought());
    await settle();
    expect(finishTransaction).toHaveBeenCalledTimes(2);
  });

  test('價格用商店給的；連不上是 null，之後會重新連線', async () => {
    expect(await setup().iap.price()).toBe('$9.99');
    const initConnection = jest.fn(async () => true).mockRejectedValueOnce(err('init-connection'));
    const { iap } = setup({ initConnection });
    await settle();
    expect(await iap.price()).toBe('$9.99');
    const off = setup({ initConnection: jest.fn(async () => false) });
    expect(await off.iap.price()).toBeNull();
    expect(await off.iap.buy()).toBe('failed');
  });
});
