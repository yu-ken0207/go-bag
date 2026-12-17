import { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { C } from '../theme';
import { Button, Group, NavBar, Row, Section, Switch, s } from '../ui';

import { PLACES, type Place } from '../logic';

const PRESETS = PLACES;

export function NewBag({ hasFamily, onBack, onCreate }: { hasFamily: boolean; onBack: () => void; onCreate: (name: string, emoji: string, useList: boolean, place?: Place) => void }) {
  const [pick, setPick] = useState(0);
  const [custom, setCustom] = useState('');
  const [useList, setUseList] = useState(true);
  const isCustom = pick === PRESETS.length;
  return (
    <View style={{ flex: 1 }}>
      <NavBar title="新增防災包" onBack={onBack} />
      <ScrollView>
        <Section>放在哪裡</Section>
        <Group>
          {PRESETS.map((p, i) => (
            <Row key={p.name} icon={p.emoji} name={p.name} meta={`${p.label}建議清單`} onPress={() => setPick(i)} right={pick === i ? <Text style={{ color: C.accent, fontSize: 18 }}>✓</Text> : null} />
          ))}
          <Row icon="🎒" name="其他" last onPress={() => setPick(PRESETS.length)} right={isCustom ? <Text style={{ color: C.accent, fontSize: 18 }}>✓</Text> : null} />
        </Group>
        {isCustom ? (
          <Group style={{ marginTop: 12 }}>
            <TextInput value={custom} onChangeText={setCustom} placeholder="名稱，例如：學校的防災包" autoFocus style={{ fontSize: 17, padding: 14 }} />
          </Group>
        ) : null}
        {hasFamily && isCustom ? (
          <>
            <Section>內容</Section>
            <Group>
              <Row name="用建議清單" meta="照第一次填的家人狀況產生" last right={<Switch label="用建議清單" value={useList} onChange={setUseList} />} />
            </Group>
          </>
        ) : null}
        <Button
          style={{ marginTop: 28 }}
          title="新增"
          onPress={() => {
            if (!isCustom) return onCreate(PRESETS[pick].name, PRESETS[pick].emoji, true, PRESETS[pick]);
            onCreate(custom.trim() || '防災包', '🎒', hasFamily && useList);
          }}
        />
        <Text style={[s.sec, { textAlign: 'center' }]}> </Text>
      </ScrollView>
    </View>
  );
}
