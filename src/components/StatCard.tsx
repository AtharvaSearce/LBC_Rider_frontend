import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, Elevation } from '../theme';

interface StatCardProps {
  label: string;
  value: string | number;
  color?: string;
  icon?: keyof typeof MaterialIcons.glyphMap;
}

export function StatCard({ label, value, color, icon }: StatCardProps) {
  const valueColor = color || Colors.onSurface;
  return (
    <View style={styles.card}>
      {icon && (
        <View style={styles.watermark}>
          <MaterialIcons name={icon} size={64} color={Colors.onSurface} />
        </View>
      )}
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, { color: valueColor }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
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
    ...Typography.detailXs,
    color: Colors.secondary,
  },
  value: {
    ...Typography.headlineMd,
    color: Colors.onSurface,
  },
});
