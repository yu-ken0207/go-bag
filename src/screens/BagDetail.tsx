import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { DragList, HEAD_H, ROW_H } from '../DragList';
import { C } from '../theme';
import { dropTarget, daysLeft, expiresByName, needsAttention, sections, type Bag, type Cat, type Category, type FlatRow, type Item } from '../logic';
import { DaysTag, Group, NavBar, Row, Section, Tag, s } from '../ui';
import { tr } from '../lang';

/** One bag: items that need a date first, then the rest by name order of the checklist */
export function BagDetail({
  bag,
  cats,
  onBack,
  onOpen,
  onAdd,
  onDelete,
  onDeleteItem,
  onMove,
}: {
  bag: Bag;
  cats: Category[];
  onBack: () => void;
  onOpen: (i: Item) => void;
  onAdd: (cat?: Cat) => void;
  onDelete: () => void;
  onDeleteItem: (i: Item) => void;
  onMove: (itemId: string, cat: Cat, beforeId: string | null) => void;
}) {
  const groups = sections(bag, cats);
  // Groups that need attention start open, the rest closed; opening or closing lasts while the page is shown
  const [open, setOpen] = useState<Partial<Record<Cat, boolean>>>({});
  const isOpen = (cat: Cat, items: Item[]) => open[cat] ?? needsAttention(items);
  const byId = new Map(bag.items.map((i) => [i.id, i]));
  // Headings and the items of open groups, as one list so an item can be dragged into another group
  const rows: FlatRow[] = groups.flatMap((g) => [
    { key: `head-${g.cat}`, head: true, cat: g.cat, height: HEAD_H },
    ...(isOpen(g.cat, g.items) ? g.items.map((i) => ({ key: i.id, head: false, cat: g.cat, height: ROW_H })) : []),
  ]);
  const right = (i: Item) => {
    if (i.expiry) return <DaysTag days={daysLeft(i.expiry)} ym={i.expiry} />;
    return expiresByName(i.name) ? <Tag kind="amb" text={tr('填期限', 'Add date')} /> : <Tag kind="gray" text={tr('不會過期', 'No expiry')} />;
  };
  return (
    <View style={{ flex: 1 }}>
      <NavBar title={bag.name} onBack={onBack} action={tr('新增', 'Add')} onAction={() => onAdd()} />
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <Section>{tr(`${bag.items.length} 樣物資`, `${bag.items.length} items`)}</Section>
        {groups.length === 0 ? (
          <Group>
            <Row name={tr('還沒有物資', 'No items yet')} meta={tr('按右上角「新增」', 'Tap Add at the top right')} last />
          </Group>
        ) : null}
        {rows.length ? (
          <DragList
            rows={rows}
            onPress={(k) => onOpen(byId.get(k)!)}
            onDelete={(k) => onDeleteItem(byId.get(k)!)}
            onDrop={(from, t) => {
              const { cat, beforeKey } = dropTarget(rows, from, t);
              // Dropped on a closed group: open it so the item can be seen where it went
              if (!isOpen(cat, groups.find((g) => g.cat === cat)?.items ?? [])) setOpen({ ...open, [cat]: true });
              onMove(rows[from].key, cat, beforeKey);
            }}
            renderHead={(r) => {
              const g = groups.find((x) => x.cat === r.cat)!;
              const shown = isOpen(g.cat, g.items);
              return (
                <View style={{ flex: 1, flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 22, paddingBottom: 8 }}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ expanded: shown }}
                    accessibilityLabel={g.name}
                    onPress={() => setOpen({ ...open, [g.cat]: !shown })}
                    hitSlop={8}
                    style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 36 }}
                  >
                    <Text style={{ fontSize: 24, lineHeight: 26, color: C.accent, width: 20, textAlign: 'center', transform: [{ rotate: shown ? '90deg' : '0deg' }] }}>›</Text>
                    <Text style={{ fontSize: 17, fontWeight: '700' }}>{g.name}</Text>
                  </Pressable>
                  {shown ? (
                    <Pressable accessibilityLabel={tr(`在${g.name}新增`, `Add to ${g.name}`)} onPress={() => onAdd(g.cat)} hitSlop={10}>
                      <Text style={{ fontSize: 22, color: C.accent }}>＋</Text>
                    </Pressable>
                  ) : null}
                </View>
              );
            }}
            renderItem={(k) => {
              const i = byId.get(k)!;
              return (
                <>
                  <View style={s.ic}>
                    <Text style={{ fontSize: 20 }}>{i.emoji}</Text>
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={s.name} numberOfLines={1}>
                      {i.name}
                    </Text>
                    <Text style={s.meta} numberOfLines={1}>{`× ${i.qty}${i.unit ? ` ${i.unit}` : ''}`}</Text>
                  </View>
                  {right(i)}
                </>
              );
            }}
          />
        ) : null}
        <Group style={{ marginTop: 28 }}>
          <Row name={tr('刪除這個防災包', 'Delete This Kit')} last onPress={onDelete} right={null} />
        </Group>
        <Text style={[s.sec, { color: C.sub }]}>{tr('刪除後物資和照片都會一起刪除，無法復原', 'Its items and photos are deleted too. This can’t be undone.')}</Text>
      </ScrollView>
    </View>
  );
}
