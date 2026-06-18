/**
 * components/WearableFrame.js
 * Envuelve el contenido en un marco circular que simula la pantalla
 * de un smartwatch. Esto permite probar el diseño en un teléfono
 * y visualizar cómo se vería en el wearable real.
 */

import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { colors } from '../theme/colors';

const { width: screenWidth } = Dimensions.get('window');
// El tamaño del wearable se ajusta al 88% del ancho de la pantalla del teléfono.
const WATCH_SIZE = Math.min(screenWidth * 0.88, 360);

const WearableFrame = ({ children }) => {
  return (
    <View style={styles.outerContainer}>
      {/* Bisel exterior claro tipo aluminio del smartwatch */}
      <View style={styles.bezel}>
        {/* Anillo interior sutil que delimita la "pantalla" */}
        <View style={styles.innerRing}>
          {/* Pantalla circular interior */}
          <View style={styles.screen}>{children}</View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  bezel: {
    width: WATCH_SIZE,
    height: WATCH_SIZE,
    borderRadius: WATCH_SIZE / 2,
    backgroundColor: colors.bezel,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 6,
    // Sombra suave para dar profundidad al marco.
    shadowColor: '#3A4A43',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 18,
    elevation: 10,
  },
  innerRing: {
    width: WATCH_SIZE - 12,
    height: WATCH_SIZE - 12,
    borderRadius: (WATCH_SIZE - 12) / 2,
    backgroundColor: colors.bezelInner,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 4,
  },
  screen: {
    width: WATCH_SIZE - 20,
    height: WATCH_SIZE - 20,
    borderRadius: (WATCH_SIZE - 20) / 2,
    backgroundColor: colors.backgroundAlt,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
});

export default WearableFrame;
