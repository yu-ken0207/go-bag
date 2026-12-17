import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { C } from '../theme';
import { checklistFor, type Family } from '../logic';
import { Button, Group, Row, Section, Stepper, Switch, s } from '../ui';

/** First launch: who lives here, then make the first bag from the built-in checklist */
export function Onboarding({ onDone }: { onDone: (f: Family) => void }) {
  const [f, setF] = useState<Family>({ adults: 2, kids: 0, baby: false, elder: false, pet: false, chronic: false });
  const set = (p: Partial<Family>) => setF({ ...f, ...p });
  const extras: { key: 'baby' | 'elder' | 'pet' | 'chronic'; name: string; meta: string }[] = [
    { key: 'baby', name: '嬰兒', meta: '奶粉、尿布' },
    { key: 'elder', name: '長輩', meta: '老花眼鏡、成人紙尿褲' },
    { key: 'pet', name: '寵物', meta: '飼料、牽繩、外出籠' },
    { key: 'chronic', name: '慢性病', meta: '常備藥、藥單影本' },
  ];
  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
        <View style={{ paddingHorizontal: 22, paddingTop: 20 }}>
          <Text style={{ fontSize: 26, fontWeight: '800' }}>家裡有誰？</Text>
          <Text style={[s.small, { marginTop: 6 }]}>照消防署建議的防災包清單產生，數量依人數計算，之後都可以改</Text>
        </View>
        <Group style={{ marginTop: 16 }}>
          <Row name="大人" right={<Stepper value={f.adults} min={1} onChange={(n) => set({ adults: n })} />} />
          <Row name="小孩" last right={<Stepper value={f.kids} onChange={(n) => set({ kids: n })} />} />
        </Group>
        <Section>需要特別準備</Section>
        <Group>
          {extras.map((e, i) => (
            <Row key={e.key} name={e.name} meta={e.meta} last={i === extras.length - 1} right={<Switch label={e.name} value={f[e.key]} onChange={(v) => set({ [e.key]: v })} />} />
          ))}
        </Group>
      </ScrollView>
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 24, backgroundColor: C.bg }}>
        <Button title={`產生清單（${checklistFor(f).length} 樣）`} onPress={() => onDone(f)} />
      </View>
    </View>
  );
}
