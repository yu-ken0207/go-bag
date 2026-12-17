import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { requireOptionalNativeModule } from 'expo';
import { createIap, type PurchaseResult, type StoreApi } from './iap';

/** App Store Connect 和 Google Play 後台的商品編號，建好之後不能改 */
export const PRODUCT_ID = 'gobag.morebags';

/**
 * 沒有商店可用的地方（網頁預覽、Expo Go）：按下去直接當成買到了，方便測試多個防災包。
 * 正式版（不是 __DEV__）一定走商店；就算內購模組載入失敗，也只會買不了，不會免費解鎖。
 */
export const TEST_PURCHASE = Platform.OS === 'web' || (__DEV__ && !requireOptionalNativeModule('ExpoIap'));

let cached: ReturnType<typeof createIap> | null = null;
const iap = () => (cached ??= createIap(require('expo-iap') as StoreApi, PRODUCT_ID));

export function startPurchases(onUnlocked: () => void): () => void {
  if (TEST_PURCHASE) return () => {};
  try {
    return iap().start(onUnlocked);
  } catch {
    return () => {};
  }
}

export async function buyMoreBags(): Promise<PurchaseResult> {
  return TEST_PURCHASE ? 'done' : iap().buy();
}

export async function restorePurchase(): Promise<PurchaseResult> {
  return TEST_PURCHASE ? 'none' : iap().restore();
}

/** 上一次購買或恢復時商店回的錯誤，畫面用小字顯示，方便使用者回報 */
export function storeError(): string {
  return TEST_PURCHASE ? '' : (cached?.lastError() ?? '');
}

/** 商店的當地價格；還沒拿到或拿不到是 null，畫面就不寫價格（付款視窗一定會顯示） */
export function usePrice(): string | null {
  const [price, setPrice] = useState<string | null>(TEST_PURCHASE ? 'NT$30' : null); // 測試模式顯示的假價格
  useEffect(() => {
    if (TEST_PURCHASE) return;
    let on = true;
    iap()
      .price()
      .then((x) => on && setPrice(x));
    return () => {
      on = false;
    };
  }, []);
  return price;
}
