/**
 * screens/HistoryScreen.js
 * Muestra racha, mejor racha, gráfica semanal, logros, historial de sesiones
 * y permite generar/compartir un reporte semanal en PDF.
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
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import WearableFrame from '../components/WearableFrame';
import WeeklyChart from '../components/WeeklyChart';
import AchievementBadge from '../components/AchievementBadge';
import { getSessions, clearSessions, getStats } from '../utils/storage';
import { evaluateAchievements, countUnlocked } from '../utils/achievements';
import { previewWeeklyReport, shareWeeklyReport } from '../utils/report';
import { colors } from '../theme/colors';
import { scale, font } from '../theme/responsive';

const HistoryScreen = () => {
  const [sessions, setSessions] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    try {
      setLoading(true);
      const [data, statsData] = await Promise.all([getSessions(), getStats()]);
      setSessions(data);
      setStats(statsData);
    } catch (error) {
      console.error('Error al cargar historial:', error);
      Alert.alert('Error', 'No se pudo cargar el historial.');
    } finally {
      setLoading(false);
    }
  };

  const handleClearHistory = () => {
    Alert.alert(
      'Borrar historial',
      'Seguro que quieres borrar todas las sesiones?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Borrar',
          style: 'destructive',
          onPress: async () => {
            const success = await clearSessions();
            if (success) {
              setSessions([]);
              await loadData();
            } else {
              Alert.alert('Error', 'No se pudo borrar el historial.');
            }
          },
        },
      ]
    );
  };

  const handlePreview = async () => {
    if (sessions.length === 0) {
      Alert.alert('Sin datos', 'Aún no hay sesiones para el reporte.');
      return;
    }
    setBusy(true);
    const res = await previewWeeklyReport();
    setBusy(false);
    if (!res.ok) Alert.alert('Error', 'No se pudo generar la vista previa.');
  };

  const handleShare = async () => {
    if (sessions.length === 0) {
      Alert.alert('Sin datos', 'Aún no hay sesiones para el reporte.');
      return;
    }
    setBusy(true);
    const res = await shareWeeklyReport();
    setBusy(false);
    if (!res.ok) Alert.alert('Error', 'No se pudo compartir el reporte.');
  };

  const formatDate = (isoString) => {
    try {
      return new Date(isoString).toLocaleDateString('es-MX', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return 'Fecha desconocida';
    }
  };

  const achievements = stats ? evaluateAchievements(stats) : [];
  const unlocked = countUnlocked(achievements);

  return (
    <WearableFrame>
      <View style={styles.container}>
        <Text style={styles.title}>Tu progreso</Text>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Estadísticas principales */}
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <View style={styles.statIconRow}>
                <Ionicons name="flame" size={scale(13)} color={colors.warning} />
                <Text style={styles.statValue}> {stats?.streak ?? 0}</Text>
              </View>
              <Text style={styles.statLabel}>Racha</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{stats?.totalSessions ?? 0}</Text>
              <Text style={styles.statLabel}>Sesiones</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{stats?.totalMinutes ?? 0}</Text>
              <Text style={styles.statLabel}>Minutos</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{stats?.bestStreak ?? 0}</Text>
              <Text style={styles.statLabel}>Récord</Text>
            </View>
          </View>

          {/* Gráfica semanal */}
          {stats?.weekly?.length > 0 && (
            <>
              <Text style={styles.sectionLabel}>Últimos 7 días</Text>
              <WeeklyChart data={stats.weekly} color={colors.relax} />
            </>
          )}

          {/* Reporte PDF */}
          <Text style={styles.sectionLabel}>Reporte semanal</Text>
          <View style={styles.reportRow}>
            <TouchableOpacity
              style={[styles.reportButton, { backgroundColor: colors.relax }]}
              onPress={handlePreview}
              disabled={busy}
            >
              <Ionicons name="eye-outline" size={scale(13)} color="#FFFFFF" />
              <Text style={styles.reportText}>{busy ? '...' : 'Ver PDF'}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.reportButton, styles.reportButtonAlt]}
              onPress={handleShare}
              disabled={busy}
            >
              <Ionicons name="share-outline" size={scale(13)} color={colors.relax} />
              <Text style={[styles.reportText, { color: colors.relax }]}>Compartir</Text>
            </TouchableOpacity>
          </View>

          {/* Logros */}
          <Text style={styles.sectionLabel}>
            Logros · {unlocked}/{achievements.length}
          </Text>
          <View style={styles.achievementsWrap}>
            {achievements.map((a) => (
              <AchievementBadge key={a.id} achievement={a} />
            ))}
          </View>

          {/* Historial de sesiones */}
          <Text style={styles.sectionLabel}>Sesiones</Text>
          {loading ? (
            <Text style={styles.empty}>Cargando...</Text>
          ) : sessions.length === 0 ? (
            <Text style={styles.empty}>Aún no hay sesiones. Respira un poco.</Text>
          ) : (
            sessions.map((item) => (
              <View key={item.id} style={styles.item}>
                <Text style={styles.itemMode}>{item.mode}</Text>
                <View style={styles.itemDetails}>
                  <Text style={styles.itemDuration}>
                    {Math.round((item.duration || 0) / 60) >= 1
                      ? `${Math.round((item.duration || 0) / 60)} min`
                      : `${item.duration}s`}
                    {item.completed ? '' : ' · parcial'}
                  </Text>
                  <Text style={styles.itemDate}>{formatDate(item.completedAt)}</Text>
                </View>
              </View>
            ))
          )}

          {sessions.length > 0 && (
            <TouchableOpacity style={styles.clearButton} onPress={handleClearHistory}>
              <Ionicons name="trash-outline" size={scale(11)} color={colors.error} />
              <Text style={styles.clearButtonText}> Borrar todo</Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      </View>
    </WearableFrame>
  );
};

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
  statsRow: {
    flexDirection: 'row',
    gap: scale(6),
    marginBottom: scale(6),
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  statBox: {
    backgroundColor: colors.surface,
    paddingHorizontal: scale(10),
    paddingVertical: scale(6),
    borderRadius: scale(12),
    alignItems: 'center',
    minWidth: scale(54),
    shadowColor: '#2E4039',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  statIconRow: { flexDirection: 'row', alignItems: 'center' },
  statValue: {
    fontSize: font(15),
    fontWeight: '700',
    color: colors.textPrimary,
  },
  statLabel: {
    fontSize: font(8),
    color: colors.textSecondary,
    marginTop: scale(1),
  },
  sectionLabel: {
    alignSelf: 'flex-start',
    marginLeft: '6%',
    fontSize: font(10),
    color: colors.textMuted,
    fontWeight: '600',
    marginTop: scale(10),
    marginBottom: scale(4),
  },
  reportRow: {
    flexDirection: 'row',
    gap: scale(8),
    justifyContent: 'center',
  },
  reportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(5),
    paddingVertical: scale(7),
    paddingHorizontal: scale(16),
    borderRadius: scale(14),
  },
  reportButtonAlt: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.relax,
  },
  reportText: {
    color: '#FFFFFF',
    fontSize: font(11),
    fontWeight: '600',
  },
  achievementsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    width: '94%',
  },
  empty: {
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: scale(12),
    marginHorizontal: scale(20),
    fontSize: font(11),
  },
  item: {
    backgroundColor: colors.surface,
    padding: scale(9),
    borderRadius: scale(10),
    marginVertical: scale(2),
    width: '88%',
    shadowColor: '#2E4039',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 1,
  },
  itemMode: {
    color: colors.textPrimary,
    fontSize: font(12),
    fontWeight: '600',
  },
  itemDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: scale(2),
  },
  itemDuration: { color: colors.textSecondary, fontSize: font(10) },
  itemDate: { color: colors.textMuted, fontSize: font(10) },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: scale(10),
    paddingVertical: scale(6),
    paddingHorizontal: scale(16),
    borderRadius: scale(14),
    borderWidth: 1.5,
    borderColor: colors.error,
  },
  clearButtonText: {
    color: colors.error,
    fontSize: font(11),
    fontWeight: '600',
  },
});

export default HistoryScreen;
