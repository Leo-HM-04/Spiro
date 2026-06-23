/**
 * utils/notifications.js
 * Recordatorios diarios locales con expo-notifications.
 *
 * Solo usamos notificaciones LOCALES (no push), así funcionan sin servidor y
 * en Expo Go (SDK 52). Programamos una notificación que se repite cada día a
 * la hora elegida por el usuario para invitarle a respirar.
 */

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Mostrar la notificación aunque la app esté en primer plano.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Frases motivadoras que rotan en el recordatorio.
const MESSAGES = [
  'Tómate un minuto para respirar 🌿',
  'Tu momento de calma te espera 🧘',
  'Respira hondo y suelta el día 🌊',
  'Un respiro consciente para reconectar ✨',
  '¿Listo para tu sesión de hoy? 🌙',
];

const ANDROID_CHANNEL_ID = 'spiro-reminders';

/** Crea el canal de Android (necesario para que suene/aparezca). */
const ensureAndroidChannel = async () => {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
      name: 'Recordatorios de Spiro',
      importance: Notifications.AndroidImportance.DEFAULT,
      sound: null,
    });
  }
};

/**
 * Solicita permiso de notificaciones.
 * @returns {Promise<boolean>} true si el usuario concede permiso.
 */
export const requestPermission = async () => {
  try {
    const { status: existing } = await Notifications.getPermissionsAsync();
    let status = existing;
    if (existing !== 'granted') {
      const res = await Notifications.requestPermissionsAsync();
      status = res.status;
    }
    return status === 'granted';
  } catch (error) {
    console.warn('Error al pedir permiso de notificaciones:', error);
    return false;
  }
};

/**
 * Programa (o reprograma) el recordatorio diario a la hora indicada.
 * Cancela cualquier recordatorio previo para evitar duplicados.
 * @returns {Promise<boolean>} true si quedó programado.
 */
export const scheduleDailyReminder = async (hour, minute) => {
  try {
    const granted = await requestPermission();
    if (!granted) return false;

    await ensureAndroidChannel();
    await Notifications.cancelAllScheduledNotificationsAsync();

    const message = MESSAGES[Math.floor(Math.random() * MESSAGES.length)];

    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Spiro',
        body: message,
        sound: null,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
        ...(Platform.OS === 'android'
          ? { channelId: ANDROID_CHANNEL_ID }
          : {}),
      },
    });
    return true;
  } catch (error) {
    console.warn('Error al programar el recordatorio:', error);
    return false;
  }
};

/** Cancela todos los recordatorios programados. */
export const cancelReminders = async () => {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (error) {
    console.warn('Error al cancelar recordatorios:', error);
  }
};
