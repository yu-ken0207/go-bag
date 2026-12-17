import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import * as Haptics from 'expo-haptics';
import { C } from './theme';
import { dropIndex } from './logic';

export const ROW_H = 64;
const DELETE_W = 84;
/** Swiping further than this deletes without tapping the button, like Mail */
const FULL_SWIPE = 220;

type Props<T> = {
  items: T[];
  keyOf: (t: T) => string;
  render: (t: T) => ReactNode;
  onPress: (t: T) => void;
  onDelete: (t: T) => void;
  onMove: (from: number, to: number) => void;
};

/**
 * Grouped list rows that can be swiped left to delete and long-pressed to drag into a new order.
 * Rows have a fixed height so the drop position is whole rows moved.
 */
export function DragList<T>({ items, keyOf, render, onPress, onDelete, onMove }: Props<T>) {
  const dragging = useSharedValue(-1);
  const dragY = useSharedValue(0);
  const count = items.length;

  const finish = (from: number, to: number) => {
    onMove(from, to);
    // Clear the drag after React has drawn the new order, so rows do not jump back for a frame
    requestAnimationFrame(() => {
      dragging.value = -1;
      dragY.value = 0;
    });
  };

  return (
    <View style={s.group}>
      {items.map((t, i) => (
        <SortRow
          key={keyOf(t)}
          index={i}
          count={count}
          last={i === count - 1}
          dragging={dragging}
          dragY={dragY}
          onPress={() => onPress(t)}
          onDelete={() => onDelete(t)}
          onDrop={finish}
        >
          {render(t)}
        </SortRow>
      ))}
    </View>
  );
}

function SortRow({
  index,
  count,
  last,
  dragging,
  dragY,
  onPress,
  onDelete,
  onDrop,
  children,
}: {
  index: number;
  count: number;
  last: boolean;
  dragging: SharedValue<number>;
  dragY: SharedValue<number>;
  onPress: () => void;
  onDelete: () => void;
  onDrop: (from: number, to: number) => void;
  children: ReactNode;
}) {
  const tx = useSharedValue(0);
  const start = useSharedValue(0);
  const buzz = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});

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
      scheduleOnRN(onDrop, index, dropIndex(index, dragY.value, ROW_H, count));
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

  const rowStyle = useAnimatedStyle(() => {
    const d = dragging.value;
    if (d === index) {
      return { transform: [{ translateY: dragY.value }, { scale: 1.03 }], zIndex: 10, shadowOpacity: 0.18, elevation: 6 };
    }
    let shift = 0;
    if (d >= 0) {
      const to = dropIndex(d, dragY.value, ROW_H, count);
      if (d < index && index <= to) shift = -ROW_H;
      else if (to <= index && index < d) shift = ROW_H;
    }
    return { transform: [{ translateY: d >= 0 ? withTiming(shift, { duration: 150 }) : 0 }, { scale: 1 }], zIndex: 0, shadowOpacity: 0, elevation: 0 };
  });

  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: tx.value }] }));

  return (
    <Animated.View style={[s.wrap, rowStyle]}>
      <View style={s.under}>
        <Pressable accessibilityLabel="刪除" onPress={onDelete} style={s.del}>
          <Text style={s.delText}>刪除</Text>
        </Pressable>
      </View>
      <GestureDetector gesture={gesture}>
        <Animated.View style={[s.row, !last && s.line, slide]}>{children}</Animated.View>
      </GestureDetector>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  group: { marginHorizontal: 16, borderRadius: 12, backgroundColor: C.card, overflow: 'hidden' },
  wrap: { height: ROW_H, shadowColor: '#000', shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
  under: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'flex-end', backgroundColor: C.red },
  del: { width: DELETE_W, height: '100%', alignItems: 'center', justifyContent: 'center' },
  delText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  row: {
    height: ROW_H,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 12,
    backgroundColor: C.card,
  },
  line: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.line },
});
