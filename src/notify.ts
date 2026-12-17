import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { CHECK_DAYS, expiryReminders, type Data } from './logic';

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
      content: { title: '該檢查防災包了', body: '逐樣看一下數量和期限，補齊快過期的東西' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.CALENDAR, month: c.month, day: c.day, hour: 9, minute: 0, repeats: true },
    });
  for (const r of expiryReminders(d))
    await Notifications.scheduleNotificationAsync({
      identifier: r.id,
      content: { title: r.title, body: r.body },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: r.at },
    });
}
