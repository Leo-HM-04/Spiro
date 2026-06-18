/**
 * screens/BreathingScreen.js
 * Pantalla donde se ejecuta el ejercicio de respiración.
 * Maneja:
 *   - Selección de duración de la sesión (1/2/3/5 min).
 *   - Cuenta regresiva de preparación ("Prepárate 3-2-1").
 *   - Secuencia de fases (inhalar, retener, exhalar, retener) según el modo.
 *   - Animación del círculo y anillo de progreso (via BreathingCircle).
 *   - Vibración háptica sincronizada (respetando los ajustes del usuario).
 *   - Pausar / reanudar / detener.
 *   - Guardado de la sesión al finalizar.
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import WearableFrame from '../components/WearableFrame';
import BreathingCircle from '../components/BreathingCircle';
import { saveSession, getSettings } from '../utils/storage';
import {
  getPhaseSequence,
  PHASE_LABELS,
  SESSION_DURATIONS,
} from '../utils/breathingPatterns';
import { colors } from '../theme/colors';

const BreathingScreen = ({ route, navigation }) => {
  const { mode } = route.params;
  const pattern = mode.pattern;

  // Secuencia de fases activas de este modo (3 o 4 fases).
  const phaseSequence = useRef(getPhaseSequence(pattern)).current;

  // Estado de la pantalla: 'ready' | 'prepare' | 'running' | 'paused'.
  const [status, setStatus] = useState('ready');
  const [phase, setPhase] = useState(phaseSequence[0]);
  const [selectedDuration, setSelectedDuration] = useState(60);
  const [remainingTime, setRemainingTime] = useState(60);
  const [cyclesCompleted, setCyclesCompleted] = useState(0);
  const [prepareCount, setPrepareCount] = useState(3);
  const [hapticsEnabled, setHapticsEnabled] = useState(true);

  // Refs para temporizadores y para leer valores actualizados en callbacks.
  const sessionTimerRef = useRef(null);
  const phaseTimeoutRef = useRef(null);
  const prepareTimerRef = useRef(null);
  const phaseIndexRef = useRef(0);
  const remainingRef = useRef(60);
  const cyclesRef = useRef(0);

  // Cargamos los ajustes del usuario al entrar (háptica y duración por defecto).
  useEffect(() => {
    getSettings().then((settings) => {
      setHapticsEnabled(settings.hapticsEnabled);
      setSelectedDuration(settings.defaultDuration);
      setRemainingTime(settings.defaultDuration);
      remainingRef.current = settings.defaultDuration;
    });
  }, []);

  /**
   * Vibra de forma segura solo si los ajustes lo permiten.
   */
  const vibrate = (kind) => {
    if (!hapticsEnabled) return;
    try {
      if (kind === 'inhale') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      } else if (kind === 'exhale') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } else if (kind === 'success') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (error) {
      // Si el dispositivo no soporta vibración háptica seguimos sin fallar.
      console.warn('Vibración no disponible:', error);
    }
  };

  /**
   * Ejecuta una fase del ciclo y programa la siguiente de forma recursiva.
   * @param {number} index - Índice dentro de phaseSequence.
   */
  const runPhase = (index) => {
    const currentPhase = phaseSequence[index];
    setPhase(currentPhase);
    phaseIndexRef.current = index;

    // Vibración distinta al inhalar y exhalar.
    if (currentPhase === 'inhale') vibrate('inhale');
    else if (currentPhase === 'exhale') vibrate('exhale');

    const durationMs = pattern[currentPhase] * 1000;

    phaseTimeoutRef.current = setTimeout(() => {
      const next = (index + 1) % phaseSequence.length;
      // Al volver al inicio de la secuencia, completamos un ciclo.
      if (next === 0) {
        cyclesRef.current += 1;
        setCyclesCompleted(cyclesRef.current);
      }
      runPhase(next);
    }, durationMs);
  };

  /**
   * Arranca el temporizador principal de la sesión (cuenta regresiva total).
   */
  const startSessionTimer = () => {
    sessionTimerRef.current = setInterval(() => {
      setRemainingTime((prev) => {
        const next = prev - 1;
        remainingRef.current = next;
        if (next <= 0) {
          handleFinish(true); // La sesión terminó por sí sola.
          return 0;
        }
        return next;
      });
    }, 1000);
  };

  /**
   * Inicia la cuenta regresiva de preparación antes de respirar.
   */
  const handleStart = () => {
    setStatus('prepare');
    setPrepareCount(3);

    prepareTimerRef.current = setInterval(() => {
      setPrepareCount((prev) => {
        if (prev <= 1) {
          clearInterval(prepareTimerRef.current);
          beginBreathing();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  /**
   * Comienza efectivamente el ejercicio tras la preparación.
   */
  const beginBreathing = () => {
    setStatus('running');
    setRemainingTime(selectedDuration);
    remainingRef.current = selectedDuration;
    setCyclesCompleted(0);
    cyclesRef.current = 0;
    startSessionTimer();
    runPhase(0);
  };

  /**
   * Pausa la sesión: detiene temporizadores pero conserva el progreso.
   */
  const handlePause = () => {
    clearTimers();
    setStatus('paused');
  };

  /**
   * Reanuda la sesión retomando la fase actual desde su inicio.
   */
  const handleResume = () => {
    setStatus('running');
    startSessionTimer();
    runPhase(phaseIndexRef.current);
  };

  /**
   * Detiene la sesión manualmente y ofrece guardar el progreso parcial.
   */
  const handleStop = () => {
    clearTimers();
    const wasRunning = status === 'running' || status === 'paused';
    setStatus('paused');

    if (!wasRunning) {
      navigation.goBack();
      return;
    }

    Alert.alert(
      'Sesión detenida',
      '¿Deseas guardar el progreso parcial?',
      [
        { text: 'No guardar', style: 'cancel', onPress: () => navigation.goBack() },
        { text: 'Guardar', onPress: () => handleFinish(false) },
      ]
    );
  };

  /**
   * Finaliza la sesión y la guarda en el historial.
   * @param {boolean} completed - true si la sesión terminó por sí sola.
   */
  const handleFinish = async (completed) => {
    clearTimers();
    setStatus('ready');

    const durationCompleted = completed
      ? selectedDuration
      : selectedDuration - remainingRef.current;

    const success = await saveSession({
      mode: mode.name,
      modeId: mode.id,
      duration: durationCompleted,
      cycles: cyclesRef.current,
      completed,
    });

    if (success) {
      vibrate('success');
      const minutes = Math.floor(durationCompleted / 60);
      const seconds = durationCompleted % 60;
      const durationText =
        minutes > 0 ? `${minutes} min ${seconds}s` : `${seconds}s`;

      Alert.alert(
        completed ? '¡Sesión completada! 🌿' : 'Sesión guardada',
        `Duración: ${durationText}\nCiclos: ${cyclesRef.current}`,
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } else {
      Alert.alert(
        'Error al guardar',
        'No se pudo guardar la sesión. Inténtalo de nuevo.',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    }
  };

  /**
   * Limpia todos los temporizadores activos.
   */
  const clearTimers = () => {
    if (sessionTimerRef.current) clearInterval(sessionTimerRef.current);
    if (phaseTimeoutRef.current) clearTimeout(phaseTimeoutRef.current);
    if (prepareTimerRef.current) clearInterval(prepareTimerRef.current);
  };

  // Limpieza al desmontar para evitar fugas de memoria.
  useEffect(() => {
    return () => clearTimers();
  }, []);

  /**
   * Texto central del círculo según el estado.
   */
  const getCircleLabel = () => {
    if (status === 'ready') return 'Listo';
    if (status === 'prepare') return String(prepareCount);
    if (status === 'paused') return 'Pausa';
    return PHASE_LABELS[phase];
  };

  /**
   * Formatea segundos restantes como m:ss (o solo segundos si <1 min).
   */
  const formatTime = (totalSeconds) => {
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return m > 0 ? `${m}:${String(s).padStart(2, '0')}` : `${s}s`;
  };

  const isIdle = status === 'ready';

  return (
    <WearableFrame>
      <View style={styles.container}>
        <Text style={[styles.modeName, { color: mode.color }]}>{mode.name}</Text>

        <BreathingCircle
          phase={phase}
          duration={(pattern[phase] || 1) * 1000}
          gradient={mode.gradient}
          color={mode.color}
          label={getCircleLabel()}
          running={status === 'running'}
        />

        {/* --- Estado inicial: elegir duración e iniciar --- */}
        {isIdle ? (
          <View style={styles.readyArea}>
            <Text style={styles.durationLabel}>Duración</Text>
            <View style={styles.chipsRow}>
              {SESSION_DURATIONS.map((opt) => {
                const active = opt.value === selectedDuration;
                return (
                  <TouchableOpacity
                    key={opt.value}
                    style={[
                      styles.chip,
                      active && { backgroundColor: mode.color, borderColor: mode.color },
                    ]}
                    onPress={() => {
                      setSelectedDuration(opt.value);
                      setRemainingTime(opt.value);
                      remainingRef.current = opt.value;
                    }}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        active && styles.chipTextActive,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              style={[styles.button, { backgroundColor: mode.color }]}
              onPress={handleStart}
            >
              <Text style={styles.buttonText}>Iniciar</Text>
            </TouchableOpacity>
          </View>
        ) : (
          /* --- Sesión en curso / pausada / preparando --- */
          <View style={styles.runningArea}>
            <View style={styles.bottomInfo}>
              <Text style={styles.time}>{formatTime(remainingTime)}</Text>
              <Text style={styles.cycles}>Ciclos: {cyclesCompleted}</Text>
            </View>

            <View style={styles.controlsRow}>
              {status === 'running' && (
                <TouchableOpacity
                  style={[styles.controlButton, { borderColor: mode.color }]}
                  onPress={handlePause}
                >
                  <Text style={[styles.controlText, { color: mode.color }]}>
                    Pausar
                  </Text>
                </TouchableOpacity>
              )}
              {status === 'paused' && (
                <TouchableOpacity
                  style={[styles.controlButton, { borderColor: mode.color }]}
                  onPress={handleResume}
                >
                  <Text style={[styles.controlText, { color: mode.color }]}>
                    Reanudar
                  </Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={[styles.controlButton, styles.stopButton]}
                onPress={handleStop}
              >
                <Text style={[styles.controlText, { color: colors.error }]}>
                  Detener
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </WearableFrame>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 22,
    width: '100%',
  },
  modeName: {
    fontSize: 16,
    fontWeight: '600',
  },
  readyArea: {
    alignItems: 'center',
    width: '100%',
  },
  durationLabel: {
    fontSize: 10,
    color: colors.textSecondary,
    marginBottom: 5,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 12,
  },
  chip: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipText: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  chipTextActive: {
    color: colors.buttonText,
  },
  button: {
    paddingVertical: 9,
    paddingHorizontal: 34,
    borderRadius: 20,
  },
  buttonText: {
    color: colors.buttonText,
    fontSize: 15,
    fontWeight: '600',
  },
  runningArea: {
    alignItems: 'center',
    width: '100%',
  },
  bottomInfo: {
    alignItems: 'center',
    marginBottom: 10,
  },
  time: {
    fontSize: 20,
    color: colors.textPrimary,
    fontWeight: '700',
  },
  cycles: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  controlsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  controlButton: {
    paddingVertical: 7,
    paddingHorizontal: 18,
    borderRadius: 18,
    borderWidth: 1.5,
  },
  stopButton: {
    borderColor: colors.error,
  },
  controlText: {
    fontSize: 13,
    fontWeight: '600',
  },
});

export default BreathingScreen;
