import { ScrollView, Text, View } from 'react-native';
import { C } from '../theme';
import { daysLeft, expiresByName, type Bag, type Item } from '../logic';
import { DaysTag, Group, NavBar, Row, Section, Tag, s } from '../ui';

/** One bag: items that need a date first, then the rest by name order of the checklist */
export function BagDetail({ bag, onBack, onOpen, onAdd, onDelete }: { bag: Bag; onBack: () => void; onOpen: (i: Item) => void; onAdd: () => void; onDelete: () => void }) {
  const right = (i: Item) => {
    if (i.expiry) return <DaysTag days={daysLeft(i.expiry)} ym={i.expiry} />;
    return expiresByName(i.name) ? <Tag kind="amb" text="填期限" /> : <Tag kind="gray" text="不會過期" />;
  };
  return (
    <View style={{ flex: 1 }}>
      <NavBar title={bag.name} onBack={onBack} action="新增" onAction={onAdd} />
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <Section>{bag.items.length} 樣物資</Section>
        <Group>
          {bag.items.map((i, k) => (
            <Row key={i.id} icon={i.emoji} name={i.name} meta={`× ${i.qty} ${i.unit}`} right={right(i)} last={k === bag.items.length - 1} onPress={() => onOpen(i)} />
          ))}
          {bag.items.length === 0 ? <Row name="還沒有物資" meta="按右上角「新增」" last /> : null}
        </Group>
        <Group style={{ marginTop: 28 }}>
          <Row name="刪除這個防災包" last onPress={onDelete} right={null} />
        </Group>
        <Text style={[s.sec, { color: C.sub }]}>刪除後物資和照片都會一起刪除，無法復原</Text>
      </ScrollView>
    </View>
  );
}
