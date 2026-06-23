/**
 * utils/audioManager.js
 * Pequeño singleton sobre expo-av para reproducir un sonido ambiental en
 * bucle durante las sesiones (o desde la biblioteca de sonidos).
 *
 * Diseño:
 *  - Solo suena UNA pista a la vez. Cambiar de pista descarga la anterior.
 *  - Es tolerante a fallos: si el archivo no existe o no es un MP3 válido
 *    (p. ej. el placeholder silencioso aún sin reemplazar), no rompe la app;
 *    devuelve un resultado { ok:false } para que la UI muestre una pista.
 */

import { Audio } from 'expo-av';
import { getSoundById, NONE_SOUND_ID } from './sounds';

let currentSound = null;     // Objeto Audio.Sound activo.
let currentId = NONE_SOUND_ID;
let audioModeReady = false;

/** Configura el modo de audio para permitir reproducción discreta. */
const ensureAudioMode = async () => {
  if (audioModeReady) return;
  try {
    await Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
      shouldDuckAndroid: true,
    });
    audioModeReady = true;
  } catch (error) {
    console.warn('No se pudo configurar el modo de audio:', error);
  }
};

/** Id de la pista que suena ahora mismo. */
export const getCurrentSoundId = () => currentId;

/**
 * Reproduce en bucle el sonido indicado. Si es 'none', detiene todo.
 * @param {string} id - Id del sonido (ver sounds.js).
 * @param {number} [volume=0.7] - Volumen 0..1.
 * @returns {Promise<{ok:boolean, reason?:string}>}
 */
export const playSound = async (id, volume = 0.7) => {
  // Silencio explícito.
  if (!id || id === NONE_SOUND_ID) {
    await stopSound();
    return { ok: true };
  }

  const sound = getSoundById(id);
  if (!sound || !sound.file) {
    await stopSound();
    return { ok: false, reason: 'no-file' };
  }

  await ensureAudioMode();

  // Si ya suena esa pista, solo ajusta el volumen.
  if (currentSound && currentId === id) {
    try {
      await currentSound.setVolumeAsync(volume);
      await currentSound.playAsync();
      return { ok: true };
    } catch {
      // Si falla, recreamos abajo.
    }
  }

  await stopSound();

  try {
    const { sound: instance } = await Audio.Sound.createAsync(
      sound.file,
      { isLooping: true, volume, shouldPlay: true }
    );
    currentSound = instance;
    currentId = id;
    return { ok: true };
  } catch (error) {
    // Archivo ausente o inválido (placeholder sin reemplazar todavía).
    console.warn(`No se pudo reproducir "${id}":`, error?.message || error);
    currentSound = null;
    currentId = NONE_SOUND_ID;
    return { ok: false, reason: 'invalid-file' };
  }
};

/** Ajusta el volumen de la pista activa (si la hay). */
export const setVolume = async (volume) => {
  if (currentSound) {
    try {
      await currentSound.setVolumeAsync(Math.max(0, Math.min(1, volume)));
    } catch (error) {
      console.warn('No se pudo ajustar el volumen:', error);
    }
  }
};

/** Detiene y libera la pista actual. */
export const stopSound = async () => {
  if (currentSound) {
    try {
      await currentSound.stopAsync();
      await currentSound.unloadAsync();
    } catch (error) {
      console.warn('No se pudo detener el sonido:', error);
    }
  }
  currentSound = null;
  currentId = NONE_SOUND_ID;
};
