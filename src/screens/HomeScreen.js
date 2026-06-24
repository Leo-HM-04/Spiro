/**
 * screens/HomeScreen.js
 * Pantalla principal de Spiro: saludo, objetivo diario, racha,
 * selección de modo y accesos a Sonidos, Historial y Ajustes.
 */

import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import WearableFrame from '../components/WearableFrame';
import ModeCard from '../components/ModeCard';
import GoalRing from '../components/GoalRing';
import { BREATHING_MODES } from '../utils/breathingPatterns';
import { getStreak, getDailyGoalProgress } from '../utils/storage';
import { colors } from '../theme/colors';
import { scale, font } from '../theme/responsive';

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Buenos días';
  if (hour < 19) return 'Buenas tardes';
  return 'Buenas noches';
};

const NAV_ITEMS = [
  { route: 'Sounds', icon: 'musical-notes' },
  { route: 'History', icon: 'stats-chart' },
  { route: 'Settings', icon: 'settings-sharp' },
];

const HomeScreen = ({ navigation }) => {
  const [streak, setStreak] = useState(0);
  const [goal, setGoal] = useState({ goal: 5, done: 0, ratio: 0, met: false });

  useFocusEffect(
    useCallback(() => {
      getStreak().then(setStreak);
      getDailyGoalProgress().then(setGoal);
    }, [])
  );

  return (
    <WearableFrame>
      {/* Cabecera compacta */}
      <Text style={styles.greeting}>{getGreeting()}</Text>
      <Text style={styles.title}>Spiro</Text>

      {/* Resumen: anillo de objetivo + racha del día */}
      <View style={styles.summary}>
        <GoalRing {...goal} />
        <View style={styles.summaryText}>
          <View style={styles.streakRow}>
            <Ionicons name="flame" size={scale(14)} color={colors.warning} />
            <Text style={styles.streakNum}>{streak}</Text>
            <Text style={styles.streakLbl}>
              {streak === 1 ? 'día' : 'días'}
            </Text>
          </View>
          <Text style={styles.goalHint} numberOfLines={2}>
            {goal.met
              ? 'Objetivo de hoy cumplido'
              : `Te faltan ${Math.max(0, goal.goal - goal.done)} min hoy`}
          </Text>
        </View>
      </View>

      {/* Lista de modos (zona flexible que absorbe el desbordamiento) */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {Object.values(BREATHING_MODES).map((mode) => (
          <ModeCard
            key={mode.id}
            mode={mode}
            onPress={() => navigation.navigate('Breathing', { mode })}
          />
        ))}
      </ScrollView>

      {/* Pie de navegación con iconos compactos */}
      <View style={styles.nav}>
        {NAV_ITEMS.map((item) => (
          <TouchableOpacity
            key={item.route}
            style={styles.navButton}
            onPress={() => navigation.navigate(item.route)}
          >
            <Ionicons name={item.icon} size={scale(16)} color={colors.textSecondary} />
          </TouchableOpacity>
        ))}
      </View>
    </WearableFrame>
  );
};

const styles = StyleSheet.create({
  greeting: {
    fontSize: font(11),
    color: colors.textSecondary,
  },
  title: {
    fontSize: font(24),
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: 1,
  },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(10),
    marginTop: scale(6),
  },
  summaryText: {
    alignItems: 'flex-start',
    flexShrink: 1,
  },
  streakRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(3),
  },
  streakNum: {
    fontSize: font(16),
    fontWeight: '800',
    color: colors.textPrimary,
  },
  streakLbl: {
    fontSize: font(10),
    color: colors.textSecondary,
  },
  goalHint: {
    fontSize: font(9),
    color: colors.textSecondary,
    marginTop: scale(2),
  },
  scroll: {
    width: '100%',
    flex: 1,
    marginTop: scale(6),
  },
  scrollContent: {
    alignItems: 'center',
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: scale(2),
  },
  nav: {
    flexDirection: 'row',
    gap: scale(10),
    marginTop: scale(6),
  },
  navButton: {
    width: scale(38),
    height: scale(38),
    borderRadius: scale(19),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.surface,
    shadowColor: '#2E4039',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
});

export default HomeScreen;
