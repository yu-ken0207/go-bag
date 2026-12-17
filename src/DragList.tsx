import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import * as Haptics from 'expo-haptics';
import { C } from './theme';
import { flatDrop, type FlatRow } from './logic';

export const ROW_H = 64;
export const HEAD_H = 52;
const DELETE_W = 84;
/** Swiping further than this deletes without tapping the button, like Mail */
const FULL_SWIPE = 220;
const R = 12;

type Props = {
  rows: FlatRow[];
  renderHead: (row: FlatRow) => ReactNode;
  renderItem: (key: string) => ReactNode;
  onPress: (key: string) => void;
  onDelete: (key: string) => void;
  /** from: the dragged row's position; t: where it goes among the other rows (see flatDrop) */
  onDrop: (from: number, t: number) => void;
};

/**
 * One list of group headings and item rows. Items can be swiped left to delete and long-pressed to drag,
 * across headings into another group. Headings stay put. Rows have fixed heights so the drop spot is exact.
 */
export function DragList({ rows, renderHead, renderItem, onPress, onDelete, onDrop }: Props) {
  const dragging = useSharedValue(-1);
  const dragY = useSharedValue(0);

  const finish = (from: number, t: number) => {
    onDrop(from, t);
    // Clear the drag after React has drawn the new order, so rows do not jump back for a frame
    requestAnimationFrame(() => {
      dragging.value = -1;
      dragY.value = 0;
    });
  };

  return (
    <View>
      {rows.map((r, j) => {
        if (r.head)
          return (
            <Shifted key={r.key} index={j} rows={rows} dragging={dragging} dragY={dragY}>
              <View style={{ height: HEAD_H }}>{renderHead(r)}</View>
            </Shifted>
          );
        const first = j === 0 || rows[j - 1].head;
        const last = j === rows.length - 1 || rows[j + 1].head;
        return (
          <ItemRow
            key={r.key}
            index={j}
            rows={rows}
            first={first}
            last={last}
            dragging={dragging}
            dragY={dragY}
            onPress={() => onPress(r.key)}
            onDelete={() => onDelete(r.key)}
            onDrop={finish}
          >
            {renderItem(r.key)}
          </ItemRow>
        );
      })}
    </View>
  );
}

/** How far a row that is not being dragged moves to make room */
function useShift(index: number, rows: FlatRow[], dragging: SharedValue<number>, dragY: SharedValue<number>) {
  return useAnimatedStyle(() => {
    const d = dragging.value;
    if (d < 0 || d === index) return { transform: [{ translateY: 0 }] };
    const t = flatDrop(rows, d, dragY.value);
    const k = index < d ? index : index - 1;
    const h = rows[d].height;
    const shift = index < d ? (k >= t ? h : 0) : k >= t ? 0 : -h;
    return { transform: [{ translateY: withTiming(shift, { duration: 150 }) }] };
  });
}

function Shifted({ index, rows, dragging, dragY, children }: { index: number; rows: FlatRow[]; dragging: SharedValue<number>; dragY: SharedValue<number>; children: ReactNode }) {
  const style = useShift(index, rows, dragging, dragY);
  return <Animated.View style={style}>{children}</Animated.View>;
}

function ItemRow({
  index,
  rows,
  first,
  last,
  dragging,
  dragY,
  onPress,
  onDelete,
  onDrop,
  children,
}: {
  index: number;
  rows: FlatRow[];
  first: boolean;
  last: boolean;
  dragging: SharedValue<number>;
  dragY: SharedValue<number>;
  onPress: () => void;
  onDelete: () => void;
  onDrop: (from: number, t: number) => void;
  children: ReactNode;
}) {
  const tx = useSharedValue(0);
  const start = useSharedValue(0);
  const buzz = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
  const shift = useShift(index, rows, dragging, dragY);

  const drag = Gesture.Pan()
    .activateAfterLongPress(350)
    .onStart(() => {
      tx.value = withTiming(0);
      dragging.value = index;
      scheduleOnRN(buzz);
    })
    .onUpdate((e) => {
      dragY.value = e.translationY;
    })
    .onEnd(() => {
      scheduleOnRN(onDrop, index, flatDrop(rows, index, dragY.value));
    });

  const swipe = Gesture.Pan()
    .activeOffsetX([-12, 12])
    .failOffsetY([-10, 10])
    .onStart(() => {
      start.value = tx.value;
    })
    .onUpdate((e) => {
      tx.value = Math.min(0, start.value + e.translationX);
    })
    .onEnd(() => {
      if (tx.value < -FULL_SWIPE) {
        tx.value = withTiming(-400);
        scheduleOnRN(onDelete);
      } else tx.value = withTiming(tx.value < -DELETE_W / 2 ? -DELETE_W : 0);
    });

  const tap = Gesture.Tap().onEnd((_e, ok) => {
    if (!ok) return;
    if (tx.value < 0) tx.value = withTiming(0);
    else scheduleOnRN(onPress);
  });

  const gesture = Gesture.Race(drag, swipe, tap);

  const lifted = useAnimatedStyle(() =>
    dragging.value === index
      ? { transform: [{ translateY: dragY.value }, { scale: 1.03 }], zIndex: 10, shadowOpacity: 0.18, elevation: 6 }
      : { zIndex: 0, shadowOpacity: 0, elevation: 0 },
  );
  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: tx.value }] }));

  const corners = {
    borderTopLeftRadius: first ? R : 0,
    borderTopRightRadius: first ? R : 0,
    borderBottomLeftRadius: last ? R : 0,
    borderBottomRightRadius: last ? R : 0,
  };

  return (
    <Animated.View style={[s.wrap, shift, lifted]}>
      <View style={[s.clip, corners]}>
        <View style={s.under}>
          <Pressable accessibilityLabel="刪除" onPress={onDelete} style={s.del}>
            <Text style={s.delText}>刪除</Text>
          </Pressable>
        </View>
        <GestureDetector gesture={gesture}>
          <Animated.View style={[s.row, !last && s.line, slide]}>{children}</Animated.View>
        </GestureDetector>
      </View>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  wrap: { height: ROW_H, marginHorizontal: 16, shadowColor: '#000', shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
  clip: { flex: 1, overflow: 'hidden', backgroundColor: C.card },
  under: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'flex-end', backgroundColor: C.red },
  del: { width: DELETE_W, height: '100%', alignItems: 'center', justifyContent: 'center' },
  delText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  row: { height: ROW_H, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 12, backgroundColor: C.card },
  line: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.line },
});
