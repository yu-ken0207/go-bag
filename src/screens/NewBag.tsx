import { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { C } from '../theme';
import { Button, Group, NavBar, Row, Section, Switch, s } from '../ui';

import { PLACES, type Place } from '../logic';
import { tr } from '../lang';

const PRESETS = PLACES;

export function NewBag({ hasFamily, onBack, onCreate }: { hasFamily: boolean; onBack: () => void; onCreate: (name: string, emoji: string, useList: boolean, place?: Place) => void }) {
  const [pick, setPick] = useState(0);
  const [custom, setCustom] = useState('');
  const [useList, setUseList] = useState(true);
  const isCustom = pick === PRESETS.length;
  return (
    <View style={{ flex: 1 }}>
      <NavBar title={tr('新增防災包', 'New Kit')} onBack={onBack} />
      <ScrollView>
        <Section>{tr('放在哪裡', 'Where is it kept?')}</Section>
        <Group>
          {PRESETS.map((p, i) => (
            <Row key={p.name} icon={p.emoji} name={p.name} meta={tr(`${p.label}建議清單`, `${p.label} list`)} onPress={() => setPick(i)} right={pick === i ? <Text style={{ color: C.accent, fontSize: 18 }}>✓</Text> : null} />
          ))}
          <Row icon="🎒" name={tr('其他', 'Other')} last onPress={() => setPick(PRESETS.length)} right={isCustom ? <Text style={{ color: C.accent, fontSize: 18 }}>✓</Text> : null} />
        </Group>
        {isCustom ? (
          <Group style={{ marginTop: 12 }}>
            <TextInput value={custom} onChangeText={setCustom} placeholder={tr('名稱，例如：學校的防災包', 'Name, e.g. School kit')} autoFocus style={{ fontSize: 17, padding: 14 }} />
          </Group>
        ) : null}
        {hasFamily && isCustom ? (
          <>
            <Section>{tr('內容', 'Contents')}</Section>
            <Group>
              <Row name={tr('用建議清單', 'Use Suggested List')} meta={tr('照第一次填的家人狀況產生', 'Based on the household you entered')} last right={<Switch label={tr('用建議清單', 'Use Suggested List')} value={useList} onChange={setUseList} />} />
            </Group>
          </>
        ) : null}
        <Button
          style={{ marginTop: 28 }}
          title={tr('新增', 'Add')}
          onPress={() => {
            if (!isCustom) return onCreate(PRESETS[pick].name, PRESETS[pick].emoji, true, PRESETS[pick]);
            onCreate(custom.trim() || tr('防災包', 'Go bag'), '🎒', hasFamily && useList);
          }}
        />
        <Text style={[s.sec, { textAlign: 'center' }]}> </Text>
      </ScrollView>
    </View>
  );
}
