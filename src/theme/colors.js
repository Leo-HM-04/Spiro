/**
 * theme/colors.js
 * Paleta de colores centralizada de Spiro.
 * Tema claro inspirado en la identidad de marca: tonos crema, verde salvia
 * y azul-verde suave que transmiten calma y bienestar.
 * Mantener los colores en un solo archivo facilita cambios de tema globales.
 */

export const colors = {
  // Fondos
  background: '#EEF4F0',       // Fondo principal crema-verdoso (sereno)
  backgroundAlt: '#F6FAF8',    // Variante un poco más clara para degradados
  surface: '#FFFFFF',          // Tarjetas y superficies elevadas
  surfaceMuted: '#E7EFEA',     // Superficies secundarias / chips inactivos
  border: '#D8E4DD',           // Bordes y separadores suaves

  // Texto
  textPrimary: '#2E4039',      // Verde profundo (alto contraste, no negro duro)
  textSecondary: '#62756D',    // Texto secundario
  textMuted: '#9BACA4',        // Texto terciario / placeholders

  // Acentos por modo de respiración (tonos de la marca)
  relax: '#5F93A6',            // Azul-verde   - Relajación
  energy: '#7FAE6A',           // Verde salvia - Energía
  sleep: '#7C95C2',            // Azul suave   - Sueño

  // Estados
  success: '#6FAE85',
  error: '#D08A8A',            // Rojo apagado, coherente con el tono suave
  warning: '#D9B36A',

  // Botones
  buttonPrimary: '#5F93A6',
  buttonText: '#FFFFFF',

  // Marco wearable
  bezel: '#DDE6E1',            // Bisel claro tipo aluminio
  bezelInner: '#C9D6CF',       // Línea interior del bisel
};

/**
 * Degradados de dos tonos por modo, usados en el círculo de respiración.
 * Cada par va de un tono claro (arriba) a uno más saturado (abajo).
 */
export const modeGradients = {
  relax: ['#7FB6C7', '#4E8294'],
  energy: ['#9CC487', '#6B9E58'],
  sleep: ['#9BB1DA', '#6A84B6'],
};
