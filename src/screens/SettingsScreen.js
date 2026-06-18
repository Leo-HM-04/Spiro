/**
 * screens/SettingsScreen.js
 * Ajustes del usuario, guardados localmente:
 *   - Vibración háptica on/off.
 *   - Duración por defecto de las sesiones.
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
import { useFocusEffect } from '@react-navigation/native';
import WearableFrame from '../components/WearableFrame';
import { getSettings, saveSettings } from '../utils/storage';
import { SESSION_DURATIONS } from '../utils/breathingPatterns';
import { colors } from '../theme/colors';

const SettingsScreen = () => {
  const [hapticsEnabled, setHapticsEnabled] = useState(true);
  const [defaultDuration, setDefaultDuration] = useState(60);

  // Cargamos los ajustes actuales al entrar.
  useFocusEffect(
    useCallback(() => {
      getSettings().then((s) => {
        setHapticsEnabled(s.hapticsEnabled);
        setDefaultDuration(s.defaultDuration);
      });
    }, [])
  );

  /**
   * Cambia la vibración y la persiste de inmediato.
   */
  const toggleHaptics = (value) => {
    setHapticsEnabled(value);
    saveSettings({ hapticsEnabled: value });
  };

  /**
   * Cambia la duración por defecto y la persiste.
   */
  const selectDuration = (value) => {
    setDefaultDuration(value);
    saveSettings({ defaultDuration: value });
  };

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
              value={hapticsEnabled}
              onValueChange={toggleHaptics}
              trackColor={{ false: colors.border, true: colors.relax }}
              thumbColor={'#FFFFFF'}
            />
          </View>

          {/* Duración por defecto */}
          <Text style={styles.sectionLabel}>Duración por defecto</Text>
          <View style={styles.chipsRow}>
            {SESSION_DURATIONS.map((opt) => {
              const active = opt.value === defaultDuration;
              return (
                <TouchableOpacity
                  key={opt.value}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => selectDuration(opt.value)}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Acerca de */}
          <Text style={styles.sectionLabel}>Acerca de</Text>
          <View style={styles.aboutBox}>
            <Text style={styles.aboutTitle}>Spiro</Text>
            <Text style={styles.aboutText}>Guía de respiración · v1.0.0</Text>
            <Text style={styles.aboutText}>Datos guardados solo en tu dispositivo</Text>
          </View>
        </ScrollView>
      </View>
    </WearableFrame>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 24,
    paddingBottom: 14,
    width: '100%',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 6,
  },
  scroll: {
    width: '100%',
  },
  scrollContent: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: 14,
    paddingVertical: 8,
    paddingHorizontal: 12,
    width: '88%',
    shadowColor: '#2E4039',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  rowText: {
    flex: 1,
  },
  rowLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  rowHint: {
    fontSize: 9,
    color: colors.textSecondary,
    marginTop: 1,
  },
  sectionLabel: {
    alignSelf: 'flex-start',
    marginLeft: '6%',
    fontSize: 10,
    color: colors.textMuted,
    fontWeight: '600',
    marginTop: 12,
    marginBottom: 5,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
  },
  chip: {
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipActive: {
    backgroundColor: colors.relax,
    borderColor: colors.relax,
  },
  chipText: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  chipTextActive: {
    color: colors.buttonText,
  },
  aboutBox: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 14,
    width: '88%',
    alignItems: 'center',
    shadowColor: '#2E4039',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  aboutTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  aboutText: {
    fontSize: 9,
    color: colors.textSecondary,
    marginTop: 2,
    textAlign: 'center',
  },
});

export default SettingsScreen;
