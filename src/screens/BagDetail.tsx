import { Text, View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { DragList } from '../DragList';
import { C } from '../theme';
import { daysLeft, expiresByName, type Bag, type Item } from '../logic';
import { DaysTag, Group, NavBar, Row, Section, Tag, s } from '../ui';

/** One bag: items that need a date first, then the rest by name order of the checklist */
export function BagDetail({
  bag,
  onBack,
  onOpen,
  onAdd,
  onDelete,
  onDeleteItem,
  onMove,
}: {
  bag: Bag;
  onBack: () => void;
  onOpen: (i: Item) => void;
  onAdd: () => void;
  onDelete: () => void;
  onDeleteItem: (i: Item) => void;
  onMove: (from: number, to: number) => void;
}) {
  const right = (i: Item) => {
    if (i.expiry) return <DaysTag days={daysLeft(i.expiry)} ym={i.expiry} />;
    return expiresByName(i.name) ? <Tag kind="amb" text="填期限" /> : <Tag kind="gray" text="不會過期" />;
  };
  return (
    <View style={{ flex: 1 }}>
      <NavBar title={bag.name} onBack={onBack} action="新增" onAction={onAdd} />
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <Section>{bag.items.length} 樣物資</Section>
        {bag.items.length ? (
          <DragList
            items={bag.items}
            keyOf={(i) => i.id}
            onPress={onOpen}
            onDelete={onDeleteItem}
            onMove={onMove}
            render={(i) => (
              <>
                <View style={s.ic}>
                  <Text style={{ fontSize: 20 }}>{i.emoji}</Text>
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={s.name} numberOfLines={1}>
                    {i.name}
                  </Text>
                  <Text style={s.meta} numberOfLines={1}>{`× ${i.qty} ${i.unit}`}</Text>
                </View>
                {right(i)}
              </>
            )}
          />
        ) : (
          <Group>
            <Row name="還沒有物資" meta="按右上角「新增」" last />
          </Group>
        )}
        {bag.items.length > 1 ? <Text style={[s.sec, { textAlign: 'center' }]}>左滑刪除・長按拖曳調整順序</Text> : null}
        <Group style={{ marginTop: 28 }}>
          <Row name="刪除這個防災包" last onPress={onDelete} right={null} />
        </Group>
        <Text style={[s.sec, { color: C.sub }]}>刪除後物資和照片都會一起刪除，無法復原</Text>
      </ScrollView>
    </View>
  );
}
