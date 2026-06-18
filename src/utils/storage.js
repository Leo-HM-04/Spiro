/**
 * utils/storage.js
 * Capa de abstracción sobre AsyncStorage para guardar y leer datos locales.
 * Centraliza el manejo de errores de almacenamiento en un solo lugar.
 *
 * Spiro no usa servidor: TODO se guarda localmente en el dispositivo.
 *  - Sesiones de respiración (historial).
 *  - Ajustes del usuario (háptica, duración por defecto).
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

// Claves únicas bajo las cuales se guardan los datos.
const SESSIONS_KEY = '@spiro_sessions';
const SETTINGS_KEY = '@spiro_settings';

// Ajustes por defecto si el usuario nunca ha configurado nada.
export const DEFAULT_SETTINGS = {
  hapticsEnabled: true, // Vibración háptica durante las fases.
  defaultDuration: 60,  // Duración por defecto de la sesión (segundos).
};

/* ------------------------------------------------------------------ */
/* Sesiones                                                            */
/* ------------------------------------------------------------------ */

/**
 * Guarda una nueva sesión de respiración en el historial.
 * @param {Object} session - Objeto con { mode, duration, completedAt }.
 * @returns {Promise<boolean>} true si se guardó correctamente, false si hubo error.
 */
export const saveSession = async (session) => {
  try {
    // Recupera el historial existente.
    const existing = await getSessions();

    // Crea un objeto con ID único basado en timestamp.
    const newSession = {
      id: Date.now().toString(),
      ...session,
      completedAt: new Date().toISOString(),
    };

    // Agrega la nueva sesión al inicio (más reciente primero).
    const updated = [newSession, ...existing];

    // Persiste el arreglo actualizado como JSON.
    await AsyncStorage.setItem(SESSIONS_KEY, JSON.stringify(updated));
    return true;
  } catch (error) {
    // En caso de fallo (almacenamiento lleno, permisos, etc.) registramos el error.
    console.error('Error al guardar sesión:', error);
    return false;
  }
};

/**
 * Recupera todas las sesiones guardadas.
 * @returns {Promise<Array>} Arreglo de sesiones, vacío si no hay datos o hay error.
 */
export const getSessions = async () => {
  try {
    const data = await AsyncStorage.getItem(SESSIONS_KEY);
    // Si no existen datos previos, devolvemos arreglo vacío.
    if (data === null) return [];
    return JSON.parse(data);
  } catch (error) {
    console.error('Error al leer sesiones:', error);
    // Ante un JSON corrupto o lectura fallida, devolvemos arreglo vacío
    // para que la aplicación siga funcionando.
    return [];
  }
};

/**
 * Elimina todas las sesiones del historial.
 * @returns {Promise<boolean>} true si se borró correctamente.
 */
export const clearSessions = async () => {
  try {
    await AsyncStorage.removeItem(SESSIONS_KEY);
    return true;
  } catch (error) {
    console.error('Error al borrar historial:', error);
    return false;
  }
};

/* ------------------------------------------------------------------ */
/* Estadísticas                                                       */
/* ------------------------------------------------------------------ */

/**
 * Convierte una fecha a su clave local 'YYYY-MM-DD' (zona horaria del dispositivo).
 * Usar la fecha local evita que una sesión nocturna "salte" de día.
 */
const toLocalDateKey = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

/**
 * Calcula la racha de días consecutivos con al menos una sesión.
 * Cuenta hacia atrás desde hoy; si hoy aún no hay sesión pero ayer sí,
 * mantiene la racha viva (día de gracia) para no penalizar antes de practicar.
 * @returns {Promise<number>} Número de días consecutivos.
 */
export const getStreak = async () => {
  try {
    const sessions = await getSessions();
    if (sessions.length === 0) return 0;

    // Conjunto de días (clave local) en los que hubo al menos una sesión.
    const days = new Set(
      sessions.map((s) => toLocalDateKey(new Date(s.completedAt)))
    );

    const cursor = new Date();
    const todayKey = toLocalDateKey(cursor);

    // Si hoy todavía no hay sesión, empezamos a contar desde ayer (gracia).
    if (!days.has(todayKey)) {
      cursor.setDate(cursor.getDate() - 1);
    }

    let streak = 0;
    // Avanzamos hacia atrás mientras cada día tenga al menos una sesión.
    while (days.has(toLocalDateKey(cursor))) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  } catch (error) {
    console.error('Error al calcular la racha:', error);
    return 0;
  }
};

/**
 * Devuelve un resumen de los últimos 7 días para graficar (de más antiguo a hoy).
 * @returns {Promise<Array>} [{ key, label, count, minutes }]
 */
export const getWeeklyData = async () => {
  try {
    const sessions = await getSessions();

    // Acumulamos por día.
    const byDay = {};
    sessions.forEach((s) => {
      const key = toLocalDateKey(new Date(s.completedAt));
      if (!byDay[key]) byDay[key] = { count: 0, seconds: 0 };
      byDay[key].count += 1;
      byDay[key].seconds += s.duration || 0;
    });

    const weekdayLabels = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
    const result = [];

    // Generamos los 7 días terminando en hoy.
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const key = toLocalDateKey(date);
      const entry = byDay[key] || { count: 0, seconds: 0 };
      result.push({
        key,
        label: weekdayLabels[date.getDay()],
        count: entry.count,
        minutes: Math.round(entry.seconds / 60),
      });
    }
    return result;
  } catch (error) {
    console.error('Error al calcular datos semanales:', error);
    return [];
  }
};

/* ------------------------------------------------------------------ */
/* Ajustes                                                            */
/* ------------------------------------------------------------------ */

/**
 * Recupera los ajustes del usuario, combinados con los valores por defecto.
 * @returns {Promise<Object>} Ajustes vigentes.
 */
export const getSettings = async () => {
  try {
    const data = await AsyncStorage.getItem(SETTINGS_KEY);
    if (data === null) return { ...DEFAULT_SETTINGS };
    // Combinamos por si en el futuro se agregan nuevos ajustes.
    return { ...DEFAULT_SETTINGS, ...JSON.parse(data) };
  } catch (error) {
    console.error('Error al leer ajustes:', error);
    return { ...DEFAULT_SETTINGS };
  }
};

/**
 * Guarda (mezcla) ajustes del usuario.
 * @param {Object} partial - Ajustes a actualizar.
 * @returns {Promise<boolean>} true si se guardó correctamente.
 */
export const saveSettings = async (partial) => {
  try {
    const current = await getSettings();
    const updated = { ...current, ...partial };
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
    return true;
  } catch (error) {
    console.error('Error al guardar ajustes:', error);
    return false;
  }
};
