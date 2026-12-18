import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { C } from './src/theme';
import { addCat, canAddBag, emptyData, makeBag, makePlaceBag, moveCat, moveTo, removeCat, removeItem, renameCat, restoreCat, restoreItem, updateItem, type Bag, type Cat, type Data, type Family, type Item, type Place } from './src/logic';
import { Categories } from './src/screens/Categories';
import { CatEdit } from './src/screens/CatEdit';
import { Unlock } from './src/screens/Unlock';
import { startPurchases } from './src/purchase';
import { dropPhoto, keepPhoto, loadData, saveData, wipeAll } from './src/store';
import { askPermission, cancelAll, permissionGranted, reschedule, sendTest } from './src/notify';
import { Onboarding } from './src/screens/Onboarding';
import { Soon } from './src/screens/Soon';
import { Bags } from './src/screens/Bags';
import { BagDetail } from './src/screens/BagDetail';
import { ItemEdit, qtyHint } from './src/screens/ItemEdit';
import { NewBag } from './src/screens/NewBag';
import { PlacePreview } from './src/screens/PlacePreview';
import { Settings } from './src/screens/Settings';
import { tr } from './src/lang';

const newId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

type Tab = 'soon' | 'bags' | 'settings';
type Page = { kind: 'bag'; bagId: string } | { kind: 'item'; bagId: string; itemId: string | null; from: Tab | 'bag'; cat?: Cat } | { kind: 'newBag' } | { kind: 'place'; place: Place } | { kind: 'cats' } | { kind: 'unlock' } | { kind: 'catEdit'; catId: Cat | null } | null;

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top', 'left', 'right']}>
          <Main />
        </SafeAreaView>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function confirm(title: string, message: string, ok: string, run: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n${message}`)) run();
    return;
  }
  Alert.alert(title, message, [{ text: tr('取消', 'Cancel'), style: 'cancel' }, { text: ok, style: 'destructive', onPress: run }]);
}

function today(): string {
  const d = new Date();
  return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`;
}

function Main() {
  const [data, setData] = useState<Data | null>(null);
  const [tab, setTab] = useState<Tab>('soon');
  const [page, setPage] = useState<Page>(null);
  const [notifyOn, setNotifyOn] = useState(false);
  const [undo, setUndo] = useState<{ text: string; run: () => void } | null>(null);
  const undoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    loadData().then(setData);
    permissionGranted().then(setNotifyOn);
  }, []);

  // Ask the store at every launch: picks up a purchase approved later (Ask to Buy) or not finished last time.
  // The saved flag is only the offline copy
  const loaded = data !== null;
  useEffect(() => {
    if (!loaded) return;
    return startPurchases(() =>
      setData((cur) => {
        if (!cur || cur.unlocked) return cur;
        const d = { ...cur, unlocked: true };
        saveData(d);
        return d;
      }),
    );
  }, [loaded]);

  /** Every change is saved right away and the reminders follow */
  const commit = useCallback((d: Data) => {
    setData(d);
    saveData(d);
    reschedule(d);
  }, []);

  const expire = useRef<(() => void) | null>(null);
  /** Undo bar for 5 seconds; when it closes without undo, onExpire finishes the job (deleting the photo) */
  const showUndo = (text: string, run: () => void, onExpire: () => void) => {
    if (undoTimer.current) clearTimeout(undoTimer.current);
    expire.current?.();
    expire.current = onExpire;
    setUndo({ text, run });
    undoTimer.current = setTimeout(() => {
      expire.current?.();
      expire.current = null;
      setUndo(null);
    }, 5000);
  };

  if (!data) return <View style={{ flex: 1 }} />;

  if (data.bags.length === 0)
    return (
      <Onboarding
        onDone={async (f: Family) => {
          commit({ ...data, family: f, bags: [makeBag(newId(), tr('家裡的防災包', 'Home kit'), '🏠', f, newId, data.cats)] });
          setTab('bags');
          setNotifyOn(await askPermission());
        }}
      />
    );

  const bagOf = (id: string) => data.bags.find((b) => b.id === id);

  /** Delete an item with 5 seconds to undo; its photo is deleted only when the undo window closes */
  const deleteItem = (bag: Bag, item: Item) => {
    const index = bag.items.findIndex((i) => i.id === item.id);
    const after = removeItem(data, bag.id, item.id);
    commit(after);
    showUndo(
      tr(`已刪除「${item.name}」`, `Deleted “${item.name}”`),
      () =>
        setData((cur) => {
          const d = restoreItem(cur ?? after, bag.id, item, index);
          saveData(d);
          reschedule(d);
          return d;
        }),
      () => dropPhoto(item.photo),
    );
  };

  let body: React.ReactNode = null;
  if (page?.kind === 'bag' && bagOf(page.bagId)) {
    const bag = bagOf(page.bagId)!;
    body = (
      <BagDetail
        bag={bag}
        cats={data.cats}
        onBack={() => setPage(null)}
        onOpen={(i) => setPage({ kind: 'item', bagId: bag.id, itemId: i.id, from: 'bag' })}
        onAdd={(cat) => setPage({ kind: 'item', bagId: bag.id, itemId: null, from: 'bag', cat })}
        onDeleteItem={(i) => deleteItem(bag, i)}
        onMove={(itemId, cat, beforeId) => commit(moveTo(data, bag.id, itemId, cat, beforeId))}
        onDelete={() =>
          confirm(tr(`刪除「${bag.name}」？`, `Delete “${bag.name}”?`), tr('裡面的物資和照片都會刪除，無法復原。', 'Its items and photos will be deleted. This can’t be undone.'), tr('刪除', 'Delete'), () => {
            bag.items.forEach((i) => dropPhoto(i.photo));
            commit({ ...data, bags: data.bags.filter((b) => b.id !== bag.id) });
            setPage(null);
          })
        }
      />
    );
  } else if (page?.kind === 'item' && bagOf(page.bagId)) {
    const bag = bagOf(page.bagId)!;
    const existing = page.itemId ? bag.items.find((i) => i.id === page.itemId) : undefined;
    const item: Item = existing ?? { id: newId(), cat: page.cat ?? 'other', name: '', emoji: '📦', qty: 1, unit: tr('個', ''), expiry: null, photo: null };
    const back = () => setPage(page.from === 'bag' ? { kind: 'bag', bagId: bag.id } : null);
    body = (
      <ItemEdit
        key={item.id}
        item={item}
        isNew={!existing}
        hint={qtyHint(item.name, data.family)}
        cats={data.cats}
        onAddCat={(name) => {
          const id = newId();
          commit(addCat(data, id, name));
          return id;
        }}
        onCancel={back}
        onSave={(next, newPhoto) => {
          const saved = newPhoto ? { ...next, photo: keepPhoto(newPhoto, next.id) } : next;
          if (existing && existing.photo !== saved.photo) dropPhoto(existing.photo);
          commit(updateItem(data, bag.id, saved));
          back();
        }}
        onDelete={() => {
          if (!existing) return;
          back();
          deleteItem(bag, existing);
        }}
      />
    );
  } else if (page?.kind === 'unlock') {
    body = <Unlock unlocked={data.unlocked} onBack={() => setPage(null)} onUnlocked={() => commit({ ...data, unlocked: true })} />;
  } else if (page?.kind === 'cats') {
    body = (
      <Categories
        data={data}
        onBack={() => setPage(null)}
        onAdd={() => setPage({ kind: 'catEdit', catId: null })}
        onEdit={(id) => setPage({ kind: 'catEdit', catId: id })}
        onMove={(from, to) => commit(moveCat(data, from, to))}
        onDelete={(id) => {
          const index = data.cats.findIndex((c) => c.id === id);
          const cat = data.cats[index];
          const itemIds = data.bags.flatMap((b) => b.items.filter((i) => i.cat === id).map((i) => i.id));
          const after = removeCat(data, id);
          commit(after);
          showUndo(
            tr(`已刪除「${cat.name}」${itemIds.length ? `，${itemIds.length} 樣移到其他` : ''}`, `Deleted “${cat.name}”${itemIds.length ? `, ${itemIds.length} moved to Other` : ''}`),
            () =>
              setData((cur) => {
                const d = restoreCat(cur ?? after, cat, index, itemIds);
                saveData(d);
                return d;
              }),
            () => {},
          );
        }}
      />
    );
  } else if (page?.kind === 'catEdit') {
    const cat = page.catId ? data.cats.find((c) => c.id === page.catId) : undefined;
    body = (
      <CatEdit
        name={cat?.name ?? ''}
        isNew={!cat}
        onBack={() => setPage({ kind: 'cats' })}
        onSave={(name) => {
          commit(cat ? renameCat(data, cat.id, name) : addCat(data, newId(), name));
          setPage({ kind: 'cats' });
        }}
      />
    );
  } else if (page?.kind === 'place') {
    const place = page.place;
    body = (
      <PlacePreview
        place={place}
        cats={data.cats}
        can={canAddBag(data)}
        onBack={() => setPage(null)}
        onUnlock={() => setPage({ kind: 'unlock' })}
        onCreate={() => {
          const bag = makePlaceBag(newId(), place, newId, data.cats);
          commit({ ...data, bags: [...data.bags, bag] });
          setPage({ kind: 'bag', bagId: bag.id });
        }}
      />
    );
  } else if (page?.kind === 'newBag') {
    body = (
      <NewBag
        hasFamily={!!data.family}
        onBack={() => setPage(null)}
        onCreate={(name, emoji, useList, place) => {
          const bag = place ? makePlaceBag(newId(), place, newId, data.cats) : makeBag(newId(), name, emoji, useList ? data.family : null, newId, data.cats);
          commit({ ...data, bags: [...data.bags, bag] });
          setPage({ kind: 'bag', bagId: bag.id });
        }}
      />
    );
  } else if (tab === 'soon') {
    body = <Soon data={data} onOpen={(b: Bag, i: Item) => setPage({ kind: 'item', bagId: b.id, itemId: i.id, from: 'soon' })} />;
  } else if (tab === 'bags') {
    body = (
      <Bags
        data={data}
        onOpen={(b) => setPage({ kind: 'bag', bagId: b.id })}
        onAdd={() => setPage({ kind: 'newBag' })}
        onPlace={(place) => setPage({ kind: 'place', place })}
      />
    );
  } else {
    body = (
      <Settings
        data={data}
        notifyOn={notifyOn}
        onAskNotify={async () => setNotifyOn(await askPermission())}
        onChecked={() => commit({ ...data, lastCheck: today() })}
        onCats={() => setPage({ kind: 'cats' })}
        onUnlock={() => setPage({ kind: 'unlock' })}
        onWipe={() =>
          confirm(tr('清除所有資料？', 'Erase all data?'), tr('防災包、類別、照片和提醒都會刪除，回到剛安裝的樣子。', 'Kits, categories, photos and reminders will be deleted, as if just installed.'), tr('清除', 'Erase'), () => {
            wipeAll();
            cancelAll();
            setData(emptyData);
            setPage(null);
            setTab('soon');
          })
        }
        onTest={async () => {
          const ok = await sendTest();
          setNotifyOn(ok);
          if (!ok) Alert.alert(tr('通知沒有開啟', 'Notifications are off'), tr('到 iPhone 的「設定」>「通知」打開這個 App 的通知', 'Turn them on in iPhone Settings > Notifications'));
        }}
      />
    );
  }

  const tabs: { key: Tab; icon: string; label: string }[] = [
    { key: 'soon', icon: '⏰', label: tr('快過期', 'Expiring') },
    { key: 'bags', icon: '🎒', label: tr('防災包', 'Kits') },
    { key: 'settings', icon: '⚙️', label: tr('設定', 'Settings') },
  ];

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1 }}>{body}</View>
      {undo ? (
        <View style={st.toast}>
          <Text style={{ color: '#fff', fontSize: 15, flex: 1 }} numberOfLines={1}>
            {undo.text}
          </Text>
          <Pressable
            hitSlop={10}
            onPress={() => {
              if (undoTimer.current) clearTimeout(undoTimer.current);
              expire.current = null;
              undo.run();
              setUndo(null);
            }}
          >
            <Text style={{ color: C.accent, fontSize: 15, fontWeight: '700' }}>{tr('復原', 'Undo')}</Text>
          </Pressable>
        </View>
      ) : null}
      {page === null ? (
        <SafeAreaView edges={['bottom']} style={st.tabBar}>
          {tabs.map((t) => (
            <Pressable key={t.key} accessibilityRole="tab" accessibilityState={{ selected: tab === t.key }} onPress={() => setTab(t.key)} style={st.tabBtn}>
              <Text style={{ fontSize: 22 }}>{t.icon}</Text>
              <Text style={{ fontSize: 11, color: tab === t.key ? C.accent : C.sub, fontWeight: tab === t.key ? '700' : '400' }}>{t.label}</Text>
            </Pressable>
          ))}
        </SafeAreaView>
      ) : null}
    </View>
  );
}

const st = StyleSheet.create({
  tabBar: { flexDirection: 'row', backgroundColor: C.tab, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
  tabBtn: { flex: 1, alignItems: 'center', paddingTop: 8, paddingBottom: 4, gap: 2 },
  toast: { position: 'absolute', left: 16, right: 16, bottom: 90, backgroundColor: '#1C1C1E', borderRadius: 12, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
});
