/**
 * components/ModeCard.js
 * Tarjeta compacta para seleccionar un modo de respiración.
 */

import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

const ModeCard = ({ mode, onPress }) => {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={[styles.iconBubble, { backgroundColor: mode.color }]}>
        <Ionicons name={mode.iconName} size={16} color="#FFFFFF" />
      </View>
      <View style={styles.textContainer}>
        <Text style={[styles.name, { color: mode.color }]}>{mode.name}</Text>
        <Text style={styles.description}>{mode.description}</Text>
      </View>
      <Ionicons name="chevron-forward" size={16} color={mode.color} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingVertical: 9,
    paddingHorizontal: 11,
    borderRadius: 16,
    marginVertical: 4,
    width: '88%',
    shadowColor: '#2E4039',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  iconBubble: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  textContainer: {
    flex: 1,
  },
  name: {
    fontSize: 14,
    fontWeight: '600',
  },
  description: {
    fontSize: 10,
    color: colors.textSecondary,
    marginTop: 1,
  },
});

export default ModeCard;
