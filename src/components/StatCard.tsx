import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius, elevation } from '../theme';

interface StatCardProps {
  label: string;
  value: string | number;
  color?: string;
  icon?: keyof typeof MaterialIcons.glyphMap;
}

export function StatCard({ label, value, color, icon }: StatCardProps) {
  const valueColor = color || colors.onSurface;
  return (
    <View style={styles.card}>
      {icon && (
        <View style={styles.watermark}>
          <MaterialIcons name={icon} size={64} color={colors.onSurface} />
        </View>
      )}
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, { color: valueColor }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: borderRadius.md,
    padding: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  watermark: {
    position: 'absolute',
    right: -8,
    top: -8,
    opacity: 0.05,
  },
  label: {
    ...typography.detailXs,
    color: colors.secondary,
  },
  value: {
    ...typography.headlineMd,
    color: colors.onSurface,
  },
});
