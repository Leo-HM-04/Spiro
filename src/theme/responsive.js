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

/* ------------------------------------------------------------------ */
/* Geometría del "área segura" circular                                */
/* ------------------------------------------------------------------ */
/*
 * Dentro de un círculo, el ancho disponible se reduce cerca del borde
 * superior e inferior. Para que el contenido NUNCA toque la curva,
 * restringimos todo a una columna centrada (CONTENT_W) y dejamos un
 * margen vertical (EDGE_PAD_V) que mantiene cabecera y pie lejos del borde.
 */

// Grosor del bisel y del anillo interior del marco (deben coincidir con WearableFrame).
export const BEZEL_PAD = scale(6);
export const RING_PAD = scale(4);

// Diámetro real de la "pantalla" circular (zona dibujable).
export const SCREEN_D = WATCH_SIZE - 2 * (BEZEL_PAD + RING_PAD);

// Ancho de la columna de contenido: ~80% del diámetro mantiene las tarjetas
// dentro de la curva en casi toda la altura central del círculo.
export const CONTENT_W = Math.round(SCREEN_D * 0.8);

// Margen vertical para que la cabecera/pie no se recorten arriba/abajo.
export const EDGE_PAD_V = Math.round(SCREEN_D * 0.09);

// Radio de la pantalla, por si algún cálculo lo necesita.
export const SCREEN_R = SCREEN_D / 2;

export const SCREEN = { width: SCREEN_W, height: SCREEN_H };
