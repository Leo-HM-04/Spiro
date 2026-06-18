/**
 * utils/breathingPatterns.js
 * Define los patrones de respiración para cada modo de la aplicación.
 * Cada patrón especifica los segundos de cada fase del ciclo.
 *
 * Estos patrones están basados en técnicas reconocidas de respiración:
 *  - Relajación: 4-7-8 (Dr. Andrew Weil) para reducir el estrés.
 *  - Energía:    Respiración rápida (tipo Bhastrika simplificada) para activarte.
 *  - Sueño:      Box breathing 4-4-4-4 (usado por Navy SEALs) para conciliar el sueño.
 */

import { colors, modeGradients } from '../theme/colors';

export const BREATHING_MODES = {
  relax: {
    id: 'relax',
    name: 'Relajación',
    description: 'Técnica 4-7-8 para reducir el estrés',
    color: colors.relax,
    gradient: modeGradients.relax,
    icon: '🌊',
    pattern: {
      inhale: 4,           // segundos inhalando
      hold: 7,             // segundos reteniendo (pulmones llenos)
      exhale: 8,           // segundos exhalando
      holdAfterExhale: 0,  // sin retención final
    },
  },
  energy: {
    id: 'energy',
    name: 'Energía',
    description: 'Respiración rápida para activarte',
    color: colors.energy,
    gradient: modeGradients.energy,
    icon: '⚡',
    pattern: {
      inhale: 2,
      hold: 0,
      exhale: 2,
      holdAfterExhale: 0,
    },
  },
  sleep: {
    id: 'sleep',
    name: 'Sueño',
    description: 'Box breathing 4-4-4-4 para dormir',
    color: colors.sleep,
    gradient: modeGradients.sleep,
    icon: '🌙',
    pattern: {
      inhale: 4,
      hold: 4,             // retención con pulmones llenos
      exhale: 4,
      holdAfterExhale: 4,  // retención con pulmones vacíos (cierra el "box")
    },
  },
};

// Orden canónico de las fases dentro de un ciclo.
const PHASE_ORDER = ['inhale', 'hold', 'exhale', 'holdAfterExhale'];

// Etiquetas legibles que se muestran al usuario por cada fase.
export const PHASE_LABELS = {
  inhale: 'Inhala',
  hold: 'Retén',
  exhale: 'Exhala',
  holdAfterExhale: 'Retén',
};

/**
 * Devuelve la secuencia de fases activas de un patrón (omite las que duran 0s).
 * Esto permite que cada modo tenga 3 o 4 fases sin tocar la lógica de la pantalla.
 * @param {Object} pattern - Patrón con segundos por fase.
 * @returns {string[]} Lista ordenada de fases con duración mayor a 0.
 */
export const getPhaseSequence = (pattern) => {
  return PHASE_ORDER.filter((phase) => (pattern[phase] || 0) > 0);
};

/**
 * Devuelve la duración total de un ciclo de respiración en segundos.
 * @param {Object} pattern - Patrón con segundos por fase.
 * @returns {number} Duración total del ciclo.
 */
export const getCycleDuration = (pattern) => {
  return PHASE_ORDER.reduce((total, phase) => total + (pattern[phase] || 0), 0);
};

/**
 * Opciones de duración total de la sesión que el usuario puede elegir.
 * value en segundos, label para mostrar.
 */
export const SESSION_DURATIONS = [
  { value: 60, label: '1 min' },
  { value: 120, label: '2 min' },
  { value: 180, label: '3 min' },
  { value: 300, label: '5 min' },
];
