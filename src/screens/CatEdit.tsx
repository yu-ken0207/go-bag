import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { Group, NavBar, Section } from '../ui';

/** Name a new category or rename one; an empty name is not saved */
export function CatEdit({ name, isNew, onBack, onSave }: { name: string; isNew: boolean; onBack: () => void; onSave: (name: string) => void }) {
  const [v, setV] = useState(name);
  const save = () => (v.trim() ? onSave(v.trim()) : onBack());
  return (
    <View style={{ flex: 1 }}>
      <NavBar title={isNew ? '新增類別' : '類別名稱'} onBack={onBack} action="完成" onAction={save} />
      <Section>名稱</Section>
      <Group>
        <TextInput value={v} onChangeText={setV} onSubmitEditing={save} autoFocus placeholder="例如：車用" returnKeyType="done" style={{ fontSize: 17, padding: 14 }} />
      </Group>
    </View>
  );
}
