import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius, elevation } from '../theme';
import type { Stop } from '../types';

interface StopCardProps {
  stop: Stop;
  variant: 'completed' | 'active' | 'pending' | 'failed';
  onPress?: () => void;
  onNavigate?: () => void;
  onCall?: () => void;
}

export function StopCard({ stop, variant, onPress, onNavigate, onCall }: StopCardProps) {
  const isActive = variant === 'active';
  const isCompleted = variant === 'completed';
  const isFailed = variant === 'failed';

  return (
    <TouchableOpacity
      style={[
        styles.card,
        isActive && styles.activeCard,
        isCompleted && styles.completedCard,
        isFailed && styles.failedCard,
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {isActive && (
        <View style={styles.nextStopBadge}>
          <Text style={styles.nextStopText}>NEXT STOP</Text>
        </View>
      )}

      <View style={styles.content}>
        <View style={styles.sequenceCol}>
          <Text style={[
            styles.sequenceNumber,
            isActive && { color: colors.primary },
            isFailed && { color: colors.error },
          ]}>
            {String(stop.sequence).padStart(2, '0')}
          </Text>
          {isCompleted ? (
            <MaterialIcons name="check-circle" size={20} color={colors.tertiaryContainer} />
          ) : isActive ? (
            <MaterialIcons name="location-on" size={20} color={colors.primary} />
          ) : isFailed ? (
            <MaterialIcons name="cancel" size={20} color={colors.error} />
          ) : (
            <MaterialIcons name="radio-button-unchecked" size={20} color={colors.secondary} />
          )}
        </View>

        <View style={[styles.details, isActive && { paddingRight: spacing.md }]}>
          <View style={styles.headerRow}>
            <View style={styles.nameCol}>
              <Text style={[isActive ? styles.nameActive : styles.name]}>
                {stop.recipient.name}
              </Text>
              <Text style={styles.tracking}>{stop.trackingNumber}</Text>
            </View>
            <Text style={[styles.distance, isActive && { color: colors.primary, fontWeight: '700' }]}>
              {stop.distance ? `${stop.distance} km` : ''}
            </Text>
          </View>

          <Text style={[isActive ? styles.addressActive : styles.address]} numberOfLines={isActive ? 3 : 1}>
            {stop.address.text}
          </Text>

          {isActive && (
            <View style={styles.actionRow}>
              <TouchableOpacity style={styles.navigateBtn} onPress={onNavigate}>
                <MaterialIcons name="navigation" size={20} color={colors.onPrimary} />
                <Text style={styles.navigateBtnText}>Start Route</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.callBtn} onPress={onCall}>
                <MaterialIcons name="call" size={20} color={colors.onSurface} />
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: borderRadius.default,
    padding: spacing.md,
  },
  activeCard: {
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
    ...elevation.sm,
    overflow: 'hidden',
  },
  completedCard: {
    opacity: 0.7,
  },
  failedCard: {
    borderLeftWidth: 4,
    borderLeftColor: colors.error,
    opacity: 0.85,
  },
  nextStopBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderBottomLeftRadius: borderRadius.default,
  },
  nextStopText: {
    ...typography.detailXs,
    color: colors.onPrimary,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  content: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'flex-start',
  },
  sequenceCol: {
    width: 32,
    alignItems: 'center',
    flexShrink: 0,
  },
  sequenceNumber: {
    ...typography.headlineMd,
    color: colors.secondary,
    marginBottom: spacing.xs,
  },
  details: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  nameCol: {
    flex: 1,
  },
  name: {
    ...typography.labelMd,
    color: colors.onSurface,
  },
  nameActive: {
    ...typography.headlineMd,
    color: colors.onSurface,
  },
  tracking: {
    ...typography.detailSm,
    color: colors.secondary,
  },
  distance: {
    ...typography.detailSm,
    color: colors.secondary,
  },
  address: {
    ...typography.detailSm,
    color: colors.secondary,
    marginTop: spacing.sm,
  },
  addressActive: {
    ...typography.bodyMd,
    color: colors.onSurface,
    marginTop: spacing.sm,
  },
  actionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  navigateBtn: {
    flex: 1,
    height: 48,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.default,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  navigateBtnText: {
    ...typography.labelMd,
    color: colors.onPrimary,
  },
  callBtn: {
    width: 48,
    height: 48,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: borderRadius.default,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
