import { ScrollView, Text } from 'react-native';
import { C } from '../theme';
import { canAddBag, missingPlaces, placeList, soonInBag, type Bag, type Data, type Place } from '../logic';
import { Group, Row, Section, Tag, Title, s } from '../ui';

/** All bags; one is free, more need the one-time purchase */
export function Bags({ data, onOpen, onAdd, onPlace }: { data: Data; onOpen: (b: Bag) => void; onAdd: () => void; onPlace: (p: Place) => void }) {
  const places = missingPlaces(data);
  const can = canAddBag(data);
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
      <Title>防災包</Title>
      <Group style={{ marginTop: 4 }}>
        {data.bags.map((b, i) => {
          const n = soonInBag(b);
          return (
            <Row
              key={b.id}
              icon={b.emoji}
              name={b.name}
              meta={`${b.items.length} 樣${n ? `・${n} 樣快過期` : ''}`}
              right={n ? <Tag kind="red" text={String(n)} /> : <Text style={{ color: C.sub, fontSize: 20 }}>›</Text>}
              last={i === data.bags.length - 1 && !can}
              onPress={() => onOpen(b)}
            />
          );
        })}
        {can ? <Row icon="＋" name="新增防災包" last onPress={onAdd} /> : null}
      </Group>
      {places.length ? (
        <>
          <Section>地震時，家人不一定都在家</Section>
          <Group>
            {places.map((p, i) => (
              <Row
                key={p.id}
                icon={p.emoji}
                name={p.short}
                meta={`${p.label}建議 ${placeList(p.id).length} 樣`}
                right={<Text style={{ color: C.sub, fontSize: 17 }}>{can ? '›' : '🔒 ›'}</Text>}
                last={i === places.length - 1}
                onPress={() => onPlace(p)}
              />
            ))}
          </Group>
        </>
      ) : null}
      <Text style={[s.sec, { textAlign: 'center' }]}>提醒、清單、拍照都免費</Text>
    </ScrollView>
  );
}
