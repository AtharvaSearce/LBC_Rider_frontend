import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, typography, spacing } from '../theme';
import type { StopStatus } from '../types';

interface StatusChipProps {
  status: StopStatus | 'in_progress' | 'delivered' | 'returned';
  size?: 'sm' | 'md';
}

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; icon: keyof typeof MaterialIcons.glyphMap }> = {
  completed: { label: 'Delivered', color: colors.success, bg: colors.successLight, icon: 'check-circle' },
  delivered: { label: 'Delivered', color: colors.success, bg: colors.successLight, icon: 'check-circle' },
  pending: { label: 'Pending', color: colors.pending, bg: colors.pendingLight, icon: 'schedule' },
  in_progress: { label: 'In Progress', color: colors.primary, bg: colors.primaryFixed, icon: 'local-shipping' },
  failed: { label: 'Failed', color: colors.failed, bg: colors.failedLight, icon: 'cancel' },
  rts: { label: 'Returned', color: colors.rts, bg: colors.rtsLight, icon: 'undo' },
  returned: { label: 'Returned', color: colors.rts, bg: colors.rtsLight, icon: 'undo' },
};

export function StatusChip({ status, size = 'sm' }: StatusChipProps) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
  const isSmall = size === 'sm';

  return (
    <View style={[styles.chip, { backgroundColor: config.bg }, isSmall && styles.chipSmall]}>
      <MaterialIcons name={config.icon} size={isSmall ? 12 : 16} color={config.color} />
      <Text style={[styles.label, { color: config.color }, isSmall && styles.labelSmall]}>
        {config.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 9999,
  },
  chipSmall: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  label: {
    ...typography.labelMd,
    fontSize: 12,
  },
  labelSmall: {
    fontSize: 10,
  },
});
