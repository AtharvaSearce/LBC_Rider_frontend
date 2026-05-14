import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../theme';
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
              <MaterialIcons name="call" size={24} color={colors.onPrimary} />
            </TouchableOpacity>
          </View>
          <View style={s.addressRow}>
            <MaterialIcons name="location-on" size={20} color={colors.secondary} />
            <Text style={s.addressText}>{stop.address.text}</Text>
          </View>
        </View>

        {/* Map Preview */}
        <View style={s.mapPreview}>
          <MaterialIcons name="location-on" size={32} color={colors.primary} />
        </View>

        {/* Delivery Info */}
        <View style={s.infoCard}>
          <View style={s.infoHeader}>
            <MaterialIcons name="local-shipping" size={24} color={colors.primary} />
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
              <MaterialIcons name="inventory-2" size={18} color={colors.onSurfaceVariant} />
              <Text style={s.packageText}>{stop.packageDetails}</Text>
            </View>
          </View>
        </View>

        {/* Special Instructions */}
        {stop.specialInstructions ? (
          <View style={s.instructionsCard}>
            <MaterialIcons name="info" size={24} color={colors.tertiaryContainer} />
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
          <MaterialIcons name="check-circle" size={24} color={colors.onPrimary} />
          <Text style={s.deliveredBtnText}>Mark as Delivered</Text>
        </TouchableOpacity>
        <View style={s.secondaryActions}>
          <TouchableOpacity style={s.secondaryBtn} onPress={() => router.push(`/delivery-failed/${stop.id}`)}>
            <MaterialIcons name="cancel" size={20} color={colors.onSurfaceVariant} />
            <Text style={s.secondaryBtnText}>Failed</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.secondaryBtn}>
            <MaterialIcons name="event-repeat" size={20} color={colors.onSurfaceVariant} />
            <Text style={s.secondaryBtnText}>Reschedule</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={s.rtsBtn}>
          <MaterialIcons name="undo" size={18} color={colors.secondary} />
          <Text style={s.rtsBtnText}>Return to Hub (RTS)</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scrollContent: { padding: spacing.md, gap: spacing.gutter, paddingBottom: 280 },
  recipientCard: { backgroundColor: colors.surfaceContainerLowest, borderRadius: borderRadius.md, borderWidth: 1, borderColor: colors.outlineVariant, borderLeftWidth: 2, borderLeftColor: colors.primary, padding: spacing.md, gap: spacing.sm },
  recipientHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  stopLabel: { ...typography.detailSm, color: colors.secondary, letterSpacing: 1, textTransform: 'uppercase' },
  recipientName: { ...typography.headlineLg, color: colors.onSurface, fontWeight: '700' },
  callFab: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  addressRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  addressText: { ...typography.bodyMd, color: colors.onSurfaceVariant, flex: 1, lineHeight: 20 },
  mapPreview: { height: 160, backgroundColor: colors.secondaryContainer, borderRadius: borderRadius.md, borderWidth: 1, borderColor: colors.outlineVariant, alignItems: 'center', justifyContent: 'center' },
  infoCard: { backgroundColor: colors.surfaceContainerLowest, borderRadius: borderRadius.md, borderWidth: 1, borderColor: colors.outlineVariant, padding: spacing.md, gap: spacing.gutter },
  infoHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, borderBottomWidth: 1, borderBottomColor: colors.surfaceContainerHigh, paddingBottom: spacing.sm },
  infoTitle: { ...typography.headlineMd, color: colors.onSurface },
  infoGrid: { flexDirection: 'row', gap: spacing.sm },
  infoItem: { flex: 1, gap: spacing.xs },
  infoLabel: { ...typography.detailXs, color: colors.secondary },
  infoValue: { ...typography.labelMd, color: colors.onSurface },
  codBox: { backgroundColor: colors.surfaceContainer, paddingHorizontal: spacing.sm, paddingVertical: spacing.sm, borderRadius: borderRadius.md, borderWidth: 1, borderColor: colors.outlineVariant },
  codLabel: { ...typography.detailXs, color: colors.secondary, fontWeight: '700', letterSpacing: 0.5, textTransform: 'uppercase' },
  codValue: { ...typography.headlineLg, color: colors.primary, fontWeight: '700' },
  packageRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  packageText: { ...typography.bodyMd, color: colors.onSurfaceVariant },
  instructionsCard: { backgroundColor: colors.surfaceContainerLow, borderRadius: borderRadius.md, borderWidth: 1, borderColor: colors.outlineVariant, padding: spacing.md, flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  instructionsTitle: { ...typography.labelMd, color: colors.onSurface, marginBottom: 2 },
  instructionsText: { ...typography.bodyMd, color: colors.onSurfaceVariant },
  bottomActions: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: colors.surfaceContainerLowest, borderTopWidth: 1, borderTopColor: colors.outlineVariant, padding: spacing.md, gap: spacing.sm },
  deliveredBtn: { height: 48, backgroundColor: colors.primary, borderRadius: borderRadius.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  deliveredBtnText: { ...typography.headlineMd, color: colors.onPrimary },
  secondaryActions: { flexDirection: 'row', gap: spacing.sm },
  secondaryBtn: { flex: 1, height: 48, backgroundColor: colors.surfaceContainerLowest, borderWidth: 1, borderColor: colors.outline, borderRadius: borderRadius.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xs },
  secondaryBtnText: { ...typography.labelMd, color: colors.onSurfaceVariant },
  rtsBtn: { height: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xs },
  rtsBtnText: { ...typography.labelMd, color: colors.secondary },
});
