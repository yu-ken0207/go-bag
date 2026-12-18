import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { C, R } from '../theme';
import { TEST_PURCHASE, buyMoreBags, restorePurchase, storeError, usePrice } from '../purchase';
import type { PurchaseResult } from '../iap';
import { Button, NavBar, s } from '../ui';
import { tr } from '../lang';

const POINTS = [
  tr('車上、公司、爸媽家，各管一個防災包', 'A kit for the car, work and your parents'),
  tr('一次買斷，不訂閱', 'One-time purchase, no subscription'),
  tr('沒有廣告、不收集任何資料', 'No ads, no data collected'),
];

/** The one-time purchase that allows more than one bag. Restore is required by App Review */
export function Unlock({ unlocked, onBack, onUnlocked }: { unlocked: boolean; onBack: () => void; onUnlocked: () => void }) {
  const price = usePrice();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [detail, setDetail] = useState('');

  const run = async (fn: () => Promise<PurchaseResult>, failed: string) => {
    setBusy(true);
    setMsg('');
    setDetail('');
    const r = await fn().catch((): PurchaseResult => 'failed');
    setBusy(false);
    if (r === 'done') return onUnlocked();
    setDetail(storeError());
    if (r === 'pending') setMsg(tr('等待核准中，核准後會自動解鎖', 'Waiting for approval. It unlocks automatically once approved.'));
    else if (r === 'none') setMsg(tr('這個 Apple 帳號沒有買過', 'No purchase found for this Apple Account'));
    else if (r === 'failed') setMsg(failed);
  };

  return (
    <View style={{ flex: 1 }}>
      <NavBar title="" onBack={onBack} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 40 }}>
        <Text style={{ fontSize: 56, textAlign: 'center', marginTop: 12 }}>🎒</Text>
        <Text style={{ fontSize: 26, fontWeight: '800', textAlign: 'center', marginTop: 8 }}>{unlocked ? tr('已買斷', 'Unlocked') : tr('管理更多防災包', 'Manage More Kits')}</Text>
        <Text style={[s.small, { textAlign: 'center', marginTop: 6, marginBottom: 20 }]}>
          {unlocked ? tr('可以新增任意數量的防災包', 'Add as many kits as you like') : tr('免費可以管 1 個防災包；提醒、清單、拍照都免費', '1 kit is free. Reminders, lists and photos are free.')}
        </Text>
        {!unlocked ? (
          <>
            <View style={{ backgroundColor: C.card, borderRadius: R, paddingHorizontal: 16 }}>
              {POINTS.map((p, i) => (
                <View key={p} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 14, borderTopWidth: i ? 0.5 : 0, borderTopColor: C.line }}>
                  <Text style={{ color: C.accent, fontSize: 17, fontWeight: '700' }}>✓</Text>
                  <Text style={{ fontSize: 16, flex: 1 }}>{p}</Text>
                </View>
              ))}
            </View>
            <Button
              style={{ marginHorizontal: 0, marginTop: 24, opacity: busy ? 0.6 : 1 }}
              title={busy ? tr('處理中…', 'Processing…') : price ? tr(`${price} 買斷`, `Unlock for ${price}`) : tr('買斷', 'Unlock')}
              onPress={() => !busy && run(buyMoreBags, tr('沒有買成功，請稍後再試', 'Purchase didn’t go through. Try again later.'))}
            />
            <Pressable accessibilityRole="button" disabled={busy} onPress={() => run(restorePurchase, tr('恢復購買失敗，請稍後再試', 'Restore failed. Try again later.'))} hitSlop={10} style={{ alignSelf: 'center', marginTop: 18 }}>
              <Text style={{ color: C.accent, fontSize: 15 }}>{tr('恢復購買', 'Restore Purchase')}</Text>
            </Pressable>
            {msg ? <Text style={{ color: C.red, fontSize: 14, textAlign: 'center', marginTop: 12 }}>{msg}</Text> : null}
            {detail ? (
              <Text selectable style={{ color: C.sub, fontSize: 11, textAlign: 'center', marginTop: 6 }}>
                {tr('商店回應：', 'Store response: ')}{detail}
              </Text>
            ) : null}
            {TEST_PURCHASE ? <Text style={{ color: C.sub, fontSize: 11, textAlign: 'center', marginTop: 6 }}>{tr('測試版：按買斷會直接解鎖', 'Test build: unlocks without paying')}</Text> : null}
          </>
        ) : (
          <Button style={{ marginHorizontal: 0 }} title={tr('好', 'OK')} onPress={onBack} />
        )}
      </ScrollView>
    </View>
  );
}
