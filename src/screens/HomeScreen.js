/**
 * screens/HomeScreen.js
 * Pantalla principal de Spiro.
 * Muestra un saludo, la racha de días, los modos disponibles
 * y accesos al historial y a los ajustes.
 */

import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import WearableFrame from '../components/WearableFrame';
import ModeCard from '../components/ModeCard';
import { BREATHING_MODES } from '../utils/breathingPatterns';
import { getStreak } from '../utils/storage';
import { colors } from '../theme/colors';

/**
 * Devuelve un saludo según la hora del día.
 */
const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Buenos días';
  if (hour < 19) return 'Buenas tardes';
  return 'Buenas noches';
};

const HomeScreen = ({ navigation }) => {
  const [streak, setStreak] = useState(0);

  // Recargamos la racha cada vez que se vuelve a esta pantalla.
  useFocusEffect(
    useCallback(() => {
      getStreak().then(setStreak);
    }, [])
  );

  /**
   * Función: navegar al ejercicio de respiración con el modo elegido.
   * @param {Object} mode - Objeto del modo seleccionado.
   */
  const handleSelectMode = (mode) => {
    navigation.navigate('Breathing', { mode });
  };

  return (
    <WearableFrame>
      <View style={styles.container}>
        <Text style={styles.greeting}>{getGreeting()}</Text>
        <Text style={styles.title}>Spiro</Text>

        {/* Insignia de racha (solo si hay al menos un día). */}
        {streak > 0 && (
          <View style={styles.streakBadge}>
            <Text style={styles.streakText}>
              🔥 {streak} {streak === 1 ? 'día' : 'días'} de racha
            </Text>
          </View>
        )}

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Renderizamos una tarjeta por cada modo definido. */}
          {Object.values(BREATHING_MODES).map((mode) => (
            <ModeCard
              key={mode.id}
              mode={mode}
              onPress={() => handleSelectMode(mode)}
            />
          ))}
        </ScrollView>

        {/* Accesos secundarios: historial y ajustes. */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.footerButton}
            onPress={() => navigation.navigate('History')}
          >
            <Text style={styles.footerText}>📊 Historial</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.footerButton}
            onPress={() => navigation.navigate('Settings')}
          >
            <Text style={styles.footerText}>⚙️ Ajustes</Text>
          </TouchableOpacity>
        </View>
      </View>
    </WearableFrame>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 22,
    paddingBottom: 14,
    width: '100%',
  },
  greeting: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: 1,
  },
  streakBadge: {
    marginTop: 4,
    backgroundColor: colors.surfaceMuted,
    paddingVertical: 3,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  streakText: {
    fontSize: 10,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  scroll: {
    width: '100%',
    marginTop: 6,
  },
  scrollContent: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  footer: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  footerButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: colors.surface,
    borderRadius: 14,
    shadowColor: '#2E4039',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  footerText: {
    color: colors.textSecondary,
    fontSize: 10,
    fontWeight: '500',
  },
});

export default HomeScreen;
