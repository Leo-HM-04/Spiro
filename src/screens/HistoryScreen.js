/**
 * screens/HistoryScreen.js
 * Muestra la racha, una gráfica semanal, estadísticas resumidas
 * y el historial de sesiones de respiración guardadas localmente.
 */

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import WearableFrame from '../components/WearableFrame';
import WeeklyChart from '../components/WeeklyChart';
import {
  getSessions,
  clearSessions,
  getStreak,
  getWeeklyData,
} from '../utils/storage';
import { colors } from '../theme/colors';

const HistoryScreen = ({ navigation }) => {
  const [sessions, setSessions] = useState([]);
  const [streak, setStreak] = useState(0);
  const [weekly, setWeekly] = useState([]);
  const [loading, setLoading] = useState(true);

  /**
   * useFocusEffect recarga los datos cada vez que se entra a la pantalla,
   * así las sesiones recién guardadas aparecen sin refrescar manualmente.
   */
  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  /**
   * Carga sesiones, racha y datos semanales desde el almacenamiento local.
   */
  const loadData = async () => {
    try {
      setLoading(true);
      const [data, streakValue, weeklyData] = await Promise.all([
        getSessions(),
        getStreak(),
        getWeeklyData(),
      ]);
      setSessions(data);
      setStreak(streakValue);
      setWeekly(weeklyData);
    } catch (error) {
      console.error('Error al cargar historial:', error);
      Alert.alert('Error', 'No se pudo cargar el historial.');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Pide confirmación y borra todo el historial.
   */
  const handleClearHistory = () => {
    Alert.alert(
      'Borrar historial',
      '¿Seguro que quieres borrar todas las sesiones?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Borrar',
          style: 'destructive',
          onPress: async () => {
            const success = await clearSessions();
            if (success) {
              setSessions([]);
              setStreak(0);
              setWeekly(await getWeeklyData());
            } else {
              Alert.alert('Error', 'No se pudo borrar el historial.');
            }
          },
        },
      ]
    );
  };

  /**
   * Formatea la fecha ISO a un texto legible.
   */
  const formatDate = (isoString) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString('es-MX', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return 'Fecha desconocida';
    }
  };

  // Estadísticas resumidas.
  const totalSessions = sessions.length;
  const totalMinutes = Math.round(
    sessions.reduce((sum, s) => sum + (s.duration || 0), 0) / 60
  );

  return (
    <WearableFrame>
      <View style={styles.container}>
        <Text style={styles.title}>Tu progreso</Text>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Racha + estadísticas. */}
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>🔥 {streak}</Text>
              <Text style={styles.statLabel}>Racha</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{totalSessions}</Text>
              <Text style={styles.statLabel}>Sesiones</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{totalMinutes}</Text>
              <Text style={styles.statLabel}>Minutos</Text>
            </View>
          </View>

          {/* Gráfica de los últimos 7 días. */}
          {weekly.length > 0 && (
            <>
              <Text style={styles.sectionLabel}>Últimos 7 días</Text>
              <WeeklyChart data={weekly} color={colors.relax} />
            </>
          )}

          {/* Lista de sesiones. */}
          <Text style={styles.sectionLabel}>Sesiones</Text>
          {loading ? (
            <Text style={styles.empty}>Cargando...</Text>
          ) : sessions.length === 0 ? (
            <Text style={styles.empty}>Aún no hay sesiones. ¡Respira un poco! 🌿</Text>
          ) : (
            sessions.map((s) => (
              <View key={s.id} style={styles.item}>
                <Text style={styles.itemMode}>{s.mode}</Text>
                <View style={styles.itemDetails}>
                  <Text style={styles.itemDuration}>
                    {Math.round((s.duration || 0) / 60) >= 1
                      ? `${Math.round((s.duration || 0) / 60)} min`
                      : `${s.duration}s`}
                    {s.completed ? '' : ' · parcial'}
                  </Text>
                  <Text style={styles.itemDate}>{formatDate(s.completedAt)}</Text>
                </View>
              </View>
            ))
          )}
        </ScrollView>

        {sessions.length > 0 && (
          <TouchableOpacity
            style={styles.clearButton}
            onPress={handleClearHistory}
          >
            <Text style={styles.clearButtonText}>Borrar todo</Text>
          </TouchableOpacity>
        )}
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
  statsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  statBox: {
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignItems: 'center',
    minWidth: 58,
    shadowColor: '#2E4039',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  statValue: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  statLabel: {
    fontSize: 8,
    color: colors.textSecondary,
    marginTop: 1,
  },
  sectionLabel: {
    alignSelf: 'flex-start',
    marginLeft: '6%',
    fontSize: 10,
    color: colors.textMuted,
    fontWeight: '600',
    marginTop: 10,
    marginBottom: 4,
  },
  empty: {
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 12,
    marginHorizontal: 20,
    fontSize: 11,
  },
  item: {
    backgroundColor: colors.surface,
    padding: 9,
    borderRadius: 10,
    marginVertical: 2,
    width: '88%',
    shadowColor: '#2E4039',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 1,
  },
  itemMode: {
    color: colors.textPrimary,
    fontSize: 12,
    fontWeight: '600',
  },
  itemDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  itemDuration: {
    color: colors.textSecondary,
    fontSize: 10,
  },
  itemDate: {
    color: colors.textMuted,
    fontSize: 10,
  },
  clearButton: {
    marginTop: 8,
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.error,
  },
  clearButtonText: {
    color: colors.error,
    fontSize: 11,
    fontWeight: '600',
  },
});

export default HistoryScreen;
