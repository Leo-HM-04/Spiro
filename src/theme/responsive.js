/**
 * theme/responsive.js
 * Utilidades de responsividad para que Spiro se vea bien en pantallas
 * de distintos tamaños (teléfonos pequeños, grandes y, en el futuro, el
 * propio wearable). Todo el dimensionamiento de la app debería derivar
 * de estas funciones en lugar de usar números fijos.
 *
 * Idea central: el contenido vive dentro de un "marco wearable" circular.
 * Calculamos el lado de ese círculo (WATCH_SIZE) y escalamos tipografías
 * y espacios en proporción a él, tomando un diseño base de 320 px de lado.
 */

import { Dimensions, PixelRatio } from 'react-native';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

// Lado de referencia con el que se diseñaron las medidas originales.
const BASE_WATCH = 320;

/**
 * Tamaño del marco circular del reloj.
 * - Nunca más ancho que el 90% del ancho disponible.
 * - Nunca más alto que el 78% del alto (deja aire arriba/abajo).
 * - Acotado entre 240 y 380 px para que no se deforme en extremos.
 */
export const WATCH_SIZE = Math.round(
  Math.max(240, Math.min(SCREEN_W * 0.9, SCREEN_H * 0.78, 380))
);

// Factor de escala respecto al diseño base.
const RATIO = WATCH_SIZE / BASE_WATCH;

// Pantallas pequeñas: useful para reducir paddings o esconder adornos.
export const isSmallDevice = WATCH_SIZE < 290;

/**
 * Escala un tamaño (px del diseño base) al dispositivo actual y lo
 * redondea al píxel físico para evitar bordes borrosos.
 * @param {number} size
 * @returns {number}
 */
export const scale = (size) => {
  const scaled = size * RATIO;
  return Math.round(PixelRatio.roundToNearestPixel(scaled));
};

/**
 * Escala de tipografía más suave (no crece/decrece tan agresivo como
 * los espacios). `factor` controla cuánto influye el tamaño de pantalla.
 * @param {number} size
 * @param {number} [factor=0.5]
 * @returns {number}
 */
export const font = (size, factor = 0.5) => {
  const scaled = size + (size * RATIO - size) * factor;
  return Math.round(PixelRatio.roundToNearestPixel(scaled));
};

export const SCREEN = { width: SCREEN_W, height: SCREEN_H };
