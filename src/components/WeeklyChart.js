/**
 * components/WeeklyChart.js
 * Mini gráfica de barras de los últimos 7 días.
 * Cada barra representa los minutos practicados ese día.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { scale, font } from '../theme/responsive';

const MAX_BAR_HEIGHT = scale(42); // Altura máxima de una barra en px.

const WeeklyChart = ({ data, color }) => {
  // El valor más alto define la escala; mínimo 1 para evitar dividir por cero.
  const maxMinutes = Math.max(1, ...data.map((d) => d.minutes));

  return (
    <View style={styles.container}>
      {data.map((day, index) => {
        const hasActivity = day.minutes > 0;
        // Altura proporcional; las barras con actividad tienen un mínimo visible.
        const height = hasActivity
          ? Math.max(scale(6), (day.minutes / maxMinutes) * MAX_BAR_HEIGHT)
          : scale(4);

        return (
          <View key={day.key} style={styles.column}>
            <View style={styles.barArea}>
              <View
                style={[
                  styles.bar,
                  {
                    height,
                    backgroundColor: hasActivity ? color : colors.border,
                  },
                ]}
              />
            </View>
            <Text style={styles.dayLabel}>{day.label}</Text>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: scale(14),
    paddingVertical: scale(8),
    paddingHorizontal: scale(8),
    shadowColor: '#2E4039',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  column: {
    flex: 1,
    alignItems: 'center',
  },
  barArea: {
    height: MAX_BAR_HEIGHT,
    justifyContent: 'flex-end',
  },
  bar: {
    width: scale(9),
    borderRadius: scale(5),
  },
  dayLabel: {
    fontSize: font(9),
    color: colors.textMuted,
    marginTop: scale(4),
  },
});

export default WeeklyChart;
