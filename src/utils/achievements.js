/**
 * utils/achievements.js
 * Define los "logros" (badges) que el usuario puede desbloquear y la lógica
 * para calcular cuáles ya consiguió a partir de su resumen de estadísticas.
 *
 * No se persiste nada extra: los logros se derivan en tiempo real de las
 * sesiones guardadas, así que siempre están en sincronía con el historial.
 */

import { colors } from '../theme/colors';

/**
 * Catálogo de logros. Cada uno define:
 *  - id, título, descripción.
 *  - iconName (Ionicons) y color del badge.
 *  - check(stats): devuelve true si está desbloqueado.
 *  - progress(stats): { current, target } para mostrar una barra opcional.
 */
export const ACHIEVEMENTS = [
  {
    id: 'first_breath',
    title: 'Primer respiro',
    description: 'Completa tu primera sesión',
    iconName: 'leaf-outline',
    color: colors.energy,
    check: (s) => s.totalSessions >= 1,
    progress: (s) => ({ current: Math.min(s.totalSessions, 1), target: 1 }),
  },
  {
    id: 'streak_3',
    title: 'En marcha',
    description: '3 días de racha',
    iconName: 'flame-outline',
    color: colors.warning,
    check: (s) => s.bestStreak >= 3,
    progress: (s) => ({ current: Math.min(s.bestStreak, 3), target: 3 }),
  },
  {
    id: 'streak_7',
    title: 'Semana zen',
    description: '7 días de racha',
    iconName: 'flame',
    color: '#E0954F',
    check: (s) => s.bestStreak >= 7,
    progress: (s) => ({ current: Math.min(s.bestStreak, 7), target: 7 }),
  },
  {
    id: 'minutes_30',
    title: 'Media hora de calma',
    description: 'Acumula 30 minutos',
    iconName: 'time-outline',
    color: colors.relax,
    check: (s) => s.totalMinutes >= 30,
    progress: (s) => ({ current: Math.min(s.totalMinutes, 30), target: 30 }),
  },
  {
    id: 'minutes_120',
    title: 'Maestro del aire',
    description: 'Acumula 2 horas',
    iconName: 'infinite-outline',
    color: colors.sleep,
    check: (s) => s.totalMinutes >= 120,
    progress: (s) => ({ current: Math.min(s.totalMinutes, 120), target: 120 }),
  },
  {
    id: 'sessions_10',
    title: 'Constante',
    description: 'Completa 10 sesiones',
    iconName: 'checkmark-done-outline',
    color: colors.success,
    check: (s) => s.totalSessions >= 10,
    progress: (s) => ({ current: Math.min(s.totalSessions, 10), target: 10 }),
  },
  {
    id: 'all_modes',
    title: 'Explorador',
    description: 'Prueba los 3 modos',
    iconName: 'compass-outline',
    color: '#8E7CC3',
    check: (s) => Object.keys(s.byMode || {}).length >= 3,
    progress: (s) => ({
      current: Math.min(Object.keys(s.byMode || {}).length, 3),
      target: 3,
    }),
  },
  {
    id: 'goal_met',
    title: 'Objetivo cumplido',
    description: 'Alcanza tu meta diaria',
    iconName: 'trophy-outline',
    color: colors.warning,
    check: (s) => s.goal?.met === true,
    progress: (s) => ({
      current: Math.min(s.goal?.done || 0, s.goal?.goal || 1),
      target: s.goal?.goal || 1,
    }),
  },
];

/**
 * Evalúa el catálogo contra el resumen de estadísticas.
 * @param {Object} stats - Resultado de getStats().
 * @returns {Array} Logros con campo `unlocked` y `progress` calculados.
 */
export const evaluateAchievements = (stats) => {
  return ACHIEVEMENTS.map((a) => ({
    ...a,
    unlocked: a.check(stats),
    progressValue: a.progress ? a.progress(stats) : null,
  }));
};

/**
 * Cuenta cuántos logros están desbloqueados.
 * @param {Array} evaluated - Resultado de evaluateAchievements().
 */
export const countUnlocked = (evaluated) =>
  evaluated.filter((a) => a.unlocked).length;
