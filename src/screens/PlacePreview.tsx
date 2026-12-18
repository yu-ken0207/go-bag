import { ScrollView, Text, View } from 'react-native';
import { placeList, type Category, type Place } from '../logic';
import { usePrice } from '../purchase';
import { Button, Group, NavBar, Row, Section, s } from '../ui';
import { tr } from '../lang';

/** A place's suggested list before its kit exists; creating it needs the purchase once the free kit is used */
export function PlacePreview({ place, cats, can, onBack, onCreate, onUnlock }: { place: Place; cats: Category[]; can: boolean; onBack: () => void; onCreate: () => void; onUnlock: () => void }) {
  const price = usePrice();
  const list = placeList(place.id);
  const groups = cats.map((c) => ({ c, items: list.filter((e) => e.cat === c.id) })).filter((g) => g.items.length);
  return (
    <View style={{ flex: 1 }}>
      <NavBar title={place.name} onBack={onBack} />
      <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
        <Text style={[s.small, { marginHorizontal: 20, marginTop: 8 }]}>
          {tr(`建議清單 ${list.length} 樣。建立後可以改數量、填期限，也能自己增減。`, `Suggested list: ${list.length} items. You can change quantities, add dates and add or remove items later.`)}
        </Text>
        {groups.map((g) => (
          <View key={g.c.id}>
            <Section>{g.c.name}</Section>
            <Group>
              {g.items.map((e, i) => (
                <Row key={e.name} icon={e.emoji} name={e.name} meta={`× ${e.qty}${e.unit ? ` ${e.unit}` : ''}`} last={i === g.items.length - 1} />
              ))}
            </Group>
          </View>
        ))}
        <Button style={{ marginTop: 24 }} title={can ? tr('建立這個防災包', 'Create This Kit') : tr(`${price ? `${price} ` : ''}買斷後建立`, `Unlock${price ? ` for ${price}` : ''} and Create`)} onPress={can ? onCreate : onUnlock} />
        {!can ? <Text style={[s.sec, { textAlign: 'center' }]}>{tr('一次買斷，不訂閱、沒有廣告', 'One-time purchase. No subscription, no ads.')}</Text> : null}
      </ScrollView>
    </View>
  );
}
