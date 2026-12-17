import { Linking, ScrollView, Text } from 'react-native';
import { C } from '../theme';
import type { Data } from '../logic';
import { Group, Row, Section, Title, s } from '../ui';

export function Settings({ data, notifyOn, onAskNotify, onChecked, onTest, onCats, onWipe, onUnlock }: { data: Data; notifyOn: boolean; onAskNotify: () => void; onChecked: () => void; onTest: () => void; onCats: () => void; onWipe: () => void; onUnlock: () => void }) {
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
      <Title>設定</Title>
      <Section>提醒</Section>
      <Group>
        <Row
          name="通知"
          meta={notifyOn ? '過期前 30 天、7 天通知' : '關閉時不會收到過期提醒'}
          right={<Text style={{ color: notifyOn ? C.sub : C.accent, fontSize: 16 }}>{notifyOn ? '已開啟' : '開啟 ›'}</Text>}
          onPress={notifyOn ? () => Linking.openSettings() : onAskNotify}
        />
        <Row name="定期檢查" meta="每年 3/21、9/21（國家防災日）上午 9 點" last={!__DEV__} />
        {__DEV__ ? <Row name="傳送測試通知" meta="開發版才有：5 秒後通知，先回到主畫面" last onPress={onTest} right={<Text style={{ color: C.accent, fontSize: 16 }}>傳送</Text>} /> : null}
      </Group>
      <Section>物資</Section>
      <Group>
        <Row name="類別" meta={`${data.cats.length} 個類別`} onPress={onCats} right={<Text style={{ color: C.sub, fontSize: 20 }}>›</Text>} />
        <Row name="多個防災包" meta={data.unlocked ? '已買斷' : '免費可以管 1 個'} last onPress={onUnlock} right={<Text style={{ color: C.sub, fontSize: 16 }}>{data.unlocked ? '' : '買斷、恢復購買 ›'}</Text>} />
      </Group>
      <Section>檢查</Section>
      <Group>
        <Row name="我檢查完了" meta={data.lastCheck ? `上次 ${data.lastCheck}` : '還沒檢查過'} last onPress={onChecked} right={<Text style={{ color: C.accent, fontSize: 16 }}>記錄</Text>} />
      </Group>
      <Section>隱私</Section>
      <Group>
        <Row name="資料只存在這支手機" meta="不用帳號、不連網、不收集任何資料" last />
      </Group>
      {__DEV__ ? (
        <>
          <Section>開發版才有</Section>
          <Group>
            <Row name="清除所有資料" meta="回到剛安裝的樣子：防災包、類別、照片、提醒全部刪除" last onPress={onWipe} right={<Text style={{ color: C.red, fontSize: 16 }}>清除</Text>} />
          </Group>
        </>
      ) : null}
      <Text style={[s.sec, { textAlign: 'center', paddingTop: 24 }]}>防災包管家・Yukai Lab</Text>
    </ScrollView>
  );
}
