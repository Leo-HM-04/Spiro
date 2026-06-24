/**
 * components/WearableFrame.js
 * Envuelve el contenido en un marco circular que simula la pantalla
 * de un smartwatch. Esto permite probar el diseño en un teléfono
 * y visualizar cómo se vería en el wearable real.
 *
 * El marco define un "área segura" circular: una columna centrada de ancho
 * CONTENT_W con margen vertical EDGE_PAD_V, de modo que el contenido de las
 * pantallas nunca toque la curva del círculo. Las pantallas solo deben colocar
 * su contenido con width:'100%' (= CONTENT_W) y dejar que el scroll central
 * absorba el desbordamiento.
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import {
  WATCH_SIZE,
  SCREEN_D,
  BEZEL_PAD,
  RING_PAD,
  CONTENT_W,
  EDGE_PAD_V,
} from '../theme/responsive';

const WearableFrame = ({ children }) => {
  return (
    <View style={styles.outerContainer}>
      {/* Bisel exterior claro tipo aluminio del smartwatch */}
      <View style={styles.bezel}>
        {/* Anillo interior sutil que delimita la "pantalla" */}
        <View style={styles.innerRing}>
          {/* Pantalla circular interior con recorte */}
          <View style={styles.screen}>
            {/* Columna de contenido centrada (área segura) */}
            <View style={styles.safeArea}>{children}</View>
          </View>
        </View>
      </View>
    </View>
  );
};

const RING_D = WATCH_SIZE - 2 * BEZEL_PAD;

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
    padding: BEZEL_PAD,
    // Sombra suave para dar profundidad al marco.
    shadowColor: '#3A4A43',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 18,
    elevation: 10,
  },
  innerRing: {
    width: RING_D,
    height: RING_D,
    borderRadius: RING_D / 2,
    backgroundColor: colors.bezelInner,
    justifyContent: 'center',
    alignItems: 'center',
    padding: RING_PAD,
  },
  screen: {
    width: SCREEN_D,
    height: SCREEN_D,
    borderRadius: SCREEN_D / 2,
    backgroundColor: colors.backgroundAlt,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  // Área segura: columna centrada que ocupa toda la altura disponible
  // pero solo CONTENT_W de ancho, con margen vertical para no tocar la curva.
  safeArea: {
    width: CONTENT_W,
    height: SCREEN_D,
    paddingVertical: EDGE_PAD_V,
    alignItems: 'center',
  },
});

export default WearableFrame;
