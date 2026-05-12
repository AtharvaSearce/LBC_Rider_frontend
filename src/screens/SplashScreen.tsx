import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing } from '../theme';
import { authService } from '../services/authService';
import { api } from '../services/api';
import { useManifest } from '../store/manifestStore';

interface SplashScreenViewProps {
  onFinish: () => void;
}

export function SplashScreenView({ onFinish }: SplashScreenViewProps) {
  const { dispatch } = useManifest();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const dot1 = useRef(new Animated.Value(0)).current;
  const dot2 = useRef(new Animated.Value(0)).current;
  const dot3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Entry animation
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, friction: 6, useNativeDriver: true }),
    ]).start();

    // Dot animation
    const animateDots = () => {
      const createBounce = (dot: Animated.Value, delay: number) =>
        Animated.loop(
          Animated.sequence([
            Animated.delay(delay),
            Animated.timing(dot, { toValue: -8, duration: 300, useNativeDriver: true }),
            Animated.timing(dot, { toValue: 0, duration: 300, useNativeDriver: true }),
          ])
        );
      createBounce(dot1, 0).start();
      createBounce(dot2, 100).start();
      createBounce(dot3, 200).start();
    };
    animateDots();

    // Load data & auto-login
    const init = async () => {
      try {
        await authService.autoLogin();
        const manifest = await api.getManifest();
        dispatch({ type: 'SYNC_MANIFEST', payload: manifest });
      } catch (error) {
        console.log('[Splash] Using offline data or defaults');
        dispatch({ type: 'SET_ERROR', payload: 'Failed to sync manifest' });
      }
      setTimeout(onFinish, 1500);
    };
    init();
  }, []);

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.content, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
        <View style={styles.logoContainer}>
          <MaterialIcons name="local-shipping" size={80} color={Colors.primaryContainer} />
        </View>
        <Text style={styles.title}>LBC EXPRESS</Text>
        <Text style={styles.subtitle}>Rider App</Text>
      </Animated.View>

      <View style={styles.loadingContainer}>
        <View style={styles.dots}>
          {[dot1, dot2, dot3].map((dot, i) => (
            <Animated.View key={i} style={[styles.dot, { transform: [{ translateY: dot }] }]} />
          ))}
        </View>
        <Text style={styles.loadingText}>Initializing sequence data...</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.marginMobile,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 20,
    backgroundColor: Colors.onPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  title: {
    ...Typography.headlineLg,
    color: Colors.onPrimary,
    letterSpacing: 2,
    fontSize: 22,
  },
  subtitle: {
    ...Typography.labelMd,
    color: Colors.onPrimary,
    opacity: 0.8,
    marginTop: Spacing.xs,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingBottom: Spacing.lg,
  },
  dots: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: Spacing.sm,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.onPrimary,
  },
  loadingText: {
    ...Typography.detailXs,
    color: Colors.onPrimary,
    opacity: 0.7,
  },
});
