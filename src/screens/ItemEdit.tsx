import { useState } from 'react';
import { Image, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { C, R } from '../theme';
import { checklistFor, daysInMonth, ICONS, toYmd, type Cat, type Category, type Item } from '../logic';
import { CatPicker } from '../CatPicker';
import { Group, NavBar, Row, Section, Stepper, Switch, s } from '../ui';
import { takePhoto } from '../photo';
import { tr } from '../lang';

const now = new Date();
const YEARS = Array.from({ length: 11 }, (_, i) => now.getFullYear() - 1 + i);
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);
const MONTH_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Add or edit one item: icon, name, quantity, expiry date on wheels, a photo of the package */
export function ItemEdit({
  item,
  isNew,
  hint,
  cats,
  onAddCat,
  onCancel,
  onSave,
  onDelete,
}: {
  item: Item;
  isNew: boolean;
  hint?: string;
  cats: Category[];
  /** Adds a category and returns its id */
  onAddCat: (name: string) => Cat;
  onCancel: () => void;
  onSave: (i: Item, newPhoto: string | null) => void;
  onDelete: () => void;
}) {
  const [name, setName] = useState(item.name);
  const [emoji, setEmoji] = useState(item.emoji);
  const [cat, setCat] = useState(item.cat);
  const [picking, setPicking] = useState(false);
  const [qty, setQty] = useState(item.qty);
  const [hasDate, setHasDate] = useState(item.expiry !== null);
  const init = item.expiry ? item.expiry.split('-').map(Number) : [now.getFullYear() + 1, now.getMonth() + 1, now.getDate()];
  const [year, setYear] = useState(init[0]);
  const [month, setMonth] = useState(init[1]);
  const [day, setDay] = useState(init[2]);
  const days = Array.from({ length: daysInMonth(year, month) }, (_, i) => i + 1);
  const [photo, setPhoto] = useState(item.photo);
  const [newPhoto, setNewPhoto] = useState<string | null>(null);

  const save = () =>
    onSave(
      {
        ...item,
        name: name.trim() || tr('未命名物資', 'Untitled item'),
        emoji,
        cat,
        qty,
        expiry: hasDate ? toYmd(year, month, day) : null,
        photo: newPhoto ?? photo,
      },
      newPhoto,
    );

  // year gets more room: "2027 年" was cut to "202…" on iPhone with three equal columns
  const picker = { flex: 1, ...(Platform.OS === 'web' ? { height: 44, fontSize: 18, marginHorizontal: 8 } : {}) };
  return (
    <View style={{ flex: 1 }}>
      <NavBar title={isNew ? tr('新增物資', 'New Item') : name || tr('物資', 'Item')} onBack={onCancel} action={tr('完成', 'Done')} onAction={save} />
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <Section>{tr('名稱', 'Name')}</Section>
        <Group>
          <TextInput value={name} onChangeText={setName} placeholder={tr('例如：瓶裝水', 'e.g. Bottled water')} style={{ fontSize: 17, padding: 14 }} />
        </Group>
        <Group style={{ marginTop: 16 }}>
          <Row
            name={tr('類別', 'Category')}
            last
            onPress={() => setPicking(true)}
            right={
              <Text style={{ fontSize: 17, color: C.sub }} numberOfLines={1}>
                {cats.find((c) => c.id === cat)?.name ?? ''} ›
              </Text>
            }
          />
        </Group>
        <CatPicker
          visible={picking}
          cats={cats}
          value={cat}
          onClose={() => setPicking(false)}
          onPick={(c) => {
            setCat(c);
            setPicking(false);
          }}
          onAdd={(n) => {
            setCat(onAddCat(n));
            setPicking(false);
          }}
        />
        <Section>{tr('圖示', 'Icon')}</Section>
        <Group style={{ flexDirection: 'row', flexWrap: 'wrap', padding: 8 }}>
          {ICONS.map((e) => (
            <Pressable
              key={e}
              accessibilityRole="button"
              accessibilityLabel={`${tr('圖示', 'Icon')} ${e}`}
              accessibilityState={{ selected: e === emoji }}
              onPress={() => setEmoji(e)}
              style={{
                width: '12.5%',
                aspectRatio: 1,
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 10,
                backgroundColor: e === emoji ? C.ambBg : 'transparent',
                borderWidth: 2,
                borderColor: e === emoji ? C.accent : 'transparent',
              }}
            >
              <Text style={{ fontSize: 24 }}>{e}</Text>
            </Pressable>
          ))}
        </Group>
        <Section>{tr('數量', 'Quantity')}</Section>
        <Group>
          <Row name={item.unit ? `${qty} ${item.unit}` : 'Amount'} meta={hint} last right={<Stepper value={qty} min={1} onChange={setQty} />} />
        </Group>
        <Section>{tr('有效期限', 'Expiry Date')}</Section>
        <Group>
          <Row name={tr('有期限', 'Expires')} last={!hasDate} right={<Switch label={tr('有期限', 'Expires')} value={hasDate} onChange={setHasDate} />} />
          {hasDate ? (
            <View style={{ flexDirection: 'row', paddingVertical: Platform.OS === 'web' ? 10 : 0 }}>
              <Picker style={[picker, { flex: 1.5 }]} selectedValue={year} onValueChange={(v) => setYear(Number(v))}>
                {YEARS.map((y) => (
                  <Picker.Item key={y} label={tr(`${y} 年`, String(y))} value={y} />
                ))}
              </Picker>
              <Picker style={picker} selectedValue={month} onValueChange={(v) => setMonth(Number(v))}>
                {MONTHS.map((m) => (
                  <Picker.Item key={m} label={tr(`${m} 月`, MONTH_EN[m - 1])} value={m} />
                ))}
              </Picker>
              <Picker style={picker} selectedValue={Math.min(day, days.length)} onValueChange={(v) => setDay(Number(v))}>
                {days.map((d) => (
                  <Picker.Item key={d} label={tr(`${d} 日`, String(d))} value={d} />
                ))}
              </Picker>
            </View>
          ) : null}
        </Group>
        <Section>{tr('照片（只存在這支手機）', 'Photo (stays on this iPhone)')}</Section>
        <Pressable
          onPress={async () => {
            const uri = await takePhoto();
            if (uri) setNewPhoto(uri);
          }}
          style={{ marginHorizontal: 16, height: 150, borderRadius: R, borderWidth: 2, borderStyle: 'dashed', borderColor: C.sub, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}
        >
          {newPhoto ?? photo ? (
            <Image source={{ uri: (newPhoto ?? photo)! }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
          ) : (
            <Text style={{ color: C.sub, fontSize: 16 }}>{tr('📷 拍下包裝上的日期', '📷 Photograph the date on the package')}</Text>
          )}
        </Pressable>
        {newPhoto ?? photo ? (
          <Pressable onPress={() => { setPhoto(null); setNewPhoto(null); }} hitSlop={8}>
            <Text style={[s.sec, { color: C.accent }]}>{tr('移除照片', 'Remove Photo')}</Text>
          </Pressable>
        ) : null}
        {!isNew ? (
          <Group style={{ marginTop: 28 }}>
            <Pressable onPress={onDelete} style={{ padding: 14 }}>
              <Text style={{ color: C.red, fontSize: 17, textAlign: 'center' }}>{tr('刪除這樣物資', 'Delete Item')}</Text>
            </Pressable>
          </Group>
        ) : null}
      </ScrollView>
    </View>
  );
}

/** Hint under the quantity: what the checklist suggests for this family */
export function qtyHint(name: string, family: Parameters<typeof checklistFor>[0] | null): string | undefined {
  if (!family) return undefined;
  const e = checklistFor(family).find((x) => x.name === name);
  const people = family.adults + family.kids;
  return e ? tr(`建議 ${e.qty} ${e.unit}（${people} 人）`, `Suggested: ${e.qty} for ${people} ${people === 1 ? 'person' : 'people'}`) : undefined;
}
