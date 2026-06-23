/**
 * components/AchievementBadge.js
 * Insignia compacta de un logro. Se muestra a color cuando está
 * desbloqueado y en gris (atenuado) cuando aún no se consigue.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { scale, font } from '../theme/responsive';

const AchievementBadge = ({ achievement }) => {
  const { title, iconName, color, unlocked, progressValue } = achievement;
  const tint = unlocked ? color : colors.textMuted;

  // Porcentaje de progreso para los logros aún bloqueados.
  const pct =
    !unlocked && progressValue && progressValue.target > 0
      ? Math.round((progressValue.current / progressValue.target) * 100)
      : null;

  return (
    <View style={[styles.badge, !unlocked && styles.badgeLocked]}>
      <View
        style={[
          styles.iconCircle,
          { backgroundColor: unlocked ? color : colors.surfaceMuted },
        ]}
      >
        <Ionicons
          name={unlocked ? iconName : 'lock-closed-outline'}
          size={scale(15)}
          color={unlocked ? '#FFFFFF' : colors.textMuted}
        />
      </View>
      <Text style={[styles.title, { color: tint }]} numberOfLines={2}>
        {title}
      </Text>
      {pct !== null && <Text style={styles.progress}>{pct}%</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    width: scale(76),
    alignItems: 'center',
    paddingVertical: scale(6),
    paddingHorizontal: scale(3),
    margin: scale(3),
    borderRadius: scale(12),
    backgroundColor: colors.surface,
    shadowColor: '#2E4039',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 1,
  },
  badgeLocked: {
    backgroundColor: colors.surfaceMuted,
    shadowOpacity: 0,
    elevation: 0,
  },
  iconCircle: {
    width: scale(30),
    height: scale(30),
    borderRadius: scale(15),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: scale(4),
  },
  title: {
    fontSize: font(9),
    fontWeight: '600',
    textAlign: 'center',
  },
  progress: {
    fontSize: font(8),
    color: colors.textMuted,
    marginTop: scale(1),
  },
});

export default AchievementBadge;
