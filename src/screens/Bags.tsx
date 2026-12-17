import { Pressable, ScrollView, Text, View } from 'react-native';
import { C, R } from '../theme';
import { canAddBag, soonInBag, type Bag, type Data } from '../logic';
import { Group, Row, Tag, Title, s } from '../ui';
import { usePrice } from '../purchase';

/** All bags; one is free, more need the one-time purchase */
export function Bags({ data, onOpen, onAdd, onUnlock }: { data: Data; onOpen: (b: Bag) => void; onAdd: () => void; onUnlock: () => void }) {
  const price = usePrice();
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
      {!can ? (
        <View style={{ margin: 16, padding: 16, borderRadius: R, backgroundColor: C.card }}>
          <Text style={{ fontSize: 18, fontWeight: '700' }}>🔒 管理更多防災包</Text>
          <Text style={[s.small, { marginTop: 6, marginBottom: 12 }]}>車上、公司、爸媽家，一次買斷，不訂閱、沒有廣告</Text>
          <Pressable onPress={onUnlock} style={({ pressed }) => [s.btn, { marginHorizontal: 0 }, pressed && { opacity: 0.8 }]}>
            <Text style={s.btnText}>{price ? `${price} 買斷` : '買斷'}</Text>
          </Pressable>
        </View>
      ) : null}
      <Text style={[s.sec, { textAlign: 'center' }]}>提醒、清單、拍照都免費</Text>
    </ScrollView>
  );
}
