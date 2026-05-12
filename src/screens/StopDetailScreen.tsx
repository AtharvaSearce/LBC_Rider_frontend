import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius } from '../theme';
import { useManifest } from '../store/manifestStore';
import { TopAppBar } from '../components/TopAppBar';

export function StopDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { state } = useManifest();
  const stop = state.manifest?.stops.find(s => s.id === id);

  if (!stop) return <View style={s.container}><Text>Stop not found</Text></View>;

  return (
    <SafeAreaView style={s.container}>
      <TopAppBar />
      <ScrollView contentContainerStyle={s.scrollContent}>
        {/* Recipient Card */}
        <View style={s.recipientCard}>
          <View style={s.recipientHeader}>
            <View>
              <Text style={s.stopLabel}>STOP {stop.sequence}</Text>
              <Text style={s.recipientName}>{stop.recipient.name}</Text>
            </View>
            <TouchableOpacity style={s.callFab}>
              <MaterialIcons name="call" size={24} color={Colors.onPrimary} />
            </TouchableOpacity>
          </View>
          <View style={s.addressRow}>
            <MaterialIcons name="location-on" size={20} color={Colors.secondary} />
            <Text style={s.addressText}>{stop.address.text}</Text>
          </View>
        </View>

        {/* Map Preview */}
        <View style={s.mapPreview}>
          <MaterialIcons name="location-on" size={32} color={Colors.primary} />
        </View>

        {/* Delivery Info */}
        <View style={s.infoCard}>
          <View style={s.infoHeader}>
            <MaterialIcons name="local-shipping" size={24} color={Colors.primary} />
            <Text style={s.infoTitle}>Delivery Information</Text>
          </View>
          <View style={s.infoGrid}>
            <View style={s.infoItem}>
              <Text style={s.infoLabel}>Tracking No.</Text>
              <Text style={s.infoValue}>{stop.trackingNumber}</Text>
            </View>
            <View style={s.infoItem}>
              <Text style={s.infoLabel}>Service Type</Text>
              <Text style={s.infoValue}>{stop.serviceType}</Text>
            </View>
          </View>
          <View style={s.codBox}>
            <Text style={s.codLabel}>COD AMOUNT TO COLLECT</Text>
            <Text style={s.codValue}>₱{stop.codAmount.toLocaleString()}</Text>
          </View>
          <View style={s.infoItem}>
            <Text style={s.infoLabel}>Package Details</Text>
            <View style={s.packageRow}>
              <MaterialIcons name="inventory-2" size={18} color={Colors.onSurfaceVariant} />
              <Text style={s.packageText}>{stop.packageDetails}</Text>
            </View>
          </View>
        </View>

        {/* Special Instructions */}
        {stop.specialInstructions ? (
          <View style={s.instructionsCard}>
            <MaterialIcons name="info" size={24} color={Colors.tertiaryContainer} />
            <View style={{ flex: 1 }}>
              <Text style={s.instructionsTitle}>Special Instructions</Text>
              <Text style={s.instructionsText}>{stop.specialInstructions}</Text>
            </View>
          </View>
        ) : null}
      </ScrollView>

      {/* Bottom Actions */}
      <View style={s.bottomActions}>
        <TouchableOpacity style={s.deliveredBtn} onPress={() => router.push(`/delivery-success/${stop.id}`)}>
          <MaterialIcons name="check-circle" size={24} color={Colors.onPrimary} />
          <Text style={s.deliveredBtnText}>Mark as Delivered</Text>
        </TouchableOpacity>
        <View style={s.secondaryActions}>
          <TouchableOpacity style={s.secondaryBtn} onPress={() => router.push(`/delivery-failed/${stop.id}`)}>
            <MaterialIcons name="cancel" size={20} color={Colors.onSurfaceVariant} />
            <Text style={s.secondaryBtnText}>Failed</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.secondaryBtn}>
            <MaterialIcons name="event-repeat" size={20} color={Colors.onSurfaceVariant} />
            <Text style={s.secondaryBtnText}>Reschedule</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={s.rtsBtn}>
          <MaterialIcons name="undo" size={18} color={Colors.secondary} />
          <Text style={s.rtsBtnText}>Return to Hub (RTS)</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollContent: { padding: Spacing.md, gap: Spacing.gutter, paddingBottom: 280 },
  recipientCard: { backgroundColor: Colors.surfaceContainerLowest, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.outlineVariant, borderLeftWidth: 2, borderLeftColor: Colors.primary, padding: Spacing.md, gap: Spacing.sm },
  recipientHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  stopLabel: { ...Typography.detailSm, color: Colors.secondary, letterSpacing: 1, textTransform: 'uppercase' },
  recipientName: { ...Typography.headlineLg, color: Colors.onSurface, fontWeight: '700' },
  callFab: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  addressRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm },
  addressText: { ...Typography.bodyMd, color: Colors.onSurfaceVariant, flex: 1, lineHeight: 20 },
  mapPreview: { height: 160, backgroundColor: Colors.secondaryContainer, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.outlineVariant, alignItems: 'center', justifyContent: 'center' },
  infoCard: { backgroundColor: Colors.surfaceContainerLowest, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.outlineVariant, padding: Spacing.md, gap: Spacing.gutter },
  infoHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, borderBottomWidth: 1, borderBottomColor: Colors.surfaceContainerHigh, paddingBottom: Spacing.sm },
  infoTitle: { ...Typography.headlineMd, color: Colors.onSurface },
  infoGrid: { flexDirection: 'row', gap: Spacing.sm },
  infoItem: { flex: 1, gap: Spacing.xs },
  infoLabel: { ...Typography.detailXs, color: Colors.secondary },
  infoValue: { ...Typography.labelMd, color: Colors.onSurface },
  codBox: { backgroundColor: Colors.surfaceContainer, paddingHorizontal: Spacing.sm, paddingVertical: Spacing.sm, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.outlineVariant },
  codLabel: { ...Typography.detailXs, color: Colors.secondary, fontWeight: '700', letterSpacing: 0.5, textTransform: 'uppercase' },
  codValue: { ...Typography.headlineLg, color: Colors.primary, fontWeight: '700' },
  packageRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  packageText: { ...Typography.bodyMd, color: Colors.onSurfaceVariant },
  instructionsCard: { backgroundColor: Colors.surfaceContainerLow, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.outlineVariant, padding: Spacing.md, flexDirection: 'row', gap: Spacing.sm, alignItems: 'flex-start' },
  instructionsTitle: { ...Typography.labelMd, color: Colors.onSurface, marginBottom: 2 },
  instructionsText: { ...Typography.bodyMd, color: Colors.onSurfaceVariant },
  bottomActions: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: Colors.surfaceContainerLowest, borderTopWidth: 1, borderTopColor: Colors.outlineVariant, padding: Spacing.md, gap: Spacing.sm },
  deliveredBtn: { height: 48, backgroundColor: Colors.primary, borderRadius: BorderRadius.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm },
  deliveredBtnText: { ...Typography.headlineMd, color: Colors.onPrimary },
  secondaryActions: { flexDirection: 'row', gap: Spacing.sm },
  secondaryBtn: { flex: 1, height: 48, backgroundColor: Colors.surfaceContainerLowest, borderWidth: 1, borderColor: Colors.outline, borderRadius: BorderRadius.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.xs },
  secondaryBtnText: { ...Typography.labelMd, color: Colors.onSurfaceVariant },
  rtsBtn: { height: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.xs },
  rtsBtnText: { ...Typography.labelMd, color: Colors.secondary },
});
