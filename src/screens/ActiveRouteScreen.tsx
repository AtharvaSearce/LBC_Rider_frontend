import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius, elevation } from '../theme';
import { useManifest } from '../store/manifestStore';
import { useGeofencing } from '../hooks/useGeofencing';
import { TopAppBar } from '../components/TopAppBar';
import { GeofenceWarningModal } from '../components/GeofenceWarningModal';

export function ActiveRouteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { state, currentStop } = useManifest();
  const { checkArrival, isChecking, lastResult } = useGeofencing();
  const [showGeofenceWarning, setShowGeofenceWarning] = useState(false);

  const manifest = state.manifest;
  const stop = manifest?.stops.find(s => s.id === id) || currentStop;
  const completedCount = manifest?.completedStops || 0;
  const totalCount = manifest?.totalStops || 0;
  const progressPct = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  // Next stops after current
  const nextStops = manifest?.stops
    .filter(s => s.status === 'pending' && s.id !== stop?.id)
    .slice(0, 2) || [];

  const handleArrivedPress = async () => {
    if (!stop) return;
    const result = await checkArrival(stop.address.lat, stop.address.lng);
    if (result.isWithinRadius) {
      router.push(`/stop-detail/${stop.id}`);
    } else {
      setShowGeofenceWarning(true);
    }
  };

  const handleGeofenceOverride = (reason: string) => {
    setShowGeofenceWarning(false);
    if (stop) {
      router.push(`/stop-detail/${stop.id}`);
    }
  };

  if (!stop) return <View style={styles.container}><Text>Stop not found</Text></View>;

  return (
    <SafeAreaView style={styles.container}>
      <TopAppBar />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Progress */}
        <View style={styles.progressSection}>
          <View style={styles.progressHeader}>
            <Text style={styles.activeRouteTitle}>Active Route</Text>
            <Text style={styles.progressLabel}>{completedCount}/{totalCount} Completed</Text>
          </View>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
          </View>
        </View>

        {/* Current Stop Card */}
        <View style={styles.stopCard}>
          <View style={styles.currentBadge}>
            <MaterialIcons name="location-on" size={16} color={colors.primary} />
            <Text style={styles.currentBadgeText}>Current</Text>
          </View>

          <View style={styles.stopInfo}>
            <Text style={styles.stopLabel}>Stop {stop.sequence}</Text>
            <Text style={styles.stopName}>{stop.recipient.name}</Text>
            <View style={styles.addressRow}>
              <MaterialIcons name="map" size={20} color={colors.secondary} />
              <Text style={styles.stopAddress}>{stop.address.text}</Text>
            </View>
          </View>

          <View style={styles.detailsGrid}>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Distance</Text>
              <Text style={styles.detailValue}>{stop.distance} km away</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>ETA</Text>
              <Text style={styles.detailValue}>{stop.eta}</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Tracking Number</Text>
              <Text style={styles.detailValue}>{stop.trackingNumber}</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>COD Amount</Text>
              <Text style={[styles.detailValue, { color: colors.primary }]}>₱{stop.codAmount.toLocaleString()}</Text>
            </View>
          </View>

          {/* Mini Map Preview */}
          <View style={styles.miniMap}>
            <MaterialIcons name="map" size={48} color={colors.secondary} />
            <Text style={styles.miniMapText}>Route Preview</Text>
            <TouchableOpacity style={styles.navigateBtn}>
              <MaterialIcons name="navigation" size={16} color={colors.primary} />
              <Text style={styles.navigateBtnText}>Navigate</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Next Stops */}
        <View style={styles.nextSection}>
          <Text style={styles.nextTitle}>Next Stops</Text>
          {nextStops.map(ns => (
            <View key={ns.id} style={styles.nextStopCard}>
              <View style={styles.nextStopLeft}>
                <View style={styles.nextStopBadge}>
                  <Text style={styles.nextStopBadgeText}>{ns.sequence}</Text>
                </View>
                <View>
                  <Text style={styles.nextStopName}>{ns.recipient.name}</Text>
                  <Text style={styles.nextStopAddress}>{ns.address.text}</Text>
                </View>
              </View>
              <Text style={styles.nextStopDistance}>{ns.distance} km{'\n'}{ns.eta}</Text>
            </View>
          ))}
        </View>

        {/* Arrived Button */}
        <TouchableOpacity style={styles.arrivedBtn} onPress={handleArrivedPress} disabled={isChecking}>
          <Text style={styles.arrivedBtnText}>{isChecking ? 'Checking location...' : 'Arrived at Stop'}</Text>
        </TouchableOpacity>
      </ScrollView>

      <GeofenceWarningModal
        visible={showGeofenceWarning}
        distanceMeters={lastResult?.distanceMeters || 0}
        onClose={() => setShowGeofenceWarning(false)}
        onOverride={handleGeofenceOverride}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surfaceContainerLowest },
  scrollContent: { padding: spacing.md, gap: spacing.lg, paddingBottom: 100 },
  progressSection: { gap: spacing.sm },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  activeRouteTitle: { ...typography.headlineLg, color: colors.onSurface },
  progressLabel: { ...typography.labelMd, color: colors.secondary },
  progressBar: { height: 8, backgroundColor: colors.surfaceContainerHigh, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: colors.primary, borderRadius: 4 },
  stopCard: { backgroundColor: colors.surfaceContainerLowest, borderLeftWidth: 2, borderLeftColor: colors.primary, borderWidth: 1, borderColor: colors.secondaryFixedDim, borderRadius: borderRadius.md, padding: spacing.md, gap: spacing.md, position: 'relative' },
  currentBadge: { position: 'absolute', top: spacing.md, right: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.xs, backgroundColor: colors.primaryFixed, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: borderRadius.full },
  currentBadgeText: { ...typography.labelMd, color: colors.primary },
  stopInfo: { gap: spacing.xs },
  stopLabel: { ...typography.labelMd, color: colors.secondary },
  stopName: { ...typography.headlineLg, color: colors.onSurface },
  addressRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.xs, marginTop: spacing.xs },
  stopAddress: { ...typography.bodyMd, color: colors.onSurfaceVariant, flex: 1 },
  detailsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.surfaceContainerHigh, paddingVertical: spacing.md },
  detailItem: { width: '48%' },
  detailLabel: { ...typography.detailSm, color: colors.secondary },
  detailValue: { ...typography.headlineMd, color: colors.onSurface },
  miniMap: { height: 128, backgroundColor: colors.surfaceContainerHigh, borderRadius: borderRadius.md, borderWidth: 1, borderColor: colors.secondaryFixedDim, alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' },
  miniMapText: { ...typography.detailSm, color: colors.secondary, marginTop: 4 },
  navigateBtn: { position: 'absolute', bottom: spacing.sm, right: spacing.sm, flexDirection: 'row', alignItems: 'center', gap: spacing.xs, backgroundColor: colors.surfaceContainerLowest, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: borderRadius.sm, borderWidth: 1, borderColor: colors.secondaryFixedDim },
  navigateBtnText: { ...typography.labelMd, color: colors.primary },
  nextSection: { gap: spacing.sm },
  nextTitle: { ...typography.headlineMd, color: colors.onSurface },
  nextStopCard: { backgroundColor: colors.surfaceContainerLowest, borderWidth: 1, borderColor: colors.secondaryFixedDim, borderRadius: borderRadius.md, padding: spacing.sm, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', ...elevation.sm },
  nextStopLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flex: 1 },
  nextStopBadge: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.surfaceContainerHigh, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.secondaryFixedDim },
  nextStopBadgeText: { ...typography.labelMd, color: colors.secondary },
  nextStopName: { ...typography.labelMd, color: colors.onSurface },
  nextStopAddress: { ...typography.detailSm, color: colors.secondary },
  nextStopDistance: { ...typography.detailSm, color: colors.secondary, textAlign: 'right' },
  arrivedBtn: { height: 48, backgroundColor: colors.primary, borderRadius: borderRadius.md, alignItems: 'center', justifyContent: 'center', ...elevation.sm },
  arrivedBtnText: { ...typography.headlineMd, color: colors.onPrimary },
});
