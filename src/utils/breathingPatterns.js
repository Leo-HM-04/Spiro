/**
 * utils/breathingPatterns.js
 * Define los patrones de respiración para cada modo de la aplicación.
 *
 * Técnicas utilizadas:
 *  - Relajación: 4-7-8 (Dr. Andrew Weil) para reducir el estrés.
 *  - Energía:    Respiración rápida (tipo Bhastrika simplificada).
 *  - Sueño:      Box breathing 4-4-4-4 para conciliar el sueño.
 */

import { colors, modeGradients } from '../theme/colors';

export const BREATHING_MODES = {
  relax: {
    id: 'relax',
    name: 'Relajación',
    description: 'Técnica 4-7-8 para reducir el estrés',
    color: colors.relax,
    gradient: modeGradients.relax,
    iconName: 'water-outline',
    pattern: {
      inhale: 4,
      hold: 7,
      exhale: 8,
      holdAfterExhale: 0,
    },
  },
  energy: {
    id: 'energy',
    name: 'Energía',
    description: 'Respiración rápida para activarte',
    color: colors.energy,
    gradient: modeGradients.energy,
    iconName: 'flash-outline',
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
    iconName: 'moon-outline',
    pattern: {
      inhale: 4,
      hold: 4,
      exhale: 4,
      holdAfterExhale: 4,
    },
  },
};

const PHASE_ORDER = ['inhale', 'hold', 'exhale', 'holdAfterExhale'];

export const PHASE_LABELS = {
  inhale: 'Inhala',
  hold: 'Retén',
  exhale: 'Exhala',
  holdAfterExhale: 'Retén',
};

export const getPhaseSequence = (pattern) => {
  return PHASE_ORDER.filter((phase) => (pattern[phase] || 0) > 0);
};

export const getCycleDuration = (pattern) => {
  return PHASE_ORDER.reduce((total, phase) => total + (pattern[phase] || 0), 0);
};

export const SESSION_DURATIONS = [
  { value: 60, label: '1 min' },
  { value: 120, label: '2 min' },
  { value: 180, label: '3 min' },
  { value: 300, label: '5 min' },
];
