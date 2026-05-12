import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius } from '../theme';
import { useManifest } from '../store/manifestStore';

const FAILURE_REASONS = [
  'Customer not available',
  'Address not found',
  'Customer refused delivery',
  'Incorrect address',
  'Other'
];

export function DeliveryFailedScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { state, dispatch } = useManifest();
  const stop = state.manifest?.stops.find(s => s.id === id);

  const [selectedReason, setSelectedReason] = useState('');
  const [notes, setNotes] = useState('');
  const [nextAction, setNextAction] = useState<'reschedule' | 'rts' | 'keep_in_route'>('reschedule');

  const handleSave = () => {
    if (stop && selectedReason) {
      dispatch({
        type: 'FAIL_DELIVERY',
        payload: {
          stopId: stop.id,
          result: {
            stopId: stop.id,
            outcome: 'failed',
            timestamp: new Date().toISOString(),
            failureReason: selectedReason,
            failureNotes: notes,
            nextAction,
          },
        },
      });
      dispatch({ type: 'ADVANCE_TO_NEXT_STOP' });
      router.replace('/(tabs)');
    }
  };

  if (!stop) return null;

  return (
    <SafeAreaView style={s.container}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {/* Header */}
        <View style={s.header}>
          <TouchableOpacity onPress={() => router.back()} style={s.closeBtn}>
            <MaterialIcons name="close" size={24} color={Colors.white} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Delivery Failed</Text>
          <View style={{ width: 32 }} />
        </View>

        <ScrollView contentContainerStyle={s.scrollContent}>
          {/* Warning Banner */}
          <View style={s.warningBanner}>
            <MaterialIcons name="error-outline" size={24} color={Colors.statusFailed} />
            <View style={{ flex: 1 }}>
              <Text style={s.warningTitle}>Delivery Not Completed</Text>
              <Text style={s.warningSubtitle}>Attempt {stop.attemptCount + 1} of {stop.maxAttempts || 3}</Text>
            </View>
          </View>

          {/* Stop Info */}
          <View style={s.infoCard}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View>
                <Text style={s.infoLabel}>Recipient</Text>
                <Text style={s.infoName}>{stop.recipient.name}</Text>
              </View>
              <TouchableOpacity style={s.callBtn}>
                <MaterialIcons name="call" size={20} color={Colors.primary} />
              </TouchableOpacity>
            </View>
            <View style={s.divider} />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <View>
                <Text style={s.infoLabel}>Tracking No.</Text>
                <Text style={s.infoValue}>{stop.trackingNumber}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={s.infoLabel}>COD Amount</Text>
                <Text style={s.infoValue}>₱{stop.codAmount.toLocaleString()}</Text>
              </View>
            </View>
          </View>

          {/* Reason Selection */}
          <View>
            <Text style={s.sectionTitle}>FAILURE REASON *</Text>
            <View style={s.reasonList}>
              {FAILURE_REASONS.map(reason => (
                <TouchableOpacity
                  key={reason}
                  style={[s.reasonOption, selectedReason === reason && s.reasonSelected]}
                  onPress={() => setSelectedReason(reason)}
                >
                  <MaterialIcons
                    name={selectedReason === reason ? 'radio-button-checked' : 'radio-button-unchecked'}
                    size={20}
                    color={selectedReason === reason ? Colors.statusFailed : Colors.secondary}
                  />
                  <Text style={[s.reasonText, selectedReason === reason && s.reasonTextSelected]}>{reason}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Notes */}
          <View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={s.sectionTitle}>ADDITIONAL NOTES</Text>
              <Text style={s.charCount}>{notes.length}/200</Text>
            </View>
            <TextInput
              style={s.textInput}
              placeholder="Provide more details about the failed delivery..."
              multiline
              maxLength={200}
              value={notes}
              onChangeText={setNotes}
              textAlignVertical="top"
            />
          </View>

          {/* Proof Photo */}
          <View>
            <Text style={s.sectionTitle}>PROOF PHOTO</Text>
            <TouchableOpacity style={s.photoBtn}>
              <MaterialIcons name="add-a-photo" size={32} color={Colors.secondary} />
              <Text style={s.photoBtnText}>Tap to take a photo</Text>
            </TouchableOpacity>
          </View>

          {/* Next Action */}
          <View>
            <Text style={s.sectionTitle}>NEXT ACTION</Text>
            <View style={s.actionGrid}>
              <TouchableOpacity
                style={[s.actionItem, nextAction === 'reschedule' && s.actionItemSelected]}
                onPress={() => setNextAction('reschedule')}
              >
                <MaterialIcons name="event-repeat" size={24} color={nextAction === 'reschedule' ? Colors.primary : Colors.secondary} />
                <Text style={[s.actionText, nextAction === 'reschedule' && s.actionTextSelected]}>Reschedule</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[s.actionItem, nextAction === 'rts' && s.actionItemSelected]}
                onPress={() => setNextAction('rts')}
              >
                <MaterialIcons name="undo" size={24} color={nextAction === 'rts' ? Colors.primary : Colors.secondary} />
                <Text style={[s.actionText, nextAction === 'rts' && s.actionTextSelected]}>RTS</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>

        {/* Bottom Actions */}
        <View style={s.bottomActions}>
          <TouchableOpacity
            style={[s.saveBtn, !selectedReason && s.saveBtnDisabled]}
            disabled={!selectedReason}
            onPress={handleSave}
          >
            <Text style={s.saveBtnText}>Save & Continue</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.cancelBtn} onPress={() => router.back()}>
            <Text style={s.cancelBtnText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.surfaceContainerLowest },
  header: { backgroundColor: Colors.statusFailed, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 16 },
  closeBtn: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { ...Typography.headlineMd, color: Colors.white, fontSize: 18 },
  scrollContent: { padding: 16, gap: 24, paddingBottom: 40 },
  warningBanner: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: Colors.statusFailedLight, padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#FFCDD2' },
  warningTitle: { ...Typography.labelMd, color: Colors.statusFailed, fontWeight: '700' },
  warningSubtitle: { ...Typography.detailSm, color: '#D32F2F', marginTop: 2 },
  infoCard: { backgroundColor: '#FAFAFA', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: Colors.outlineVariant },
  infoLabel: { ...Typography.detailXs, color: Colors.secondary, marginBottom: 4 },
  infoName: { ...Typography.labelMd, color: Colors.onSurface, fontWeight: '600' },
  infoValue: { ...Typography.bodyMd, color: Colors.onSurface, fontWeight: '500' },
  callBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.primaryFixed, alignItems: 'center', justifyContent: 'center' },
  divider: { height: 1, backgroundColor: Colors.outlineVariant, marginVertical: 12 },
  sectionTitle: { ...Typography.detailXs, color: Colors.secondary, fontWeight: '700', letterSpacing: 0.5, marginBottom: 12 },
  reasonList: { gap: 8 },
  reasonOption: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 12, borderWidth: 1, borderColor: Colors.outlineVariant, backgroundColor: Colors.surfaceContainerLowest },
  reasonSelected: { borderColor: Colors.statusFailed, backgroundColor: Colors.statusFailedLight },
  reasonText: { ...Typography.bodyMd, color: Colors.onSurface },
  reasonTextSelected: { fontWeight: '600', color: Colors.statusFailed },
  charCount: { ...Typography.detailXs, color: Colors.secondary },
  textInput: { height: 100, borderWidth: 1, borderColor: Colors.outlineVariant, borderRadius: 12, padding: 16, ...Typography.bodyMd, color: Colors.onSurface, backgroundColor: Colors.surfaceContainerLowest },
  photoBtn: { height: 120, borderWidth: 1, borderStyle: 'dashed', borderColor: Colors.secondary, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FAFAFA', gap: 8 },
  photoBtnText: { ...Typography.bodyMd, color: Colors.secondary },
  actionGrid: { flexDirection: 'row', gap: 12 },
  actionItem: { flex: 1, padding: 16, borderRadius: 12, borderWidth: 1, borderColor: Colors.outlineVariant, alignItems: 'center', gap: 8, backgroundColor: Colors.surfaceContainerLowest },
  actionItemSelected: { borderColor: Colors.primary, backgroundColor: Colors.primaryFixed },
  actionText: { ...Typography.labelMd, color: Colors.secondary },
  actionTextSelected: { color: Colors.primary },
  bottomActions: { padding: 16, gap: 12, borderTopWidth: 1, borderTopColor: Colors.outlineVariant, backgroundColor: Colors.surfaceContainerLowest },
  saveBtn: { height: 48, backgroundColor: Colors.primaryContainer, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  saveBtnDisabled: { backgroundColor: Colors.surfaceContainerHigh },
  saveBtnText: { ...Typography.labelMd, color: Colors.white, fontWeight: '600' },
  cancelBtn: { height: 48, borderWidth: 1, borderColor: Colors.outlineVariant, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  cancelBtnText: { ...Typography.labelMd, color: Colors.onSurfaceVariant },
});
