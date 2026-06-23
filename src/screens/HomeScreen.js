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

const HomeScreen = ({ navigation }) => {
  const [streak, setStreak] = useState(0);
  const [goal, setGoal] = useState({ goal: 5, done: 0, ratio: 0, met: false });

  useFocusEffect(
    useCallback(() => {
      getStreak().then(setStreak);
      getDailyGoalProgress().then(setGoal);
    }, [])
  );

  const handleSelectMode = (mode) => {
    navigation.navigate('Breathing', { mode });
  };

  return (
    <WearableFrame>
      <View style={styles.container}>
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
                {streak === 1 ? 'día' : 'días'} de racha
              </Text>
            </View>
            <Text style={styles.goalHint}>
              {goal.met
                ? '¡Objetivo de hoy cumplido! 🎉'
                : `Te faltan ${Math.max(0, goal.goal - goal.done)} min hoy`}
            </Text>
          </View>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {Object.values(BREATHING_MODES).map((mode) => (
            <ModeCard
              key={mode.id}
              mode={mode}
              onPress={() => handleSelectMode(mode)}
            />
          ))}
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.footerButton}
            onPress={() => navigation.navigate('Sounds')}
          >
            <Ionicons name="musical-notes-outline" size={scale(13)} color={colors.textSecondary} />
            <Text style={styles.footerText}>Sonidos</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.footerButton}
            onPress={() => navigation.navigate('History')}
          >
            <Ionicons name="bar-chart-outline" size={scale(13)} color={colors.textSecondary} />
            <Text style={styles.footerText}>Progreso</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.footerButton}
            onPress={() => navigation.navigate('Settings')}
          >
            <Ionicons name="settings-outline" size={scale(13)} color={colors.textSecondary} />
            <Text style={styles.footerText}>Ajustes</Text>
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
    paddingTop: scale(18),
    paddingBottom: scale(12),
    width: '100%',
  },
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
    gap: scale(12),
    marginTop: scale(6),
    marginBottom: scale(2),
  },
  summaryText: {
    alignItems: 'flex-start',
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
    marginTop: scale(3),
    maxWidth: scale(130),
  },
  scroll: {
    width: '100%',
    marginTop: scale(4),
  },
  scrollContent: {
    alignItems: 'center',
    paddingVertical: scale(4),
  },
  footer: {
    flexDirection: 'row',
    gap: scale(6),
    marginTop: scale(4),
  },
  footerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(4),
    paddingVertical: scale(6),
    paddingHorizontal: scale(10),
    backgroundColor: colors.surface,
    borderRadius: scale(14),
    shadowColor: '#2E4039',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  footerText: {
    color: colors.textSecondary,
    fontSize: font(9),
    fontWeight: '500',
  },
});

export default HomeScreen;
