import { ScrollView, Text, View } from 'react-native';
import { C, R } from '../theme';
import { byExpiry, SOON_DAYS, type Bag, type Data, type Item } from '../logic';
import { DaysTag, Group, Row, Section, Title, s } from '../ui';

/** Home: what expires soon, earliest first */
export function Soon({ data, onOpen }: { data: Data; onOpen: (bag: Bag, item: Item) => void }) {
  const all = byExpiry(data);
  const soon = all.filter((x) => x.days <= SOON_DAYS);
  const later = all.filter((x) => x.days > SOON_DAYS);
  const unset = data.bags.reduce((n, b) => n + b.items.filter((i) => !i.expiry).length, 0);
  const many = data.bags.length > 1;
  const sub = data.lastCheck ? `上次檢查 ${data.lastCheck}` : '還沒檢查過';
  const row = (x: (typeof all)[number], i: number, arr: typeof all) => (
    <Row
      key={x.item.id}
      icon={x.item.emoji}
      name={x.item.name}
      meta={`× ${x.item.qty}${many ? `・${x.bag.name}` : ''}`}
      right={<DaysTag days={x.days} ym={x.item.expiry!} />}
      last={i === arr.length - 1}
      onPress={() => onOpen(x.bag, x.item)}
    />
  );
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
      <Title sub={sub}>快過期</Title>
      <View style={{ marginHorizontal: 16, marginTop: 4, padding: 18, borderRadius: R, backgroundColor: C.card }}>
        {soon.length ? (
          <>
            <Text style={{ fontSize: 17 }}>
              <Text style={{ fontSize: 40, fontWeight: '800' }}>{soon.length}</Text> 樣 {SOON_DAYS} 天內過期
            </Text>
            <Text style={[s.small, { marginTop: 4 }]}>先拿出來吃掉或用掉，再補新的</Text>
          </>
        ) : (
          <>
            <Text style={{ fontSize: 20, fontWeight: '700' }}>{SOON_DAYS} 天內沒有東西過期</Text>
            <Text style={[s.small, { marginTop: 4 }]}>{all.length ? '期限快到時會通知你' : '到「防災包」幫物資填上期限'}</Text>
          </>
        )}
      </View>
      {soon.length ? (
        <>
          <Section>{SOON_DAYS} 天內</Section>
          <Group>{soon.map(row)}</Group>
        </>
      ) : null}
      {later.length ? (
        <>
          <Section>之後</Section>
          <Group>{later.map(row)}</Group>
        </>
      ) : null}
      {unset ? <Text style={[s.sec, { textAlign: 'center', paddingTop: 20 }]}>還有 {unset} 樣沒填期限</Text> : null}
    </ScrollView>
  );
}
