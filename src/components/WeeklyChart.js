/**
 * components/WeeklyChart.js
 * Mini gráfica de barras de los últimos 7 días.
 * Cada barra representa los minutos practicados ese día.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

const MAX_BAR_HEIGHT = 42; // Altura máxima de una barra en px.

const WeeklyChart = ({ data, color }) => {
  // El valor más alto define la escala; mínimo 1 para evitar dividir por cero.
  const maxMinutes = Math.max(1, ...data.map((d) => d.minutes));

  return (
    <View style={styles.container}>
      {data.map((day, index) => {
        const hasActivity = day.minutes > 0;
        // Altura proporcional; las barras con actividad tienen un mínimo visible.
        const height = hasActivity
          ? Math.max(6, (day.minutes / maxMinutes) * MAX_BAR_HEIGHT)
          : 4;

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
    width: '88%',
    backgroundColor: colors.surface,
    borderRadius: 14,
    paddingVertical: 8,
    paddingHorizontal: 8,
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
    width: 9,
    borderRadius: 5,
  },
  dayLabel: {
    fontSize: 9,
    color: colors.textMuted,
    marginTop: 4,
  },
});

export default WeeklyChart;
