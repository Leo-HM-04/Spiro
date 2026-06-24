/**
 * screens/BreathingScreen.js
 * Pantalla donde se ejecuta el ejercicio de respiración.
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import WearableFrame from '../components/WearableFrame';
import BreathingCircle from '../components/BreathingCircle';
import { saveSession, getSettings } from '../utils/storage';
import { playSound, stopSound } from '../utils/audioManager';
import { getSoundById } from '../utils/sounds';
import {
  getPhaseSequence,
  PHASE_LABELS,
  SESSION_DURATIONS,
} from '../utils/breathingPatterns';
import { colors } from '../theme/colors';

const BreathingScreen = ({ route, navigation }) => {
  const { mode } = route.params;
  const pattern = mode.pattern;

  const phaseSequence = useRef(getPhaseSequence(pattern)).current;

  const [status, setStatus] = useState('ready');
  const [phase, setPhase] = useState(phaseSequence[0]);
  const [selectedDuration, setSelectedDuration] = useState(60);
  const [remainingTime, setRemainingTime] = useState(60);
  const [cyclesCompleted, setCyclesCompleted] = useState(0);
  const [prepareCount, setPrepareCount] = useState(3);
  const [hapticsEnabled, setHapticsEnabled] = useState(true);

  // Sonido ambiental para esta sesión.
  const [soundOn, setSoundOn] = useState(true);
  const [soundId, setSoundId] = useState('none');
  const [soundVolume, setSoundVolume] = useState(0.7);

  const sessionTimerRef = useRef(null);
  const phaseTimeoutRef = useRef(null);
  const prepareTimerRef = useRef(null);
  const phaseIndexRef = useRef(0);
  const remainingRef = useRef(60);
  const cyclesRef = useRef(0);

  useEffect(() => {
    getSettings().then((settings) => {
      setHapticsEnabled(settings.hapticsEnabled);
      setSelectedDuration(settings.defaultDuration);
      setRemainingTime(settings.defaultDuration);
      remainingRef.current = settings.defaultDuration;
      setSoundId(settings.defaultSoundId);
      setSoundOn(settings.soundEnabled && settings.defaultSoundId !== 'none');
      setSoundVolume(settings.soundVolume);
    });
  }, []);

  // Inicia el sonido ambiental si está activo y hay una pista elegida.
  const startAmbient = () => {
    if (soundOn && soundId && soundId !== 'none') {
      playSound(soundId, soundVolume);
    }
  };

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
      console.warn('Vibracion no disponible:', error);
    }
  };

  const runPhase = (index) => {
    const currentPhase = phaseSequence[index];
    setPhase(currentPhase);
    phaseIndexRef.current = index;

    if (currentPhase === 'inhale') vibrate('inhale');
    else if (currentPhase === 'exhale') vibrate('exhale');

    const durationMs = pattern[currentPhase] * 1000;

    phaseTimeoutRef.current = setTimeout(() => {
      const next = (index + 1) % phaseSequence.length;
      if (next === 0) {
        cyclesRef.current += 1;
        setCyclesCompleted(cyclesRef.current);
      }
      runPhase(next);
    }, durationMs);
  };

  const startSessionTimer = () => {
    sessionTimerRef.current = setInterval(() => {
      setRemainingTime((prev) => {
        const next = prev - 1;
        remainingRef.current = next;
        if (next <= 0) {
          handleFinish(true);
          return 0;
        }
        return next;
      });
    }, 1000);
  };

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

  const beginBreathing = () => {
    setStatus('running');
    setRemainingTime(selectedDuration);
    remainingRef.current = selectedDuration;
    setCyclesCompleted(0);
    cyclesRef.current = 0;
    startAmbient();
    startSessionTimer();
    runPhase(0);
  };

  const handlePause = () => {
    clearTimers();
    setStatus('paused');
  };

  const handleResume = () => {
    setStatus('running');
    startSessionTimer();
    runPhase(phaseIndexRef.current);
  };

  const handleStop = () => {
    clearTimers();
    stopSound();
    const wasActive = status === 'running' || status === 'paused';
    setStatus('ready');

    if (!wasActive) {
      navigation.goBack();
      return;
    }

    Alert.alert(
      'Sesion detenida',
      'Guardar el progreso parcial?',
      [
        { text: 'No guardar', style: 'cancel', onPress: () => navigation.goBack() },
        { text: 'Guardar', onPress: () => handleFinish(false) },
      ]
    );
  };

  const handleFinish = async (completed) => {
    clearTimers();
    stopSound();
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
      const durationText = minutes > 0 ? `${minutes} min ${seconds}s` : `${seconds}s`;

      Alert.alert(
        completed ? 'Sesion completada' : 'Sesion guardada',
        `Duracion: ${durationText}\nCiclos: ${cyclesRef.current}`,
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } else {
      Alert.alert(
        'Error al guardar',
        'No se pudo guardar la sesion.',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    }
  };

  const clearTimers = () => {
    if (sessionTimerRef.current) clearInterval(sessionTimerRef.current);
    if (phaseTimeoutRef.current) clearTimeout(phaseTimeoutRef.current);
    if (prepareTimerRef.current) clearInterval(prepareTimerRef.current);
  };

  useEffect(() => {
    return () => {
      clearTimers();
      stopSound();
    };
  }, []);

  // Activa/desactiva el sonido durante la sesión en curso.
  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    if (next && soundId !== 'none') {
      if (status === 'running') playSound(soundId, soundVolume);
    } else {
      stopSound();
    }
  };

  const getCircleLabel = () => {
    if (status === 'ready') return 'Listo';
    if (status === 'prepare') return String(prepareCount);
    if (status === 'paused') return 'Pausa';
    return PHASE_LABELS[phase];
  };

  const formatTime = (totalSeconds) => {
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return m > 0 ? `${m}:${String(s).padStart(2, '0')}` : `${s}s`;
  };

  const isIdle = status === 'ready';

  return (
    <WearableFrame>
      {/* justifyContent: 'center' mantiene todo centrado dentro del circulo */}
      <View style={styles.container}>
        <Text style={[styles.modeName, { color: mode.color }]}>{mode.name}</Text>

        <View style={styles.circleWrapper}>
          <BreathingCircle
            phase={phase}
            duration={(pattern[phase] || 1) * 1000}
            gradient={mode.gradient}
            color={mode.color}
            label={getCircleLabel()}
            running={status === 'running'}
          />
        </View>

        {isIdle ? (
          <View style={styles.readyArea}>
            <Text style={styles.durationLabel}>Duracion de sesion</Text>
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
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity style={styles.soundToggle} onPress={toggleSound}>
              <Ionicons
                name={soundOn && soundId !== 'none' ? 'volume-high' : 'volume-mute'}
                size={13}
                color={soundOn && soundId !== 'none' ? mode.color : colors.textMuted}
              />
              <Text style={styles.soundToggleText}>
                {soundId === 'none'
                  ? 'Sin sonido'
                  : soundOn
                  ? getSoundById(soundId).name
                  : 'Sonido en pausa'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.startButton, { backgroundColor: mode.color }]}
              onPress={handleStart}
            >
              <Text style={styles.startButtonText}>Iniciar</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.runningArea}>
            <Text style={styles.time}>{formatTime(remainingTime)}</Text>
            <Text style={styles.cycles}>Ciclos: {cyclesCompleted}</Text>

            <View style={styles.controlsRow}>
              {status === 'running' && (
                <TouchableOpacity
                  style={[styles.controlButton, { borderColor: mode.color }]}
                  onPress={handlePause}
                >
                  <Text style={[styles.controlText, { color: mode.color }]}>Pausar</Text>
                </TouchableOpacity>
              )}
              {status === 'paused' && (
                <TouchableOpacity
                  style={[styles.controlButton, { borderColor: mode.color }]}
                  onPress={handleResume}
                >
                  <Text style={[styles.controlText, { color: mode.color }]}>Reanudar</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={[styles.controlButton, { borderColor: colors.error }]}
                onPress={handleStop}
              >
                <Text style={[styles.controlText, { color: colors.error }]}>Detener</Text>
              </TouchableOpacity>
              {soundId !== 'none' && (
                <TouchableOpacity
                  style={[styles.iconControl, { borderColor: mode.color }]}
                  onPress={toggleSound}
                >
                  <Ionicons
                    name={soundOn ? 'volume-high' : 'volume-mute'}
                    size={15}
                    color={mode.color}
                  />
                </TouchableOpacity>
              )}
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
    // center mantiene todo el contenido en la zona segura del circulo
    justifyContent: 'center',
    paddingVertical: 10,
    width: '100%',
  },
  modeName: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 6,
  },
  circleWrapper: {
    marginBottom: 8,
  },
  readyArea: {
    alignItems: 'center',
    width: '100%',
  },
  durationLabel: {
    fontSize: 10,
    color: colors.textSecondary,
    marginBottom: 6,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 5,
    marginBottom: 10,
  },
  chip: {
    paddingVertical: 4,
    paddingHorizontal: 9,
    borderRadius: 10,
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
    color: '#FFFFFF',
  },
  soundToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: colors.surfaceMuted,
    marginBottom: 10,
  },
  soundToggleText: {
    fontSize: 10,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  iconControl: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  startButton: {
    paddingVertical: 9,
    paddingHorizontal: 36,
    borderRadius: 20,
  },
  startButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  runningArea: {
    alignItems: 'center',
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
    marginBottom: 8,
  },
  controlsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  controlButton: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1.5,
  },
  controlText: {
    fontSize: 12,
    fontWeight: '600',
  },
});

export default BreathingScreen;
