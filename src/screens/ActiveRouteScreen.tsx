import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, Elevation } from '../theme';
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
            <MaterialIcons name="location-on" size={16} color={Colors.primary} />
            <Text style={styles.currentBadgeText}>Current</Text>
          </View>

          <View style={styles.stopInfo}>
            <Text style={styles.stopLabel}>Stop {stop.sequence}</Text>
            <Text style={styles.stopName}>{stop.recipient.name}</Text>
            <View style={styles.addressRow}>
              <MaterialIcons name="map" size={20} color={Colors.secondary} />
              <Text style={styles.stopAddress}>{stop.address.text}</Text>
            </View>
          </View>

          <View style={styles.detailsGrid}>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Distance</Text>
              <Text style={styles.detailValue}>{stop.distanceKm} km away</Text>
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
              <Text style={[styles.detailValue, { color: Colors.primary }]}>₱{stop.codAmount.toLocaleString()}</Text>
            </View>
          </View>

          {/* Mini Map Preview */}
          <View style={styles.miniMap}>
            <MaterialIcons name="map" size={48} color={Colors.secondary} />
            <Text style={styles.miniMapText}>Route Preview</Text>
            <TouchableOpacity style={styles.navigateBtn}>
              <MaterialIcons name="navigation" size={16} color={Colors.primary} />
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
              <Text style={styles.nextStopDistance}>{ns.distanceKm} km{'\n'}{ns.eta}</Text>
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
  container: { flex: 1, backgroundColor: Colors.surfaceContainerLowest },
  scrollContent: { padding: Spacing.md, gap: Spacing.lg, paddingBottom: 100 },
  progressSection: { gap: Spacing.sm },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  activeRouteTitle: { ...Typography.headlineLg, color: Colors.onSurface },
  progressLabel: { ...Typography.labelMd, color: Colors.secondary },
  progressBar: { height: 8, backgroundColor: Colors.surfaceContainerHigh, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: Colors.primary, borderRadius: 4 },
  stopCard: { backgroundColor: Colors.surfaceContainerLowest, borderLeftWidth: 2, borderLeftColor: Colors.primary, borderWidth: 1, borderColor: Colors.secondaryFixedDim, borderRadius: BorderRadius.md, padding: Spacing.md, gap: Spacing.md, position: 'relative' },
  currentBadge: { position: 'absolute', top: Spacing.md, right: Spacing.md, flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, backgroundColor: Colors.primaryFixed, paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs, borderRadius: BorderRadius.full },
  currentBadgeText: { ...Typography.labelMd, color: Colors.primary },
  stopInfo: { gap: Spacing.xs },
  stopLabel: { ...Typography.labelMd, color: Colors.secondary },
  stopName: { ...Typography.headlineLg, color: Colors.onSurface },
  addressRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.xs, marginTop: Spacing.xs },
  stopAddress: { ...Typography.bodyMd, color: Colors.onSurfaceVariant, flex: 1 },
  detailsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, borderTopWidth: 1, borderBottomWidth: 1, borderColor: Colors.surfaceContainerHigh, paddingVertical: Spacing.md },
  detailItem: { width: '48%' },
  detailLabel: { ...Typography.detailSm, color: Colors.secondary },
  detailValue: { ...Typography.headlineMd, color: Colors.onSurface },
  miniMap: { height: 128, backgroundColor: Colors.surfaceContainerHigh, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.secondaryFixedDim, alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' },
  miniMapText: { ...Typography.detailSm, color: Colors.secondary, marginTop: 4 },
  navigateBtn: { position: 'absolute', bottom: Spacing.sm, right: Spacing.sm, flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, backgroundColor: Colors.surfaceContainerLowest, paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs, borderRadius: BorderRadius.sm, borderWidth: 1, borderColor: Colors.secondaryFixedDim },
  navigateBtnText: { ...Typography.labelMd, color: Colors.primary },
  nextSection: { gap: Spacing.sm },
  nextTitle: { ...Typography.headlineMd, color: Colors.onSurface },
  nextStopCard: { backgroundColor: Colors.surfaceContainerLowest, borderWidth: 1, borderColor: Colors.secondaryFixedDim, borderRadius: BorderRadius.md, padding: Spacing.sm, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', ...Elevation.sm },
  nextStopLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, flex: 1 },
  nextStopBadge: { width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.surfaceContainerHigh, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Colors.secondaryFixedDim },
  nextStopBadgeText: { ...Typography.labelMd, color: Colors.secondary },
  nextStopName: { ...Typography.labelMd, color: Colors.onSurface },
  nextStopAddress: { ...Typography.detailSm, color: Colors.secondary },
  nextStopDistance: { ...Typography.detailSm, color: Colors.secondary, textAlign: 'right' },
  arrivedBtn: { height: 48, backgroundColor: Colors.primary, borderRadius: BorderRadius.md, alignItems: 'center', justifyContent: 'center', ...Elevation.sm },
  arrivedBtnText: { ...Typography.headlineMd, color: Colors.onPrimary },
});
