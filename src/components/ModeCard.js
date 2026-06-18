/**
 * components/ModeCard.js
 * Tarjeta compacta para seleccionar un modo de respiración
 * desde la pantalla principal.
 */

import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { colors } from '../theme/colors';

const ModeCard = ({ mode, onPress }) => {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.75}
    >
      {/* Disco de color con el ícono del modo. */}
      <View style={[styles.iconBubble, { backgroundColor: mode.color }]}>
        <Text style={styles.icon}>{mode.icon}</Text>
      </View>
      <View style={styles.textContainer}>
        <Text style={[styles.name, { color: mode.color }]}>{mode.name}</Text>
        <Text style={styles.description}>{mode.description}</Text>
      </View>
      <Text style={[styles.chevron, { color: mode.color }]}>›</Text>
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
    // Sombra muy sutil para elevar la tarjeta sobre el fondo.
    shadowColor: '#2E4039',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  iconBubble: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  icon: {
    fontSize: 17,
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
  chevron: {
    fontSize: 22,
    fontWeight: '300',
    marginLeft: 4,
  },
});

export default ModeCard;
