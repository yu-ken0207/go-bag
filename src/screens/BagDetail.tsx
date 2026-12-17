import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { DragList } from '../DragList';
import { C } from '../theme';
import { daysLeft, expiresByName, needsAttention, sectionSummary, sections, type Bag, type Cat, type Item } from '../logic';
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
  onAdd: (cat?: Cat) => void;
  onDelete: () => void;
  onDeleteItem: (i: Item) => void;
  onMove: (cat: Cat, from: number, to: number) => void;
}) {
  const groups = sections(bag);
  // Groups that need attention start open, the rest closed; opening or closing lasts while the page is shown
  const [open, setOpen] = useState<Partial<Record<Cat, boolean>>>({});
  const isOpen = (cat: Cat, items: Item[]) => open[cat] ?? needsAttention(items);
  const right = (i: Item) => {
    if (i.expiry) return <DaysTag days={daysLeft(i.expiry)} ym={i.expiry} />;
    return expiresByName(i.name) ? <Tag kind="amb" text="填期限" /> : <Tag kind="gray" text="不會過期" />;
  };
  return (
    <View style={{ flex: 1 }}>
      <NavBar title={bag.name} onBack={onBack} action="新增" onAction={() => onAdd()} />
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <Section>{bag.items.length} 樣物資</Section>
        {groups.length === 0 ? (
          <Group>
            <Row name="還沒有物資" meta="按右上角「新增」" last />
          </Group>
        ) : null}
        {groups.map((g) => {
          const shown = isOpen(g.cat, g.items);
          return (
            <View key={g.cat} style={{ marginBottom: 6 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 22, paddingTop: 14, paddingBottom: 6 }}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ expanded: shown }}
                  accessibilityLabel={`${g.name}，${sectionSummary(g.items)}`}
                  onPress={() => setOpen({ ...open, [g.cat]: !shown })}
                  hitSlop={8}
                  style={{ flex: 1, flexDirection: 'row', alignItems: 'baseline', gap: 8 }}
                >
                  <Text style={{ fontSize: 13, color: C.sub, width: 12 }}>{shown ? '▾' : '▸'}</Text>
                  <Text style={{ fontSize: 17, fontWeight: '700' }}>{g.name}</Text>
                  <Text style={{ fontSize: 13, color: C.sub, flexShrink: 1 }} numberOfLines={1}>
                    {sectionSummary(g.items)}
                  </Text>
                </Pressable>
                {shown ? (
                  <Pressable accessibilityLabel={`在${g.name}新增`} onPress={() => onAdd(g.cat)} hitSlop={10}>
                    <Text style={{ fontSize: 22, color: C.accent }}>＋</Text>
                  </Pressable>
                ) : null}
              </View>
              {shown ? (
                <DragList
                  items={g.items}
                  keyOf={(i) => i.id}
                  onPress={onOpen}
                  onDelete={onDeleteItem}
                  onMove={(from, to) => onMove(g.cat, from, to)}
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
              ) : null}
            </View>
          );
        })}
        {bag.items.length > 1 ? <Text style={[s.sec, { textAlign: 'center' }]}>左滑刪除・長按拖曳調整順序</Text> : null}
        <Group style={{ marginTop: 28 }}>
          <Row name="刪除這個防災包" last onPress={onDelete} right={null} />
        </Group>
        <Text style={[s.sec, { color: C.sub }]}>刪除後物資和照片都會一起刪除，無法復原</Text>
      </ScrollView>
    </View>
  );
}
