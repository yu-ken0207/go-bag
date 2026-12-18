import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { C, R } from './theme';
import { daysLabel, SOON_DAYS } from './logic';
import { tr } from './lang';

export function Title({ children, sub }: { children: ReactNode; sub?: string }) {
  return (
    <View style={s.head}>
      <Text style={s.title}>{children}</Text>
      {sub ? <Text style={s.small}>{sub}</Text> : null}
    </View>
  );
}

export function Section({ children }: { children: ReactNode }) {
  return <Text style={s.sec}>{children}</Text>;
}

export function Group({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[s.group, style]}>{children}</View>;
}

export function Row({
  icon,
  name,
  meta,
  right,
  onPress,
  last,
}: {
  icon?: string;
  name: string;
  meta?: string;
  right?: ReactNode;
  onPress?: () => void;
  last?: boolean;
}) {
  const inner = (
    <>
      {icon ? (
        <View style={s.ic}>
          <Text style={{ fontSize: 20 }}>{icon}</Text>
        </View>
      ) : null}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={s.name} numberOfLines={2}>
          {name}
        </Text>
        {meta ? (
          <Text style={s.meta} numberOfLines={1}>
            {meta}
          </Text>
        ) : null}
      </View>
      {right}
    </>
  );
  // A row with nothing to do is a plain View: a disabled Pressable would mark its switches disabled too
  if (!onPress) return <View style={[s.row, !last && s.rowLine]}>{inner}</View>;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [s.row, !last && s.rowLine, pressed && { backgroundColor: C.line }]}>
      {inner}
    </Pressable>
  );
}

export function Tag({ kind, text }: { kind: 'red' | 'amb' | 'ok' | 'gray'; text: string }) {
  const bg = { red: C.redBg, amb: C.ambBg, ok: C.okBg, gray: C.bg }[kind];
  const fg = { red: C.red, amb: C.amb, ok: C.ok, gray: C.sub }[kind];
  return (
    <View style={[s.tag, { backgroundColor: bg }]}>
      <Text style={[s.tagText, { color: fg }]}>{text}</Text>
    </View>
  );
}

/** Days-left tag: red within 7 days or past, amber within 30, green after */
export function DaysTag({ days, ym }: { days: number; ym: string }) {
  const kind = days <= 7 ? 'red' : days <= SOON_DAYS ? 'amb' : 'ok';
  return <Tag kind={kind} text={daysLabel(days, ym)} />;
}

export function Button({ title, onPress, style }: { title: string; onPress: () => void; style?: ViewStyle }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [s.btn, pressed && { opacity: 0.8 }, style]}>
      <Text style={s.btnText}>{title}</Text>
    </Pressable>
  );
}

export function Stepper({ value, onChange, min = 0 }: { value: number; onChange: (n: number) => void; min?: number }) {
  return (
    <View style={s.stepper}>
      <Pressable accessibilityLabel={tr('減少', 'Decrease')} hitSlop={6} onPress={() => onChange(Math.max(min, value - 1))} style={s.step}>
        <Text style={s.stepText}>−</Text>
      </Pressable>
      <Text style={s.stepVal}>{value}</Text>
      <Pressable accessibilityLabel={tr('增加', 'Increase')} hitSlop={6} onPress={() => onChange(value + 1)} style={s.step}>
        <Text style={s.stepText}>＋</Text>
      </Pressable>
    </View>
  );
}

export function Switch({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      onPress={() => onChange(!value)}
      hitSlop={8}
      style={[s.sw, value && { backgroundColor: C.accent }]}
    >
      <View style={[s.knob, value && { left: 23 }]} />
    </Pressable>
  );
}

/** Top bar for pushed pages: back on the left, an optional action on the right */
export function NavBar({ title, onBack, action, onAction }: { title: string; onBack: () => void; action?: string; onAction?: () => void }) {
  return (
    <View style={s.nav}>
      <Pressable onPress={onBack} hitSlop={10} style={{ minWidth: 70 }}>
        <Text style={s.navBtn}>{tr('‹ 返回', '‹ Back')}</Text>
      </Pressable>
      <Text style={s.navTitle} numberOfLines={1}>
        {title}
      </Text>
      <Pressable onPress={onAction} disabled={!onAction} hitSlop={10} style={{ minWidth: 70, alignItems: 'flex-end' }}>
        <Text style={[s.navBtn, { fontWeight: '700' }]}>{action ?? ''}</Text>
      </Pressable>
    </View>
  );
}

export const s = StyleSheet.create({
  head: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 10 },
  title: { fontSize: 32, fontWeight: '800', color: C.ink },
  small: { fontSize: 14, color: C.sub, marginTop: 2 },
  sec: { fontSize: 13, color: C.sub, paddingHorizontal: 22, paddingTop: 16, paddingBottom: 6 },
  group: { marginHorizontal: 16, backgroundColor: C.card, borderRadius: R, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 11, paddingHorizontal: 14, gap: 12, minHeight: 52 },
  rowLine: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.line },
  ic: { width: 38, height: 38, borderRadius: 10, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 17, fontWeight: '600', color: C.ink },
  meta: { fontSize: 13, color: C.sub, marginTop: 1 },
  tag: { borderRadius: 999, paddingHorizontal: 9, paddingVertical: 4 },
  tagText: { fontSize: 13, fontWeight: '700' },
  btn: { height: 52, borderRadius: 14, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center', marginHorizontal: 16 },
  btnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  step: { width: 34, height: 34, borderRadius: 17, borderWidth: 2, borderColor: C.accent, alignItems: 'center', justifyContent: 'center' },
  stepText: { color: C.accent, fontSize: 19, fontWeight: '700', lineHeight: 22 },
  stepVal: { fontSize: 19, fontWeight: '700', minWidth: 24, textAlign: 'center' },
  sw: { width: 50, height: 30, borderRadius: 15, backgroundColor: C.line },
  knob: { position: 'absolute', top: 3, left: 3, width: 24, height: 24, borderRadius: 12, backgroundColor: '#fff' },
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, height: 48 },
  navBtn: { fontSize: 17, color: C.accent },
  navTitle: { fontSize: 17, fontWeight: '700', flex: 1, textAlign: 'center' },
});
