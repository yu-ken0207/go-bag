import type { Purchase } from 'expo-iap';

/**
 * 買斷（解鎖多個防災包）的流程，只用到商店（StoreKit、Google Play）本身，不經過第三方伺服器。
 * 商店的函式從外面傳進來，測試時換成假的；實際接線在 purchase.ts。
 */
export type StoreApi = Pick<
  typeof import('expo-iap'),
  'initConnection' | 'fetchProducts' | 'requestPurchase' | 'finishTransaction' | 'getAvailablePurchases' | 'restorePurchases' | 'purchaseUpdatedListener'
>;

/** done：已解鎖；cancelled：自己按取消；pending：等家長同意或付款中；none：沒有買過；failed：其他錯誤 */
export type PurchaseResult = 'done' | 'cancelled' | 'pending' | 'none' | 'failed';

const codeOf = (e: unknown) => (e as { code?: string } | null)?.code;

/** 商店回的錯誤寫成一行（代碼、訊息、原生的詳細訊息），顯示在畫面上方便回報問題 */
export function describeError(e: unknown): string {
  const x = (e ?? {}) as { code?: string; message?: string; debugMessage?: string; responseCode?: number };
  const parts = [x.code, x.message, x.debugMessage, x.responseCode == null ? undefined : `#${x.responseCode}`];
  return [...new Set(parts.filter((p): p is string => !!p))].join(' / ').slice(0, 200) || String(e).slice(0, 200);
}

export function createIap(api: StoreApi, productId: string) {
  let connecting: Promise<void> | null = null;
  let onUnlocked: () => void = () => {};
  const finished = new Set<string>();
  let lastError = '';

  // 連線只做一次；失敗的話下次再試
  const connect = () => {
    connecting ??= api
      .initConnection()
      .then((ok) => {
        if (!ok) throw new Error('store unavailable');
      })
      .catch((e) => {
        connecting = null;
        throw e;
      });
    return connecting;
  };

  /** 商店說買到了：先解鎖，再跟商店說處理完了（沒說的話 iOS 每次開 App 會重送，Android 三天後自動退款） */
  const settle = async (x: Purchase): Promise<PurchaseResult> => {
    if (x.productId !== productId) return 'none';
    if (x.purchaseState === 'pending') return 'pending';
    if (x.purchaseState !== 'purchased') return 'none';
    onUnlocked();
    if (!finished.has(x.id)) {
      finished.add(x.id);
      // 失敗不影響解鎖，下次打開 App 會再試
      await api.finishTransaction({ purchase: x, isConsumable: false }).catch(() => finished.delete(x.id));
    }
    return 'done';
  };

  const settleAll = async (xs: Purchase[]): Promise<PurchaseResult> => {
    const results = await Promise.all(xs.map(settle));
    return results.includes('done') ? 'done' : results.includes('pending') ? 'pending' : 'none';
  };

  const checkOwned = async () => settleAll(await api.getAvailablePurchases());

  return {
    /** 打開 App 時呼叫：補上家長剛同意、或上次沒處理完的購買。回傳停止監聽的函式 */
    start(unlock: () => void): () => void {
      onUnlocked = unlock;
      const sub = api.purchaseUpdatedListener((x) => void settle(x));
      connect()
        .then(checkOwned)
        .catch(() => {});
      return () => {
        sub?.remove();
        onUnlocked = () => {};
      };
    },

    /** 商店顯示的當地價格，例如 NT$290、$9.99；拿不到回傳 null */
    async price(): Promise<string | null> {
      try {
        await connect();
        const products = await api.fetchProducts({ skus: [productId], type: 'in-app' });
        return products?.find((x) => x.id === productId)?.displayPrice ?? null;
      } catch {
        return null;
      }
    },

    async buy(): Promise<PurchaseResult> {
      lastError = '';
      try {
        await connect();
        // iOS 要先查過商品才能買
        await api.fetchProducts({ skus: [productId], type: 'in-app' });
        const got = await api.requestPurchase({ request: { apple: { sku: productId }, google: { skus: [productId] } }, type: 'in-app' });
        const result = await settleAll(Array.isArray(got) ? got : got ? [got] : []);
        if (result !== 'none') return result;
        const owned = await checkOwned();
        if (owned === 'none') lastError = 'no transaction returned';
        return owned === 'none' ? 'failed' : owned;
      } catch (e) {
        lastError = describeError(e);
        const code = codeOf(e);
        if (code === 'user-cancelled') return 'cancelled';
        if (code === 'deferred-payment' || code === 'pending') return 'pending';
        if (code === 'already-owned') {
          const owned = await checkOwned().catch(() => 'failed' as const);
          return owned === 'none' ? 'failed' : owned;
        }
        return 'failed';
      }
    },

    /** 上一次購買或恢復時商店回的錯誤；沒有錯誤是空字串 */
    lastError: () => lastError,

    /** 換手機或重裝 App 時，把之前買過的找回來 */
    async restore(): Promise<PurchaseResult> {
      lastError = '';
      try {
        await connect();
        await api.restorePurchases();
        return await checkOwned();
      } catch (e) {
        lastError = describeError(e);
        return codeOf(e) === 'user-cancelled' ? 'cancelled' : 'failed';
      }
    },
  };
}
