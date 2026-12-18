import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { CHECK_DAYS, expiryReminders, type Data } from './logic';
import { tr } from './lang';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

export async function askPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const cur = await Notifications.getPermissionsAsync();
  if (cur.granted) return true;
  if (!cur.canAskAgain) return false;
  return (await Notifications.requestPermissionsAsync()).granted;
}

export async function permissionGranted(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  return (await Notifications.getPermissionsAsync()).granted;
}

/** Replace all scheduled reminders with the ones the current data needs (local notifications only) */
export async function reschedule(d: Data): Promise<void> {
  if (Platform.OS === 'web' || !(await permissionGranted())) return;
  await Notifications.cancelAllScheduledNotificationsAsync();
  for (const c of CHECK_DAYS)
    await Notifications.scheduleNotificationAsync({
      identifier: `check-${c.month}`,
      content: { title: tr('該檢查防災包了', 'Time to check your go bag'), body: tr('逐樣看一下數量和期限，補齊快過期的東西', 'Check quantities and dates, and replace anything expiring') },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.CALENDAR, month: c.month, day: c.day, hour: 9, minute: 0, repeats: true },
    });
  for (const r of expiryReminders(d))
    await Notifications.scheduleNotificationAsync({
      identifier: r.id,
      content: { title: r.title, body: r.body },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: r.at },
    });
}

/** Development builds only: a sample expiry reminder 5 seconds from now, to check notifications work on the phone */
export async function sendTest(): Promise<boolean> {
  if (!(await askPermission())) return false;
  await Notifications.scheduleNotificationAsync({
    identifier: 'test',
    content: { title: tr('瓶裝水 600ml再 7 天過期', 'Bottled water 600 ml expires in 7 days'), body: tr('家裡的防災包・先拿出來吃掉或用掉，再補新的', 'Home kit · Use it up, then buy a replacement') },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5 },
  });
  return true;
}

export async function cancelAll(): Promise<void> {
  if (Platform.OS === 'web') return;
  await Notifications.cancelAllScheduledNotificationsAsync();
}
