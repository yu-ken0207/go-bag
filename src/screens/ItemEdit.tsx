import { useState } from 'react';
import { Image, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { C, R } from '../theme';
import { checklistFor, daysInMonth, ICONS, toYmd, type Cat, type Category, type Item } from '../logic';
import { CatPicker } from '../CatPicker';
import { Group, NavBar, Row, Section, Stepper, Switch, s } from '../ui';
import { takePhoto } from '../photo';

const now = new Date();
const YEARS = Array.from({ length: 11 }, (_, i) => now.getFullYear() - 1 + i);
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);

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
        name: name.trim() || '未命名物資',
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
      <NavBar title={isNew ? '新增物資' : name || '物資'} onBack={onCancel} action="完成" onAction={save} />
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <Section>名稱</Section>
        <Group>
          <TextInput value={name} onChangeText={setName} placeholder="例如：瓶裝水" style={{ fontSize: 17, padding: 14 }} />
        </Group>
        <Group style={{ marginTop: 16 }}>
          <Row
            name="類別"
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
        <Section>圖示</Section>
        <Group style={{ flexDirection: 'row', flexWrap: 'wrap', padding: 8 }}>
          {ICONS.map((e) => (
            <Pressable
              key={e}
              accessibilityRole="button"
              accessibilityLabel={`圖示 ${e}`}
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
        <Section>數量</Section>
        <Group>
          <Row name={`${qty} ${item.unit}`} meta={hint} last right={<Stepper value={qty} min={1} onChange={setQty} />} />
        </Group>
        <Section>有效期限</Section>
        <Group>
          <Row name="有期限" last={!hasDate} right={<Switch label="有期限" value={hasDate} onChange={setHasDate} />} />
          {hasDate ? (
            <View style={{ flexDirection: 'row', paddingVertical: Platform.OS === 'web' ? 10 : 0 }}>
              <Picker style={[picker, { flex: 1.5 }]} selectedValue={year} onValueChange={(v) => setYear(Number(v))}>
                {YEARS.map((y) => (
                  <Picker.Item key={y} label={`${y} 年`} value={y} />
                ))}
              </Picker>
              <Picker style={picker} selectedValue={month} onValueChange={(v) => setMonth(Number(v))}>
                {MONTHS.map((m) => (
                  <Picker.Item key={m} label={`${m} 月`} value={m} />
                ))}
              </Picker>
              <Picker style={picker} selectedValue={Math.min(day, days.length)} onValueChange={(v) => setDay(Number(v))}>
                {days.map((d) => (
                  <Picker.Item key={d} label={`${d} 日`} value={d} />
                ))}
              </Picker>
            </View>
          ) : null}
        </Group>
        <Section>照片（只存在這支手機）</Section>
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
            <Text style={{ color: C.sub, fontSize: 16 }}>📷 拍下包裝上的日期</Text>
          )}
        </Pressable>
        {newPhoto ?? photo ? (
          <Pressable onPress={() => { setPhoto(null); setNewPhoto(null); }} hitSlop={8}>
            <Text style={[s.sec, { color: C.accent }]}>移除照片</Text>
          </Pressable>
        ) : null}
        {!isNew ? (
          <Group style={{ marginTop: 28 }}>
            <Pressable onPress={onDelete} style={{ padding: 14 }}>
              <Text style={{ color: C.red, fontSize: 17, textAlign: 'center' }}>刪除這樣物資</Text>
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
  return e ? `建議 ${e.qty} ${e.unit}（${family.adults + family.kids} 人）` : undefined;
}
