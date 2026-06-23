/**
 * components/GoalRing.js
 * Anillo de progreso del objetivo diario. Muestra los minutos practicados hoy
 * sobre la meta del usuario. Cuando se cumple, el anillo se completa y aparece
 * una palomita.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { scale, font } from '../theme/responsive';

const GoalRing = ({ goal = 5, done = 0, ratio = 0, met = false, size }) => {
  const SIZE = size || scale(86);
  const STROKE = scale(7);
  const R = (SIZE - STROKE) / 2;
  const C = 2 * Math.PI * R;
  const offset = C * (1 - Math.min(1, ratio));
  const tint = met ? colors.success : colors.relax;

  return (
    <View style={[styles.wrap, { width: SIZE, height: SIZE }]}>
      <Svg width={SIZE} height={SIZE}>
        <Circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={R}
          stroke={colors.surfaceMuted}
          strokeWidth={STROKE}
          fill="none"
        />
        <Circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={R}
          stroke={tint}
          strokeWidth={STROKE}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
        />
      </Svg>
      <View style={styles.center} pointerEvents="none">
        {met ? (
          <Ionicons name="checkmark" size={scale(22)} color={colors.success} />
        ) : (
          <Text style={styles.done}>{done}</Text>
        )}
        <Text style={styles.goal}>{met ? '¡meta!' : `/ ${goal} min`}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { justifyContent: 'center', alignItems: 'center' },
  center: { position: 'absolute', justifyContent: 'center', alignItems: 'center' },
  done: {
    fontSize: font(20),
    fontWeight: '800',
    color: colors.textPrimary,
    lineHeight: font(22),
  },
  goal: {
    fontSize: font(8),
    color: colors.textSecondary,
    marginTop: scale(1),
  },
});

export default GoalRing;
