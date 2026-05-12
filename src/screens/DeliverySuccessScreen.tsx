import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius } from '../theme';
import { useManifest } from '../store/manifestStore';

export function DeliverySuccessScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { state, dispatch } = useManifest();
  const stop = state.manifest?.stops.find(s => s.id === id);
  const nextPending = state.manifest?.stops.find(s => s.status === 'pending' && s.id !== id);

  const handleComplete = () => {
    if (stop) {
      dispatch({
        type: 'COMPLETE_DELIVERY',
        payload: {
          stopId: stop.id,
          result: { stopId: stop.id, outcome: 'completed', timestamp: new Date().toISOString(), codCollected: stop.codAmount },
        },
      });
      dispatch({ type: 'ADVANCE_TO_NEXT_STOP' });
    }
  };

  const handleContinue = () => {
    handleComplete();
    if (nextPending) {
      router.replace(`/active-route/${nextPending.id}`);
    } else {
      router.replace('/(tabs)');
    }
  };

  if (!stop) return null;

  return (
    <SafeAreaView style={s.container}>
      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} style={s.closeBtn}>
          <MaterialIcons name="close" size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Delivery Success</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView contentContainerStyle={s.scrollContent}>
        {/* Success Icon */}
        <View style={s.successSection}>
          <View style={s.successCircle}>
            <MaterialIcons name="check" size={40} color={Colors.statusSuccess} />
          </View>
          <Text style={s.successTitle}>Delivery Completed!</Text>
          <Text style={s.successSubtitle}>The item has been delivered successfully.</Text>
        </View>

        {/* Summary Card */}
        <View style={s.summaryCard}>
          <View style={s.summaryRow}><MaterialIcons name="person-outline" size={24} color="#9E9E9E" /><View style={s.summaryContent}><Text style={s.summaryLabel}>Recipient</Text><Text style={s.summaryValue}>{stop.recipient.name}</Text></View></View>
          <View style={s.divider} />
          <View style={s.summaryRow}><MaterialIcons name="qr-code" size={24} color="#9E9E9E" /><View style={s.summaryContent}><Text style={s.summaryLabel}>Tracking No.</Text><Text style={s.summaryValue}>{stop.trackingNumber}</Text></View></View>
          <View style={s.divider} />
          <View style={s.summaryRow}><MaterialIcons name="payments" size={24} color="#9E9E9E" /><View style={s.summaryContent}><Text style={s.summaryLabel}>COD Collected</Text><Text style={[s.summaryValue, { color: Colors.statusSuccess, fontSize: 18 }]}>₱{stop.codAmount.toLocaleString()}</Text></View></View>
          <View style={s.divider} />
          <View style={s.summaryRow}><MaterialIcons name="schedule" size={24} color="#9E9E9E" /><View style={s.summaryContent}><Text style={s.summaryLabel}>Completed At</Text><Text style={s.summaryValue}>{new Date().toLocaleString()}</Text></View></View>
        </View>

        {/* Proof Section */}
        <View>
          <Text style={s.sectionLabel}>PROOF OF DELIVERY</Text>
          <View style={s.proofGrid}>
            <View style={s.proofBox}><Text style={s.proofBoxLabel}>Signature</Text><View style={s.proofPlaceholder}><MaterialIcons name="gesture" size={32} color="#BDBDBD" /></View></View>
            <View style={s.proofBox}><Text style={s.proofBoxLabel}>Photo</Text><View style={s.proofPlaceholder}><MaterialIcons name="photo-camera" size={32} color="#BDBDBD" /></View></View>
          </View>
        </View>

        {/* Sync Status */}
        <View style={s.syncBar}>
          <MaterialIcons name="cloud-upload" size={20} color={Colors.statusSuccess} />
          <View style={{ flex: 1 }}><Text style={s.syncText}>Data posted to server successfully</Text><Text style={s.syncTime}>{new Date().toLocaleString()}</Text></View>
          <MaterialIcons name="check-circle-outline" size={20} color={Colors.statusSuccess} />
        </View>

        {/* Next Stop */}
        {nextPending && (
          <View>
            <Text style={s.sectionLabel}>NEXT STOP</Text>
            <View style={s.nextStopCard}>
              <View style={s.nextStopBadge}><Text style={s.nextStopBadgeText}>{nextPending.sequence}</Text></View>
              <View style={{ flex: 1 }}><Text style={s.nextStopName}>{nextPending.recipient.name}</Text><Text style={s.nextStopAddr}>{nextPending.address.text}</Text></View>
              <View style={{ alignItems: 'flex-end' }}><Text style={s.nextStopDist}>{nextPending.distanceKm} km</Text><Text style={s.nextStopDistLabel}>away</Text></View>
            </View>
          </View>
        )}

        {/* Actions */}
        <View style={s.actions}>
          <TouchableOpacity style={s.continueBtn} onPress={handleContinue}>
            <Text style={s.continueBtnText}>Continue to Next Stop</Text>
            <MaterialIcons name="arrow-forward" size={20} color={Colors.white} />
          </TouchableOpacity>
          <TouchableOpacity style={s.backBtn} onPress={() => { handleComplete(); router.replace('/(tabs)'); }}>
            <MaterialIcons name="map" size={20} color="#666" />
            <Text style={s.backBtnText}>Back to Route</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  header: { backgroundColor: Colors.primaryContainer, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 16 },
  closeBtn: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { ...Typography.headlineMd, color: Colors.white, fontSize: 18 },
  scrollContent: { padding: 16, gap: 20, paddingBottom: 100 },
  successSection: { alignItems: 'center' },
  successCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.statusSuccessLight, borderWidth: 4, borderColor: Colors.statusSuccess, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  successTitle: { fontSize: 22, fontWeight: '700', color: Colors.statusSuccess },
  successSubtitle: { ...Typography.detailSm, color: '#666', marginTop: 4 },
  summaryCard: { backgroundColor: '#FFF', borderRadius: 16, borderWidth: 1, borderColor: '#F0F0F0', overflow: 'hidden' },
  summaryRow: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 },
  summaryContent: { flex: 1 },
  summaryLabel: { ...Typography.detailXs, color: '#999' },
  summaryValue: { ...Typography.labelMd, color: '#333', fontWeight: '600' },
  divider: { height: 1, backgroundColor: '#F5F5F5' },
  sectionLabel: { ...Typography.detailXs, color: '#999', fontWeight: '600', letterSpacing: 1, marginBottom: 12 },
  proofGrid: { flexDirection: 'row', gap: 16 },
  proofBox: { flex: 1 },
  proofBoxLabel: { ...Typography.detailSm, color: '#666', marginBottom: 8 },
  proofPlaceholder: { height: 96, borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 12, backgroundColor: '#FAFAFA', alignItems: 'center', justifyContent: 'center' },
  syncBar: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: Colors.statusSuccessLight, borderWidth: 1, borderColor: '#C8E6C9', borderRadius: 16, padding: 12 },
  syncText: { ...Typography.detailSm, color: Colors.statusSuccess, fontWeight: '500' },
  syncTime: { ...Typography.detailXs, color: `${Colors.statusSuccess}CC` },
  nextStopCard: { backgroundColor: '#FFF', borderRadius: 16, borderWidth: 1, borderColor: '#F0F0F0', padding: 16, flexDirection: 'row', alignItems: 'center', gap: 16 },
  nextStopBadge: { width: 48, height: 48, borderRadius: 24, borderWidth: 2, borderColor: Colors.statusPending, backgroundColor: Colors.statusPendingLight, alignItems: 'center', justifyContent: 'center' },
  nextStopBadgeText: { fontSize: 16, fontWeight: '700', color: Colors.statusPending },
  nextStopName: { ...Typography.labelMd, fontWeight: '600', color: '#333' },
  nextStopAddr: { ...Typography.detailXs, color: '#999', marginTop: 2 },
  nextStopDist: { ...Typography.labelMd, color: '#555', fontWeight: '500' },
  nextStopDistLabel: { ...Typography.detailXs, color: '#999' },
  actions: { gap: 12, marginTop: 8 },
  continueBtn: { height: 56, backgroundColor: Colors.primaryContainer, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  continueBtnText: { ...Typography.labelMd, color: Colors.white, fontWeight: '600', fontSize: 16 },
  backBtn: { height: 56, backgroundColor: '#FFF', borderWidth: 1, borderColor: '#DDD', borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  backBtnText: { ...Typography.labelMd, color: '#555', fontWeight: '600' },
});
