/**
 * components/ModeCard.js
 * Tarjeta compacta para seleccionar un modo de respiración.
 */

import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { scale, font } from '../theme/responsive';

const ModeCard = ({ mode, onPress }) => {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={[styles.iconBubble, { backgroundColor: mode.color }]}>
        <Ionicons name={mode.iconName} size={scale(16)} color="#FFFFFF" />
      </View>
      <View style={styles.textContainer}>
        <Text style={[styles.name, { color: mode.color }]}>{mode.name}</Text>
        <Text style={styles.description}>{mode.description}</Text>
      </View>
      <Ionicons name="chevron-forward" size={scale(16)} color={mode.color} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingVertical: scale(9),
    paddingHorizontal: scale(11),
    borderRadius: scale(16),
    marginVertical: scale(4),
    width: '100%',
    shadowColor: '#2E4039',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  iconBubble: {
    width: scale(32),
    height: scale(32),
    borderRadius: scale(16),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: scale(10),
  },
  textContainer: {
    flex: 1,
  },
  name: {
    fontSize: font(14),
    fontWeight: '600',
  },
  description: {
    fontSize: font(10),
    color: colors.textSecondary,
    marginTop: scale(1),
  },
});

export default ModeCard;
