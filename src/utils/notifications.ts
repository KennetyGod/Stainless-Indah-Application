import { LocalNotifications } from '@capacitor/local-notifications';
import { Capacitor } from '@capacitor/core';

const HOURLY_REMINDER_NOTIFICATION_ID = 1001;
const NOTIFICATION_CHANNEL_ID = 'project_reminders';

/**
 * Initialize Notification Channel for Android
 */
export async function initNotificationChannel() {
  if (Capacitor.isNativePlatform()) {
    try {
      await LocalNotifications.createChannel({
        id: NOTIFICATION_CHANNEL_ID,
        name: 'Pengingat Proyek Stainless Indah',
        description: 'Notifikasi pengingat berkala per jam untuk pemantauan proyek & deadline',
        importance: 4, // High importance
        visibility: 1, // Public
        sound: 'res://raw/notification', // or default system sound
        vibration: true,
      });
    } catch (err) {
      console.warn('Failed to create notification channel:', err);
    }
  }
}

/**
 * Request Notification Permissions for Android & Web
 */
export async function requestNotificationPermission(): Promise<boolean> {
  if (Capacitor.isNativePlatform()) {
    try {
      const status = await LocalNotifications.requestPermissions();
      return status.display === 'granted';
    } catch (err) {
      console.error('Error requesting Capacitor notification permission:', err);
      return false;
    }
  } else if (typeof Notification !== 'undefined') {
    try {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    } catch (err) {
      return false;
    }
  }
  return false;
}

/**
 * Schedule Repeating Hourly Project Reminder Notification
 */
export async function scheduleHourlyProjectReminder(
  activeProjects: number,
  overdueProjects: number
): Promise<boolean> {
  const granted = await requestNotificationPermission();
  if (!granted) return false;

  await initNotificationChannel();

  const title = overdueProjects > 0
    ? `⚠️ ${overdueProjects} Proyek Terlambat - Stainless Indah`
    : `📋 Pengingat Proyek Stainless Indah`;

  const body = overdueProjects > 0
    ? `Ada ${overdueProjects} proyek overdue dan ${activeProjects} proyek aktif. Segera cek dan kirim reminder WA!`
    : `Ada ${activeProjects} proyek aktif dalam pengerjaan. Mohon periksa progress & update dari tim lapangan.`;

  if (Capacitor.isNativePlatform()) {
    try {
      // Cancel previous scheduled hourly notification first to prevent duplicates
      await LocalNotifications.cancel({
        notifications: [{ id: HOURLY_REMINDER_NOTIFICATION_ID }]
      });

      // Schedule repeating hourly notification
      await LocalNotifications.schedule({
        notifications: [
          {
            id: HOURLY_REMINDER_NOTIFICATION_ID,
            title,
            body,
            schedule: {
              on: { minute: 0 }, // Triggers every hour on the hour (e.g. 1:00, 2:00, 3:00)
              repeats: true,
              allowWhileIdle: true
            },
            channelId: NOTIFICATION_CHANNEL_ID,
            smallIcon: 'ic_launcher',
            actionTypeId: '',
            extra: null
          }
        ]
      });
      return true;
    } catch (err) {
      console.error('Error scheduling hourly local notification:', err);
      return false;
    }
  } else {
    // Web Browser Fallback
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      new Notification(title, {
        body,
        icon: '/logo.png'
      });
    }
    return true;
  }
}

/**
 * Trigger Immediate Test Notification
 */
export async function sendInstantNotification(title: string, body: string): Promise<boolean> {
  const granted = await requestNotificationPermission();
  if (!granted) return false;

  await initNotificationChannel();

  if (Capacitor.isNativePlatform()) {
    try {
      await LocalNotifications.schedule({
        notifications: [
          {
            id: Math.floor(Math.random() * 10000) + 2000,
            title,
            body,
            schedule: { at: new Date(Date.now() + 1000) },
            channelId: NOTIFICATION_CHANNEL_ID,
            smallIcon: 'ic_launcher'
          }
        ]
      });
      return true;
    } catch (err) {
      console.error('Error sending instant local notification:', err);
      return false;
    }
  } else if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
    new Notification(title, {
      body,
      icon: '/logo.png'
    });
    return true;
  }
  return false;
}
