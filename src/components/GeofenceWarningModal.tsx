import React, { useState } from 'react';
import { View, Text, Modal, TouchableOpacity, TextInput, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius } from '../theme';

interface GeofenceWarningModalProps {
  visible: boolean;
  distanceMeters: number;
  onClose: () => void;
  onOverride: (reason: string) => void;
}

const OVERRIDE_REASONS = [
  'Road closed, walked to gate',
  'GPS inaccuracy / poor signal',
  'Delivered at alternate location',
  'Building entrance is far from pin',
  'Other',
];

export function GeofenceWarningModal({ visible, distanceMeters, onClose, onOverride }: GeofenceWarningModalProps) {
  const [selectedReason, setSelectedReason] = useState('');
  const [customReason, setCustomReason] = useState('');

  const handleOverride = () => {
    const reason = selectedReason === 'Other' ? customReason : selectedReason;
    if (reason.trim()) {
      onOverride(reason);
      setSelectedReason('');
      setCustomReason('');
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <KeyboardAvoidingView style={styles.overlay} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={styles.container}>
          {/* Warning Icon */}
          <View style={styles.warningIcon}>
            <MaterialIcons name="warning" size={32} color={Colors.error} />
          </View>

          <Text style={styles.title}>Location Mismatch</Text>
          <Text style={styles.subtitle}>
            You appear to be <Text style={styles.distanceText}>{distanceMeters} meters</Text> away from the delivery location.
          </Text>
          <Text style={styles.question}>Are you sure you have arrived?</Text>

          {/* Reason Selection */}
          <View style={styles.reasons}>
            {OVERRIDE_REASONS.map((reason) => (
              <TouchableOpacity
                key={reason}
                style={[styles.reasonOption, selectedReason === reason && styles.reasonSelected]}
                onPress={() => setSelectedReason(reason)}
              >
                <MaterialIcons
                  name={selectedReason === reason ? 'radio-button-checked' : 'radio-button-unchecked'}
                  size={20}
                  color={selectedReason === reason ? Colors.primary : Colors.secondary}
                />
                <Text style={[styles.reasonText, selectedReason === reason && styles.reasonTextSelected]}>
                  {reason}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {selectedReason === 'Other' && (
            <TextInput
              style={styles.input}
              placeholder="Please specify the reason..."
              placeholderTextColor={Colors.secondary}
              value={customReason}
              onChangeText={setCustomReason}
              multiline
            />
          )}

          {/* Actions */}
          <View style={styles.actions}>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Text style={styles.closeBtnText}>Move Closer</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.overrideBtn, !selectedReason && styles.overrideBtnDisabled]}
              onPress={handleOverride}
              disabled={!selectedReason || (selectedReason === 'Other' && !customReason.trim())}
            >
              <Text style={styles.overrideBtnText}>Override & Continue</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: Spacing.lg,
    paddingTop: Spacing.md,
  },
  warningIcon: {
    alignSelf: 'center',
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.errorContainer,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  title: {
    ...Typography.headlineLg,
    color: Colors.error,
    textAlign: 'center',
  },
  subtitle: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceVariant,
    textAlign: 'center',
    marginTop: Spacing.sm,
  },
  distanceText: {
    fontWeight: '700',
    color: Colors.error,
  },
  question: {
    ...Typography.labelMd,
    color: Colors.onSurface,
    textAlign: 'center',
    marginTop: Spacing.md,
    marginBottom: Spacing.md,
  },
  reasons: {
    gap: Spacing.sm,
  },
  reasonOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  reasonSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryFixed,
  },
  reasonText: {
    ...Typography.bodyMd,
    color: Colors.onSurface,
    flex: 1,
  },
  reasonTextSelected: {
    fontWeight: '500',
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    borderRadius: BorderRadius.default,
    padding: Spacing.md,
    marginTop: Spacing.md,
    ...Typography.bodyMd,
    color: Colors.onSurface,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.lg,
  },
  closeBtn: {
    flex: 1,
    height: 48,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnText: {
    ...Typography.labelMd,
    color: Colors.onSurfaceVariant,
  },
  overrideBtn: {
    flex: 1,
    height: 48,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  overrideBtnDisabled: {
    opacity: 0.5,
  },
  overrideBtnText: {
    ...Typography.labelMd,
    color: Colors.onPrimary,
  },
});
