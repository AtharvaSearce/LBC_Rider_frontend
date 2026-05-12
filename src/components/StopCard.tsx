import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, Elevation } from '../theme';
import { Stop } from '../types';

type StopCardVariant = 'completed' | 'current' | 'pending';

interface StopCardProps {
  stop: Stop;
  variant: StopCardVariant;
  onPress: () => void;
  onNavigate?: () => void;
  onCall?: () => void;
}

export function StopCard({ stop, variant, onPress, onNavigate, onCall }: StopCardProps) {
  const isCompleted = variant === 'completed';
  const isCurrent = variant === 'current';

  return (
    <TouchableOpacity
      style={[
        styles.card,
        isCurrent && styles.currentCard,
        isCompleted && styles.completedCard,
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {isCurrent && (
        <View style={styles.nextBadge}>
          <Text style={styles.nextBadgeText}>NEXT STOP</Text>
        </View>
      )}

      <View style={styles.row}>
        {/* Sequence Number & Status Icon */}
        <View style={styles.sequenceCol}>
          <Text style={[styles.sequenceNumber, isCurrent && styles.currentSequence]}>
            {String(stop.sequence).padStart(2, '0')}
          </Text>
          {isCompleted && (
            <MaterialIcons name="check-circle" size={20} color={Colors.tertiaryContainer} />
          )}
          {isCurrent && (
            <MaterialIcons name="location-on" size={20} color={Colors.primary} />
          )}
          {!isCompleted && !isCurrent && (
            <MaterialIcons name="radio-button-unchecked" size={20} color={Colors.secondary} />
          )}
        </View>

        {/* Content */}
        <View style={styles.content}>
          <View style={styles.headerRow}>
            <View style={styles.nameCol}>
              <Text style={[styles.name, isCurrent && styles.currentName]}>
                {stop.recipient.name}
              </Text>
              <Text style={styles.tracking}>{stop.trackingNumber}</Text>
            </View>
            <Text style={[styles.distance, isCurrent && styles.currentDistance]}>
              {stop.distanceKm < 1 ? `${(stop.distanceKm * 1000).toFixed(0)} m` : `${stop.distanceKm.toFixed(1)} km`}
            </Text>
          </View>

          <Text style={[styles.address, isCurrent && styles.currentAddress]} numberOfLines={isCurrent ? 2 : 1}>
            {stop.address.text}
          </Text>

          {/* Action buttons for current stop */}
          {isCurrent && (
            <View style={styles.actions}>
              <TouchableOpacity style={styles.navigateBtn} onPress={onNavigate}>
                <MaterialIcons name="directions" size={20} color={Colors.onPrimary} />
                <Text style={styles.navigateBtnText}>Navigate</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.callBtn} onPress={onCall}>
                <MaterialIcons name="call" size={20} color={Colors.onSurface} />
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
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
  },
  currentCard: {
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
    ...Elevation.sm,
    position: 'relative',
    overflow: 'hidden',
  },
  completedCard: {
    opacity: 0.7,
  },
  nextBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderBottomLeftRadius: BorderRadius.md,
  },
  nextBadgeText: {
    ...Typography.detailXs,
    color: Colors.onPrimary,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  sequenceCol: {
    alignItems: 'center',
    width: 32,
    gap: Spacing.xs,
  },
  sequenceNumber: {
    ...Typography.headlineMd,
    color: Colors.secondary,
  },
  currentSequence: {
    color: Colors.primary,
  },
  content: {
    flex: 1,
    paddingRight: Spacing.md,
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
    ...Typography.labelMd,
    color: Colors.onSurface,
  },
  currentName: {
    ...Typography.headlineMd,
    color: Colors.onSurface,
  },
  tracking: {
    ...Typography.detailSm,
    color: Colors.secondary,
  },
  distance: {
    ...Typography.detailSm,
    color: Colors.secondary,
  },
  currentDistance: {
    ...Typography.labelMd,
    color: Colors.primary,
    fontWeight: '700',
  },
  address: {
    ...Typography.detailSm,
    color: Colors.secondary,
    marginTop: Spacing.sm,
  },
  currentAddress: {
    ...Typography.bodyMd,
    color: Colors.onSurface,
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  navigateBtn: {
    flex: 1,
    height: 48,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
  },
  navigateBtnText: {
    ...Typography.labelMd,
    color: Colors.onPrimary,
  },
  callBtn: {
    width: 48,
    height: 48,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
