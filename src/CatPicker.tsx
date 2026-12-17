import { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { C, R } from './theme';
import type { Cat, Category } from './logic';

/** Bottom sheet to choose an item's category, with a field at the end to add a new one */
export function CatPicker({
  visible,
  cats,
  value,
  onPick,
  onAdd,
  onClose,
}: {
  visible: boolean;
  cats: Category[];
  value: Cat;
  onPick: (c: Cat) => void;
  onAdd: (name: string) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState('');
  const add = () => {
    if (!name.trim()) return;
    onAdd(name.trim());
    setName('');
  };
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable accessibilityLabel="關閉" onPress={onClose} style={{ flex: 1, backgroundColor: '#0006' }} />
      <View style={{ backgroundColor: C.bg, borderTopLeftRadius: 16, borderTopRightRadius: 16, paddingBottom: 34, maxHeight: '75%' }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 }}>
          <Text style={{ fontSize: 17, fontWeight: '700' }}>類別</Text>
          <Pressable onPress={onClose} hitSlop={10}>
            <Text style={{ fontSize: 17, color: C.accent }}>取消</Text>
          </Pressable>
        </View>
        <ScrollView keyboardShouldPersistTaps="handled">
          <View style={{ marginHorizontal: 16, backgroundColor: C.card, borderRadius: R, overflow: 'hidden' }}>
            {cats.map((c, i) => (
              <Pressable
                key={c.id}
                accessibilityRole="button"
                accessibilityState={{ selected: c.id === value }}
                onPress={() => onPick(c.id)}
                style={({ pressed }) => ({
                  flexDirection: 'row',
                  alignItems: 'center',
                  minHeight: 50,
                  paddingHorizontal: 16,
                  borderBottomWidth: i === cats.length - 1 ? 0 : 0.5,
                  borderBottomColor: C.line,
                  backgroundColor: pressed ? C.line : C.card,
                })}
              >
                <Text style={{ flex: 1, fontSize: 17 }} numberOfLines={1}>
                  {c.name}
                </Text>
                {c.id === value ? <Text style={{ color: C.accent, fontSize: 18 }}>✓</Text> : null}
              </Pressable>
            ))}
          </View>
          <View style={{ margin: 16, backgroundColor: C.card, borderRadius: R, flexDirection: 'row', alignItems: 'center', paddingRight: 14 }}>
            <TextInput value={name} onChangeText={setName} onSubmitEditing={add} placeholder="新增類別" returnKeyType="done" style={{ flex: 1, fontSize: 17, padding: 14 }} />
            <Pressable onPress={add} disabled={!name.trim()} hitSlop={8}>
              <Text style={{ fontSize: 17, fontWeight: '700', color: name.trim() ? C.accent : C.sub }}>新增</Text>
            </Pressable>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}
