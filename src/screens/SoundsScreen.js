/**
 * screens/SoundsScreen.js
 * Biblioteca de sonidos ambientales. Permite escuchar una vista previa en
 * bucle, ajustar el volumen y elegir el sonido por defecto para las sesiones.
 */

import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import WearableFrame from '../components/WearableFrame';
import { SOUNDS } from '../utils/sounds';
import {
  playSound,
  stopSound,
  setVolume,
  getCurrentSoundId,
} from '../utils/audioManager';
import { getSettings, saveSettings } from '../utils/storage';
import { colors } from '../theme/colors';
import { scale, font } from '../theme/responsive';

const VOLUME_LEVELS = [
  { label: 'Bajo', value: 0.35 },
  { label: 'Medio', value: 0.7 },
  { label: 'Alto', value: 1.0 },
];

const SoundsScreen = () => {
  const [playingId, setPlayingId] = useState('none');
  const [volume, setVol] = useState(0.7);
  const [defaultSoundId, setDefaultSoundId] = useState('none');
  const [hint, setHint] = useState('');

  useFocusEffect(
    useCallback(() => {
      getSettings().then((s) => {
        setVol(s.soundVolume);
        setDefaultSoundId(s.defaultSoundId);
      });
      setPlayingId(getCurrentSoundId());
    }, [])
  );

  // Al salir de la pantalla detenemos la vista previa para no dejar audio suelto.
  useEffect(() => {
    return () => {
      stopSound();
    };
  }, []);

  const handlePreview = async (id) => {
    setHint('');
    if (playingId === id) {
      await stopSound();
      setPlayingId('none');
      return;
    }
    const result = await playSound(id, volume);
    if (result.ok) {
      setPlayingId(id);
    } else {
      setPlayingId('none');
      setHint('Aún no agregas este audio. Reemplaza el archivo (ver README).');
    }
  };

  const handleVolume = async (value) => {
    setVol(value);
    await setVolume(value);
    saveSettings({ soundVolume: value });
  };

  const handleSetDefault = (id) => {
    setDefaultSoundId(id);
    saveSettings({ defaultSoundId: id });
  };

  return (
    <WearableFrame>
      <View style={styles.container}>
        <Text style={styles.title}>Sonidos</Text>
        <Text style={styles.subtitle}>Ambiente para acompañar tu respiración</Text>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {SOUNDS.map((sound) => {
            const isPlaying = playingId === sound.id;
            const isDefault = defaultSoundId === sound.id;
            return (
              <View key={sound.id} style={styles.item}>
                <TouchableOpacity
                  style={[styles.playBubble, { backgroundColor: sound.color }]}
                  onPress={() => handlePreview(sound.id)}
                >
                  <Ionicons
                    name={isPlaying ? 'pause' : 'play'}
                    size={scale(15)}
                    color="#FFFFFF"
                  />
                </TouchableOpacity>

                <View style={styles.itemText}>
                  <Text style={styles.itemName}>{sound.name}</Text>
                  <Text style={styles.itemDesc} numberOfLines={1}>
                    {sound.description}
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.starButton}
                  onPress={() => handleSetDefault(isDefault ? 'none' : sound.id)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Ionicons
                    name={isDefault ? 'star' : 'star-outline'}
                    size={scale(15)}
                    color={isDefault ? colors.warning : colors.textMuted}
                  />
                </TouchableOpacity>
              </View>
            );
          })}

          {hint ? <Text style={styles.hint}>{hint}</Text> : null}

          <Text style={styles.sectionLabel}>Volumen</Text>
          <View style={styles.volRow}>
            {VOLUME_LEVELS.map((lvl) => {
              const active = Math.abs(volume - lvl.value) < 0.01;
              return (
                <TouchableOpacity
                  key={lvl.label}
                  style={[styles.volChip, active && styles.volChipActive]}
                  onPress={() => handleVolume(lvl.value)}
                >
                  <Text style={[styles.volText, active && styles.volTextActive]}>
                    {lvl.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.footNoteRow}>
            <Ionicons name="star" size={scale(10)} color={colors.warning} />
            <Text style={styles.footNote}>
              marca el sonido por defecto en tus sesiones.
            </Text>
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
    width: '100%',
  },
  title: {
    fontSize: font(18),
    fontWeight: '700',
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: font(9),
    color: colors.textSecondary,
    marginBottom: scale(4),
    textAlign: 'center',
  },
  scroll: { width: '100%', flex: 1 },
  scrollContent: { alignItems: 'center', flexGrow: 1, paddingBottom: scale(4) },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingVertical: scale(7),
    paddingHorizontal: scale(10),
    borderRadius: scale(14),
    marginVertical: scale(3),
    width: '100%',
    shadowColor: '#2E4039',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 2,
  },
  playBubble: {
    width: scale(32),
    height: scale(32),
    borderRadius: scale(16),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: scale(10),
  },
  itemText: { flex: 1 },
  itemName: {
    fontSize: font(12),
    fontWeight: '600',
    color: colors.textPrimary,
  },
  itemDesc: {
    fontSize: font(9),
    color: colors.textSecondary,
    marginTop: scale(1),
  },
  starButton: { padding: scale(4) },
  hint: {
    fontSize: font(9),
    color: colors.warning,
    textAlign: 'center',
    marginTop: scale(6),
    marginHorizontal: scale(20),
  },
  sectionLabel: {
    alignSelf: 'flex-start',
    marginLeft: scale(2),
    fontSize: font(10),
    color: colors.textMuted,
    fontWeight: '600',
    marginTop: scale(12),
    marginBottom: scale(5),
  },
  volRow: { flexDirection: 'row', gap: scale(6) },
  volChip: {
    paddingVertical: scale(5),
    paddingHorizontal: scale(14),
    borderRadius: scale(12),
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  volChipActive: {
    backgroundColor: colors.relax,
    borderColor: colors.relax,
  },
  volText: {
    fontSize: font(11),
    color: colors.textSecondary,
    fontWeight: '500',
  },
  volTextActive: { color: '#FFFFFF' },
  footNoteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: scale(3),
    marginTop: scale(12),
    paddingHorizontal: scale(10),
  },
  footNote: {
    fontSize: font(8),
    color: colors.textMuted,
    textAlign: 'center',
    flexShrink: 1,
  },
});

export default SoundsScreen;
