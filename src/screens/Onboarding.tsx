import { useRef, useState } from 'react';
import { Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { C } from '../theme';
import { checklistFor, type Family } from '../logic';
import { tr } from '../lang';
import { Button, Group, Row, Section, Stepper, Switch, s } from '../ui';

/** First launch: three intro pages, then who lives here, then the first bag from the built-in checklist */
export function Onboarding({ onDone }: { onDone: (f: Family) => void }) {
  const [intro, setIntro] = useState(true);
  return intro ? <Intro onDone={() => setIntro(false)} /> : <Household onDone={onDone} />;
}

const PAGES = [
  {
    emoji: '🎒',
    bg: C.ambBg,
    title: tr('防災包清單，幫你列好', 'Your go bag list, ready made'),
    body: tr('照消防署的建議，依家裡人數算好數量，之後都可以改', 'Based on official guidance, with quantities for your household. Change anything later.'),
  },
  {
    emoji: '⏰',
    bg: C.redBg,
    title: tr('快過期前提醒你', 'Reminders before things expire'),
    body: tr('水、乾糧、電池過期前 30 天和 7 天通知，每年 3 月、9 月提醒你檢查', 'Water, food and batteries: a reminder 30 and 7 days before they expire, and a check-up every March and September.'),
  },
  {
    emoji: '🔒',
    bg: C.okBg,
    title: tr('資料只在這支手機', 'Stays on your iPhone'),
    body: tr('不用帳號、不收集資料，沒網路也能用', 'No account, no data collected, works offline.'),
  },
];

function Intro({ onDone }: { onDone: () => void }) {
  const { width } = useWindowDimensions();
  const [page, setPage] = useState(0);
  const ref = useRef<React.ElementRef<typeof ScrollView>>(null);
  const last = page === PAGES.length - 1;
  const go = (i: number) => {
    ref.current?.scrollTo({ x: i * width, animated: true });
    setPage(i);
  };
  return (
    <View style={{ flex: 1 }}>
      <View style={{ height: 48, alignItems: 'flex-end', justifyContent: 'center', paddingHorizontal: 20 }}>
        {!last ? (
          <Pressable onPress={onDone} hitSlop={10}>
            <Text style={{ fontSize: 17, color: C.accent }}>{tr('略過', 'Skip')}</Text>
          </Pressable>
        ) : null}
      </View>
      <ScrollView
        ref={ref}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width))}
        style={{ flex: 1 }}
      >
        {PAGES.map((p) => (
          <View key={p.emoji} style={{ width, flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 36, paddingBottom: 40 }}>
            <View style={{ width: 168, height: 168, borderRadius: 84, backgroundColor: p.bg, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 80 }}>{p.emoji}</Text>
            </View>
            <Text style={{ fontSize: 26, fontWeight: '800', textAlign: 'center', marginTop: 36, color: C.ink }}>{p.title}</Text>
            <Text style={{ fontSize: 17, lineHeight: 24, textAlign: 'center', marginTop: 12, color: C.sub }}>{p.body}</Text>
          </View>
        ))}
      </ScrollView>
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 24 }}>
        {PAGES.map((p, i) => (
          <View key={p.emoji} style={{ width: i === page ? 20 : 8, height: 8, borderRadius: 4, backgroundColor: i === page ? C.accent : C.line }} />
        ))}
      </View>
      <Button style={{ marginBottom: 24 }} title={last ? tr('開始', 'Get Started') : tr('下一步', 'Next')} onPress={() => (last ? onDone() : go(page + 1))} />
    </View>
  );
}

function Household({ onDone }: { onDone: (f: Family) => void }) {
  const [f, setF] = useState<Family>({ adults: 2, kids: 0, baby: false, elder: false, pet: false, chronic: false });
  const set = (p: Partial<Family>) => setF({ ...f, ...p });
  const extras: { key: 'baby' | 'elder' | 'pet' | 'chronic'; name: string; meta: string }[] = [
    { key: 'baby', name: tr('嬰兒', 'Baby'), meta: tr('奶粉、尿布', 'Formula, diapers') },
    { key: 'elder', name: tr('長輩', 'Older adults'), meta: tr('老花眼鏡、成人紙尿褲', 'Reading glasses, adult diapers') },
    { key: 'pet', name: tr('寵物', 'Pets'), meta: tr('飼料、牽繩、外出籠', 'Food, leash, carrier') },
    { key: 'chronic', name: tr('慢性病', 'Regular medicine'), meta: tr('常備藥、藥單影本', 'Medicine, prescription copies') },
  ];
  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
        <View style={{ paddingHorizontal: 22, paddingTop: 20 }}>
          <Text style={{ fontSize: 26, fontWeight: '800' }}>{tr('家裡有誰？', 'Who lives with you?')}</Text>
          <Text style={[s.small, { marginTop: 6 }]}>
            {tr('照消防署建議的防災包清單產生，數量依人數計算，之後都可以改', 'Your list follows official go bag guidance, with quantities for everyone. You can change it later.')}
          </Text>
        </View>
        <Group style={{ marginTop: 16 }}>
          <Row name={tr('大人', 'Adults')} right={<Stepper value={f.adults} min={1} onChange={(n) => set({ adults: n })} />} />
          <Row name={tr('小孩', 'Children')} last right={<Stepper value={f.kids} onChange={(n) => set({ kids: n })} />} />
        </Group>
        <Section>{tr('需要特別準備', 'Special needs')}</Section>
        <Group>
          {extras.map((e, i) => (
            <Row key={e.key} name={e.name} meta={e.meta} last={i === extras.length - 1} right={<Switch label={e.name} value={f[e.key]} onChange={(v) => set({ [e.key]: v })} />} />
          ))}
        </Group>
      </ScrollView>
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 24, backgroundColor: C.bg }}>
        <Button title={tr(`產生清單（${checklistFor(f).length} 樣）`, `Make My List (${checklistFor(f).length} items)`)} onPress={() => onDone(f)} />
      </View>
    </View>
  );
}
