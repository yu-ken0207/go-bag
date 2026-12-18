import { ScrollView, Text, View } from 'react-native';
import { C, R } from '../theme';
import { byExpiry, SOON_DAYS, type Bag, type Data, type Item } from '../logic';
import { DaysTag, Group, Row, Section, Title, s } from '../ui';
import { tr } from '../lang';

/** Home: what expires soon, earliest first */
export function Soon({ data, onOpen }: { data: Data; onOpen: (bag: Bag, item: Item) => void }) {
  const all = byExpiry(data);
  const soon = all.filter((x) => x.days <= SOON_DAYS);
  const later = all.filter((x) => x.days > SOON_DAYS);
  const unset = data.bags.reduce((n, b) => n + b.items.filter((i) => !i.expiry).length, 0);
  const many = data.bags.length > 1;
  const sub = data.lastCheck ? tr(`上次檢查 ${data.lastCheck}`, `Last checked ${data.lastCheck}`) : tr('還沒檢查過', 'Not checked yet');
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
      <Title sub={sub}>{tr('快過期', 'Expiring')}</Title>
      <View style={{ marginHorizontal: 16, marginTop: 4, padding: 18, borderRadius: R, backgroundColor: C.card }}>
        {soon.length ? (
          <>
            <Text style={{ fontSize: 17 }}>
              <Text style={{ fontSize: 40, fontWeight: '800' }}>{soon.length}</Text>{tr(` 樣 ${SOON_DAYS} 天內過期`, ` expiring within ${SOON_DAYS} days`)}
            </Text>
            <Text style={[s.small, { marginTop: 4 }]}>{tr('先拿出來吃掉或用掉，再補新的', 'Use them up, then buy replacements')}</Text>
          </>
        ) : (
          <>
            <Text style={{ fontSize: 20, fontWeight: '700' }}>{tr(`${SOON_DAYS} 天內沒有東西過期`, `Nothing expires in the next ${SOON_DAYS} days`)}</Text>
            <Text style={[s.small, { marginTop: 4 }]}>{all.length ? tr('期限快到時會通知你', 'You’ll be notified before anything expires') : tr('到「防災包」幫物資填上期限', 'Add expiry dates in Kits')}</Text>
          </>
        )}
      </View>
      {soon.length ? (
        <>
          <Section>{tr(`${SOON_DAYS} 天內`, `Within ${SOON_DAYS} days`)}</Section>
          <Group>{soon.map(row)}</Group>
        </>
      ) : null}
      {later.length ? (
        <>
          <Section>{tr('之後', 'Later')}</Section>
          <Group>{later.map(row)}</Group>
        </>
      ) : null}
      {unset ? <Text style={[s.sec, { textAlign: 'center', paddingTop: 20 }]}>{tr(`還有 ${unset} 樣沒填期限`, `${unset} items without a date`)}</Text> : null}
    </ScrollView>
  );
}
