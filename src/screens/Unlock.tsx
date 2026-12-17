import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { C, R } from '../theme';
import { TEST_PURCHASE, buyMoreBags, restorePurchase, storeError, usePrice } from '../purchase';
import type { PurchaseResult } from '../iap';
import { Button, NavBar, s } from '../ui';

const POINTS = ['車上、公司、爸媽家，各管一個防災包', '一次買斷，不訂閱', '沒有廣告、不收集任何資料'];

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
    if (r === 'pending') setMsg('等待核准中，核准後會自動解鎖');
    else if (r === 'none') setMsg('這個 Apple 帳號沒有買過');
    else if (r === 'failed') setMsg(failed);
  };

  return (
    <View style={{ flex: 1 }}>
      <NavBar title="" onBack={onBack} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 40 }}>
        <Text style={{ fontSize: 56, textAlign: 'center', marginTop: 12 }}>🎒</Text>
        <Text style={{ fontSize: 26, fontWeight: '800', textAlign: 'center', marginTop: 8 }}>{unlocked ? '已買斷' : '管理更多防災包'}</Text>
        <Text style={[s.small, { textAlign: 'center', marginTop: 6, marginBottom: 20 }]}>
          {unlocked ? '可以新增任意數量的防災包' : '免費可以管 1 個防災包；提醒、清單、拍照都免費'}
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
              title={busy ? '處理中…' : price ? `${price} 買斷` : '買斷'}
              onPress={() => !busy && run(buyMoreBags, '沒有買成功，請稍後再試')}
            />
            <Pressable accessibilityRole="button" disabled={busy} onPress={() => run(restorePurchase, '恢復購買失敗，請稍後再試')} hitSlop={10} style={{ alignSelf: 'center', marginTop: 18 }}>
              <Text style={{ color: C.accent, fontSize: 15 }}>恢復購買</Text>
            </Pressable>
            {msg ? <Text style={{ color: C.red, fontSize: 14, textAlign: 'center', marginTop: 12 }}>{msg}</Text> : null}
            {detail ? (
              <Text selectable style={{ color: C.sub, fontSize: 11, textAlign: 'center', marginTop: 6 }}>
                商店回應：{detail}
              </Text>
            ) : null}
            {TEST_PURCHASE ? <Text style={{ color: C.sub, fontSize: 11, textAlign: 'center', marginTop: 6 }}>測試版：按買斷會直接解鎖</Text> : null}
          </>
        ) : (
          <Button style={{ marginHorizontal: 0 }} title="好" onPress={onBack} />
        )}
      </ScrollView>
    </View>
  );
}
