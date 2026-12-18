import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { Group, NavBar, Section } from '../ui';
import { tr } from '../lang';

/** Name a new category or rename one; an empty name is not saved */
export function CatEdit({ name, isNew, onBack, onSave }: { name: string; isNew: boolean; onBack: () => void; onSave: (name: string) => void }) {
  const [v, setV] = useState(name);
  const save = () => (v.trim() ? onSave(v.trim()) : onBack());
  return (
    <View style={{ flex: 1 }}>
      <NavBar title={isNew ? tr('新增類別', 'New Category') : tr('類別名稱', 'Category Name')} onBack={onBack} action={tr('完成', 'Done')} onAction={save} />
      <Section>{tr('名稱', 'Name')}</Section>
      <Group>
        <TextInput value={v} onChangeText={setV} onSubmitEditing={save} autoFocus placeholder={tr('例如：車用', 'e.g. Car')} returnKeyType="done" style={{ fontSize: 17, padding: 14 }} />
      </Group>
    </View>
  );
}
