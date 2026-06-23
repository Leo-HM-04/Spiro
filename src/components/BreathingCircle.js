/**
 * components/BreathingCircle.js
 * Círculo animado que se expande y contrae al ritmo de la respiración.
 * Incluye degradado de color, anillo de progreso y cuenta regresiva por fase.
 */

import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { colors } from '../theme/colors';
import { scale, font } from '../theme/responsive';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

// Tamaños escalados al dispositivo para caber en el frame con controles visibles.
const SIZE = scale(145);
const RING_RADIUS = scale(65);
const RING_STROKE = scale(5);
const CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const BLOB_RADIUS = scale(50);
const MIN_SCALE = 0.55;

const BreathingCircle = ({ phase, duration, gradient, color, label, running }) => {
  const scale = useRef(new Animated.Value(MIN_SCALE)).current;
  const ringProgress = useRef(new Animated.Value(0)).current;
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    const target = phase === 'inhale' || phase === 'hold' ? 1 : MIN_SCALE;

    Animated.timing(scale, {
      toValue: running ? target : MIN_SCALE,
      duration: running ? duration : 600,
      easing: Easing.inOut(Easing.quad),
      useNativeDriver: true,
    }).start();

    // El anillo de progreso usa JS driver (SVG no soporta driver nativo).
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

  const strokeDashoffset = ringProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [CIRCUMFERENCE, 0],
  });

  const [gradFrom, gradTo] = gradient || [colors.relax, colors.relax];

  return (
    <View style={styles.container}>
      <Svg width={SIZE} height={SIZE} style={StyleSheet.absoluteFill}>
        <Circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RING_RADIUS}
          stroke={colors.border}
          strokeWidth={RING_STROKE}
          fill="none"
        />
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
          transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
        />
      </Svg>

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
    shadowColor: '#2E4039',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  labelContainer: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: {
    color: '#FFFFFF',
    fontSize: font(18),
    fontWeight: '600',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  count: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: font(12),
    fontWeight: '500',
    marginTop: 2,
  },
});

export default BreathingCircle;
