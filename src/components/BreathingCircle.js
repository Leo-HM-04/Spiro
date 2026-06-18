/**
 * components/BreathingCircle.js
 * Círculo animado que se expande y contrae al ritmo de la respiración.
 * Incluye:
 *   - Degradado de color según el modo.
 *   - Anillo de progreso que se llena durante cada fase.
 *   - Cuenta regresiva de segundos de la fase actual.
 * Usa la API Animated nativa para asegurar fluidez (60fps).
 */

import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { colors } from '../theme/colors';

// Componente SVG animable para el anillo de progreso.
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const SIZE = 220;            // Lienzo total del componente.
const RING_RADIUS = 100;     // Radio del anillo de progreso.
const RING_STROKE = 5;       // Grosor del anillo.
const CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const BLOB_RADIUS = 78;      // Radio del círculo que respira (al 100% de escala).
const MIN_SCALE = 0.55;      // Escala mínima (pulmones vacíos).

/**
 * @param {Object} props
 * @param {string} props.phase - 'inhale' | 'hold' | 'exhale' | 'holdAfterExhale'
 * @param {number} props.duration - Duración en ms de la fase actual.
 * @param {string[]} props.gradient - Par de colores [claro, oscuro] del modo.
 * @param {string} props.color - Color sólido de acento del modo (anillo).
 * @param {string} props.label - Texto a mostrar dentro del círculo.
 * @param {boolean} props.running - Si la sesión está en curso (activa la cuenta).
 */
const BreathingCircle = ({ phase, duration, gradient, color, label, running }) => {
  // Valor de escala del círculo (persistente entre renders).
  const scale = useRef(new Animated.Value(MIN_SCALE)).current;
  // Progreso del anillo de 0 (vacío) a 1 (lleno).
  const ringProgress = useRef(new Animated.Value(0)).current;
  // Cuenta regresiva de segundos de la fase actual.
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    // Escala objetivo según la fase: inhalar/retener arriba => expandido,
    // exhalar/retener abajo => contraído.
    const target =
      phase === 'inhale' || phase === 'hold' ? 1 : MIN_SCALE;

    // Animación suave del tamaño con easing natural.
    Animated.timing(scale, {
      toValue: running ? target : MIN_SCALE,
      duration: running ? duration : 600,
      easing: Easing.inOut(Easing.quad),
      useNativeDriver: true,
    }).start();

    // Reiniciamos y llenamos el anillo durante la fase.
    // Nota: strokeDashoffset (SVG) NO admite driver nativo; usamos JS driver.
    ringProgress.setValue(0);
    if (running) {
      Animated.timing(ringProgress, {
        toValue: 1,
        duration,
        easing: Easing.linear,
        useNativeDriver: false,
      }).start();
    }
  }, [phase, duration, running]);

  // Cuenta regresiva textual de la fase (se reinicia con cada fase).
  useEffect(() => {
    if (!running) {
      setSecondsLeft(0);
      return;
    }
    const total = Math.round(duration / 1000);
    setSecondsLeft(total);

    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(interval);
  }, [phase, duration, running]);

  // El offset del trazo controla cuánto del anillo se ve "lleno".
  const strokeDashoffset = ringProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [CIRCUMFERENCE, 0],
  });

  const [gradFrom, gradTo] = gradient || [colors.relax, colors.relax];

  return (
    <View style={styles.container}>
      {/* Anillo de progreso (SVG fijo, no escala). */}
      <Svg width={SIZE} height={SIZE} style={StyleSheet.absoluteFill}>
        {/* Pista de fondo del anillo. */}
        <Circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RING_RADIUS}
          stroke={colors.border}
          strokeWidth={RING_STROKE}
          fill="none"
        />
        {/* Progreso animado del anillo. */}
        <AnimatedCircle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RING_RADIUS}
          stroke={color}
          strokeWidth={RING_STROKE}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={strokeDashoffset}
          // Empezamos el trazo desde arriba (12 en punto).
          transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
        />
      </Svg>

      {/* Círculo con degradado que respira (escala animada). */}
      <Animated.View style={[styles.blob, { transform: [{ scale }] }]}>
        <Svg width={BLOB_RADIUS * 2} height={BLOB_RADIUS * 2}>
          <Defs>
            <LinearGradient id="breathGrad" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={gradFrom} />
              <Stop offset="1" stopColor={gradTo} />
            </LinearGradient>
          </Defs>
          <Circle
            cx={BLOB_RADIUS}
            cy={BLOB_RADIUS}
            r={BLOB_RADIUS}
            fill="url(#breathGrad)"
          />
        </Svg>
      </Animated.View>

      {/* Etiqueta y cuenta regresiva centradas. */}
      <View style={styles.labelContainer} pointerEvents="none">
        <Text style={styles.label}>{label}</Text>
        {running && secondsLeft > 0 && (
          <Text style={styles.count}>{secondsLeft}</Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: SIZE,
    height: SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  blob: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    // Sombra suave para dar volumen al círculo.
    shadowColor: '#2E4039',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  labelContainer: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '600',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  count: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 14,
    fontWeight: '500',
    marginTop: 2,
  },
});

export default BreathingCircle;
