import { Linking, ScrollView, Text } from 'react-native';
import { C } from '../theme';
import type { Data } from '../logic';
import { Group, Row, Section, Title, s } from '../ui';
import { tr } from '../lang';

export function Settings({ data, notifyOn, onAskNotify, onChecked, onTest, onCats, onWipe, onUnlock }: { data: Data; notifyOn: boolean; onAskNotify: () => void; onChecked: () => void; onTest: () => void; onCats: () => void; onWipe: () => void; onUnlock: () => void }) {
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
      <Title>{tr('設定', 'Settings')}</Title>
      <Section>{tr('提醒', 'Reminders')}</Section>
      <Group>
        <Row
          name={tr('通知', 'Notifications')}
          meta={notifyOn ? tr('過期前 30 天、7 天通知', '30 and 7 days before expiry') : tr('關閉時不會收到過期提醒', 'Off: no expiry reminders')}
          right={<Text style={{ color: notifyOn ? C.sub : C.accent, fontSize: 16 }}>{notifyOn ? tr('已開啟', 'On') : tr('開啟 ›', 'Turn On ›')}</Text>}
          onPress={notifyOn ? () => Linking.openSettings() : onAskNotify}
        />
        <Row name={tr('定期檢查', 'Regular Check')} meta={tr('每年 3/21、9/21（國家防災日）上午 9 點', 'Every Mar 21 and Sep 21, 9 AM')} last={!__DEV__} />
        {__DEV__ ? <Row name={tr('傳送測試通知', 'Send Test Notification')} meta={tr('開發版才有：5 秒後通知，先回到主畫面', 'Dev build only: arrives in 5 seconds')} last onPress={onTest} right={<Text style={{ color: C.accent, fontSize: 16 }}>{tr('傳送', 'Send')}</Text>} /> : null}
      </Group>
      <Section>{tr('物資', 'Items')}</Section>
      <Group>
        <Row name={tr('類別', 'Categories')} meta={tr(`${data.cats.length} 個類別`, `${data.cats.length} categories`)} onPress={onCats} right={<Text style={{ color: C.sub, fontSize: 20 }}>›</Text>} />
        <Row name={tr('多個防災包', 'More Kits')} meta={data.unlocked ? tr('已買斷', 'Unlocked') : tr('免費可以管 1 個', '1 kit is free')} last onPress={onUnlock} right={<Text style={{ color: C.sub, fontSize: 16 }}>{data.unlocked ? '' : tr('買斷、恢復購買 ›', 'Unlock or Restore ›')}</Text>} />
      </Group>
      <Section>{tr('檢查', 'Check')}</Section>
      <Group>
        <Row name={tr('我檢查完了', 'I Checked My Kits')} meta={data.lastCheck ? tr(`上次 ${data.lastCheck}`, `Last: ${data.lastCheck}`) : tr('還沒檢查過', 'Not checked yet')} last onPress={onChecked} right={<Text style={{ color: C.accent, fontSize: 16 }}>{tr('記錄', 'Log')}</Text>} />
      </Group>
      <Section>{tr('隱私', 'Privacy')}</Section>
      <Group>
        <Row name={tr('資料只存在這支手機', 'Data stays on this iPhone')} meta={tr('不用帳號、不收集任何資料', 'No account. No data collected.')} last />
      </Group>
      {__DEV__ ? (
        <>
          <Section>{tr('開發版才有', 'Dev build only')}</Section>
          <Group>
            <Row name={tr('清除所有資料', 'Erase All Data')} meta={tr('回到剛安裝的樣子：防災包、類別、照片、提醒全部刪除', 'Back to a fresh install')} last onPress={onWipe} right={<Text style={{ color: C.red, fontSize: 16 }}>{tr('清除', 'Erase')}</Text>} />
          </Group>
        </>
      ) : null}
      <Text style={[s.sec, { textAlign: 'center', paddingTop: 24 }]}>{tr('防災包管家・Yukai Lab', 'Go Bag · Yukai Lab')}</Text>
    </ScrollView>
  );
}
