import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Typography, Spacing, BorderRadius } from '../theme';

type ChipStatus = 'delivered' | 'completed' | 'pending' | 'failed' | 'rts' | 'in_progress';

interface StatusChipProps {
  status: ChipStatus;
  label?: string;
}

const STATUS_CONFIG: Record<ChipStatus, { bg: string; text: string; label: string }> = {
  delivered: { bg: Colors.statusSuccessLight, text: Colors.statusSuccess, label: 'Delivered' },
  completed: { bg: Colors.statusSuccessLight, text: Colors.statusSuccess, label: 'Delivered' },
  pending: { bg: Colors.statusPendingLight, text: Colors.statusPending, label: 'Pending' },
  failed: { bg: Colors.statusFailedLight, text: Colors.statusFailed, label: 'Failed' },
  rts: { bg: Colors.statusRtsLight, text: Colors.statusRts, label: 'Returned' },
  in_progress: { bg: Colors.primaryFixed, text: Colors.primary, label: 'In Progress' },
};

export function StatusChip({ status, label }: StatusChipProps) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
  return (
    <View style={[styles.chip, { backgroundColor: config.bg }]}>
      <Text style={[styles.label, { color: config.text }]}>{label || config.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  label: {
    ...Typography.detailSm,
    fontWeight: '500',
  },
});
