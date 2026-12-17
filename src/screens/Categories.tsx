import { ScrollView, Text, View } from 'react-native';
import { C } from '../theme';
import { countInCat, OTHER, type Data, type FlatRow } from '../logic';
import { DragList, ROW_H } from '../DragList';
import { Group, NavBar, Row, Section, s } from '../ui';

/** Settings > categories: add, rename (tap), delete (swipe left), reorder (long-press drag). "Other" stays last */
export function Categories({
  data,
  onBack,
  onEdit,
  onAdd,
  onDelete,
  onMove,
}: {
  data: Data;
  onBack: () => void;
  onEdit: (id: string) => void;
  onAdd: () => void;
  onDelete: (id: string) => void;
  onMove: (from: number, to: number) => void;
}) {
  const own = data.cats.filter((c) => c.id !== OTHER);
  const other = data.cats.find((c) => c.id === OTHER)!;
  const rows: FlatRow[] = own.map((c) => ({ key: c.id, head: false, cat: c.id, height: ROW_H }));
  const name = new Map(data.cats.map((c) => [c.id, c.name]));
  return (
    <View style={{ flex: 1 }}>
      <NavBar title="類別" onBack={onBack} action="新增" onAction={onAdd} />
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <Section>所有防災包共用</Section>
        {rows.length ? (
          <DragList
            rows={rows}
            onPress={onEdit}
            onDelete={onDelete}
            onDrop={onMove}
            renderHead={() => null}
            renderItem={(k) => (
              <>
                <Text style={[s.name, { flex: 1 }]} numberOfLines={1}>
                  {name.get(k)}
                </Text>
                <Text style={{ color: C.sub, fontSize: 15 }}>{countInCat(data, k)} 樣</Text>
              </>
            )}
          />
        ) : null}
        <Group style={{ marginTop: 20 }}>
          <Row name={other.name} meta="固定在最後；刪除類別時，裡面的物資會移到這裡" right={<Text style={{ color: C.sub, fontSize: 15 }}>{countInCat(data, OTHER)} 樣</Text>} last onPress={() => onEdit(OTHER)} />
        </Group>
      </ScrollView>
    </View>
  );
}
