/**
 * screens/SettingsScreen.js
 * Ajustes del usuario, guardados localmente:
 *   - Vibración háptica on/off.
 *   - Duración por defecto de las sesiones.
 *   - Objetivo diario de minutos.
 *   - Recordatorio diario (notificación local) con hora ajustable.
 *   - Sonido ambiental por defecto + activación.
 * Incluye una breve sección "Acerca de".
 */

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import WearableFrame from '../components/WearableFrame';
import { getSettings, saveSettings } from '../utils/storage';
import { SESSION_DURATIONS } from '../utils/breathingPatterns';
import { SOUNDS, NONE_OPTION } from '../utils/sounds';
import { scheduleDailyReminder, cancelReminders } from '../utils/notifications';
import { colors } from '../theme/colors';
import { scale, font } from '../theme/responsive';

const GOAL_OPTIONS = [
  { value: 3, label: '3 min' },
  { value: 5, label: '5 min' },
  { value: 10, label: '10 min' },
  { value: 15, label: '15 min' },
  { value: 20, label: '20 min' },
];

const pad = (n) => String(n).padStart(2, '0');

const SettingsScreen = () => {
  const [s, setS] = useState(null);

  useFocusEffect(
    useCallback(() => {
      getSettings().then(setS);
    }, [])
  );

  // Guarda parcialmente y actualiza el estado local de inmediato.
  const update = (partial) => {
    setS((prev) => ({ ...prev, ...partial }));
    saveSettings(partial);
  };

  const toggleReminder = async (value) => {
    update({ reminderEnabled: value });
    if (value) {
      const ok = await scheduleDailyReminder(s.reminderHour, s.reminderMinute);
      if (!ok) update({ reminderEnabled: false }); // permiso denegado
    } else {
      await cancelReminders();
    }
  };

  // Ajusta la hora/minuto del recordatorio y reprograma si está activo.
  const shiftTime = async (deltaH, deltaM) => {
    let hour = (s.reminderHour + deltaH + 24) % 24;
    let minute = (s.reminderMinute + deltaM + 60) % 60;
    update({ reminderHour: hour, reminderMinute: minute });
    if (s.reminderEnabled) await scheduleDailyReminder(hour, minute);
  };

  if (!s) {
    return (
      <WearableFrame>
        <View style={styles.container}>
          <Text style={styles.title}>Ajustes</Text>
        </View>
      </WearableFrame>
    );
  }

  const soundOptions = [NONE_OPTION, ...SOUNDS];

  return (
    <WearableFrame>
      <View style={styles.container}>
        <Text style={styles.title}>Ajustes</Text>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Vibración háptica */}
          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowLabel}>Vibración</Text>
              <Text style={styles.rowHint}>Guía háptica por fase</Text>
            </View>
            <Switch
              value={s.hapticsEnabled}
              onValueChange={(v) => update({ hapticsEnabled: v })}
              trackColor={{ false: colors.border, true: colors.relax }}
              thumbColor={'#FFFFFF'}
            />
          </View>

          {/* Objetivo diario */}
          <Text style={styles.sectionLabel}>Objetivo diario</Text>
          <View style={styles.chipsRow}>
            {GOAL_OPTIONS.map((opt) => {
              const active = opt.value === s.dailyGoalMinutes;
              return (
                <TouchableOpacity
                  key={opt.value}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => update({ dailyGoalMinutes: opt.value })}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Recordatorio diario */}
          <View style={[styles.row, { marginTop: scale(12) }]}>
            <View style={styles.rowText}>
              <Text style={styles.rowLabel}>Recordatorio diario</Text>
              <Text style={styles.rowHint}>Notificación para respirar</Text>
            </View>
            <Switch
              value={s.reminderEnabled}
              onValueChange={toggleReminder}
              trackColor={{ false: colors.border, true: colors.relax }}
              thumbColor={'#FFFFFF'}
            />
          </View>

          {s.reminderEnabled && (
            <View style={styles.timeRow}>
              <TimeStepper
                value={pad(s.reminderHour)}
                onUp={() => shiftTime(1, 0)}
                onDown={() => shiftTime(-1, 0)}
              />
              <Text style={styles.colon}>:</Text>
              <TimeStepper
                value={pad(s.reminderMinute)}
                onUp={() => shiftTime(0, 5)}
                onDown={() => shiftTime(0, -5)}
              />
            </View>
          )}

          {/* Duración por defecto */}
          <Text style={styles.sectionLabel}>Duración por defecto</Text>
          <View style={styles.chipsRow}>
            {SESSION_DURATIONS.map((opt) => {
              const active = opt.value === s.defaultDuration;
              return (
                <TouchableOpacity
                  key={opt.value}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => update({ defaultDuration: opt.value })}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Sonido ambiental */}
          <View style={[styles.row, { marginTop: scale(12) }]}>
            <View style={styles.rowText}>
              <Text style={styles.rowLabel}>Sonido en sesión</Text>
              <Text style={styles.rowHint}>Reproducir ambiente al respirar</Text>
            </View>
            <Switch
              value={s.soundEnabled}
              onValueChange={(v) => update({ soundEnabled: v })}
              trackColor={{ false: colors.border, true: colors.relax }}
              thumbColor={'#FFFFFF'}
            />
          </View>

          <Text style={styles.sectionLabel}>Sonido por defecto</Text>
          <View style={styles.chipsRow}>
            {soundOptions.map((opt) => {
              const active = opt.id === s.defaultSoundId;
              return (
                <TouchableOpacity
                  key={opt.id}
                  style={[styles.soundChip, active && styles.chipActive]}
                  onPress={() => update({ defaultSoundId: opt.id })}
                >
                  <Ionicons
                    name={opt.iconName}
                    size={scale(11)}
                    color={active ? '#FFFFFF' : opt.color}
                  />
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {opt.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Acerca de */}
          <Text style={styles.sectionLabel}>Acerca de</Text>
          <View style={styles.aboutBox}>
            <Text style={styles.aboutTitle}>Spiro</Text>
            <Text style={styles.aboutText}>Guía de respiración · v1.1.0</Text>
            <Text style={styles.aboutText}>Datos guardados solo en tu dispositivo</Text>
          </View>
        </ScrollView>
      </View>
    </WearableFrame>
  );
};

// Pequeño selector de número con flechas arriba/abajo.
const TimeStepper = ({ value, onUp, onDown }) => (
  <View style={styles.stepper}>
    <TouchableOpacity onPress={onUp} hitSlop={{ top: 6, bottom: 2, left: 8, right: 8 }}>
      <Ionicons name="chevron-up" size={scale(16)} color={colors.relax} />
    </TouchableOpacity>
    <Text style={styles.stepperValue}>{value}</Text>
    <TouchableOpacity onPress={onDown} hitSlop={{ top: 2, bottom: 6, left: 8, right: 8 }}>
      <Ionicons name="chevron-down" size={scale(16)} color={colors.relax} />
    </TouchableOpacity>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    paddingTop: scale(22),
    paddingBottom: scale(12),
    width: '100%',
  },
  title: {
    fontSize: font(18),
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: scale(6),
  },
  scroll: { width: '100%' },
  scrollContent: { alignItems: 'center', paddingVertical: scale(4) },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: scale(14),
    paddingVertical: scale(8),
    paddingHorizontal: scale(12),
    width: '88%',
    shadowColor: '#2E4039',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  rowText: { flex: 1 },
  rowLabel: {
    fontSize: font(13),
    fontWeight: '600',
    color: colors.textPrimary,
  },
  rowHint: {
    fontSize: font(9),
    color: colors.textSecondary,
    marginTop: scale(1),
  },
  sectionLabel: {
    alignSelf: 'flex-start',
    marginLeft: '6%',
    fontSize: font(10),
    color: colors.textMuted,
    fontWeight: '600',
    marginTop: scale(12),
    marginBottom: scale(5),
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: scale(6),
    paddingHorizontal: scale(8),
  },
  chip: {
    paddingVertical: scale(5),
    paddingHorizontal: scale(12),
    borderRadius: scale(12),
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  soundChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(4),
    paddingVertical: scale(5),
    paddingHorizontal: scale(10),
    borderRadius: scale(12),
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipActive: {
    backgroundColor: colors.relax,
    borderColor: colors.relax,
  },
  chipText: {
    fontSize: font(11),
    color: colors.textSecondary,
    fontWeight: '500',
  },
  chipTextActive: { color: colors.buttonText },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: scale(6),
    marginTop: scale(8),
  },
  stepper: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: scale(12),
    paddingVertical: scale(4),
    paddingHorizontal: scale(14),
    shadowColor: '#2E4039',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  stepperValue: {
    fontSize: font(20),
    fontWeight: '700',
    color: colors.textPrimary,
    marginVertical: scale(1),
  },
  colon: {
    fontSize: font(20),
    fontWeight: '700',
    color: colors.textPrimary,
  },
  aboutBox: {
    backgroundColor: colors.surface,
    borderRadius: scale(14),
    paddingVertical: scale(10),
    paddingHorizontal: scale(14),
    width: '88%',
    alignItems: 'center',
    shadowColor: '#2E4039',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  aboutTitle: {
    fontSize: font(15),
    fontWeight: '700',
    color: colors.textPrimary,
  },
  aboutText: {
    fontSize: font(9),
    color: colors.textSecondary,
    marginTop: scale(2),
    textAlign: 'center',
  },
});

export default SettingsScreen;
