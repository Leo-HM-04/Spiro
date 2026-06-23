/**
 * utils/sounds.js
 * Catálogo de sonidos ambientales para acompañar las sesiones de respiración.
 *
 * Cómo funciona el "trae tu propia música":
 *  - Cada sonido apunta a un archivo en assets/sounds/<id>.mp3.
 *  - El repo incluye placeholders silenciosos para que la app compile YA.
 *  - Para escuchar música real, descarga pistas libres de derechos y
 *    renómbralas EXACTAMENTE como el archivo correspondiente
 *    (p. ej. lluvia → assets/sounds/rain.mp3). No cambies el nombre del id.
 *  - Recomendaciones de descarga: ver assets/sounds/README.md
 *
 * Importante (Metro/Expo): los require() deben ser estáticos (string literal),
 * por eso cada archivo se enlaza explícitamente aquí.
 */

import { colors } from '../theme/colors';

// 'none' es un caso especial: silencio total (no carga ningún archivo).
export const NONE_SOUND_ID = 'none';

export const SOUNDS = [
  {
    id: 'rain',
    name: 'Lluvia',
    description: 'Lluvia suave y constante',
    iconName: 'rainy-outline',
    color: colors.relax,
    file: require('../../assets/sounds/rain.mp3'),
  },
  {
    id: 'ocean',
    name: 'Olas del mar',
    description: 'Vaivén tranquilo del océano',
    iconName: 'water-outline',
    color: '#4E8294',
    file: require('../../assets/sounds/ocean.mp3'),
  },
  {
    id: 'forest',
    name: 'Bosque',
    description: 'Pájaros y hojas al viento',
    iconName: 'leaf-outline',
    color: colors.energy,
    file: require('../../assets/sounds/forest.mp3'),
  },
  {
    id: 'fire',
    name: 'Fogata',
    description: 'Crepitar cálido del fuego',
    iconName: 'flame-outline',
    color: colors.warning,
    file: require('../../assets/sounds/fire.mp3'),
  },
  {
    id: 'piano',
    name: 'Piano suave',
    description: 'Melodía lenta para relajar',
    iconName: 'musical-notes-outline',
    color: colors.sleep,
    file: require('../../assets/sounds/piano.mp3'),
  },
  {
    id: 'bowls',
    name: 'Cuencos tibetanos',
    description: 'Resonancias para meditar',
    iconName: 'ellipse-outline',
    color: '#8E7CC3',
    file: require('../../assets/sounds/bowls.mp3'),
  },
];

/** Opción "Ninguno" para listas de selección. */
export const NONE_OPTION = {
  id: NONE_SOUND_ID,
  name: 'Ninguno',
  description: 'Sin sonido ambiental',
  iconName: 'volume-mute-outline',
  color: colors.textMuted,
  file: null,
};

/** Busca un sonido por id (devuelve la opción "Ninguno" si no existe). */
export const getSoundById = (id) =>
  SOUNDS.find((s) => s.id === id) || NONE_OPTION;
