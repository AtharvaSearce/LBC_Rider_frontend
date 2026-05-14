import React, { useState } from 'react';
import { View, Text, Modal, TouchableOpacity, TextInput, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../theme';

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
            <MaterialIcons name="warning" size={32} color={colors.error} />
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
                  color={selectedReason === reason ? colors.primary : colors.secondary}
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
              placeholderTextColor={colors.secondary}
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
    backgroundColor: colors.surfaceContainerLowest,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: spacing.lg,
    paddingTop: spacing.md,
  },
  warningIcon: {
    alignSelf: 'center',
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.errorContainer,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: {
    ...typography.headlineLg,
    color: colors.error,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  distanceText: {
    fontWeight: '700',
    color: colors.error,
  },
  question: {
    ...typography.labelMd,
    color: colors.onSurface,
    textAlign: 'center',
    marginTop: spacing.md,
    marginBottom: spacing.md,
  },
  reasons: {
    gap: spacing.sm,
  },
  reasonOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  reasonSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryFixed,
  },
  reasonText: {
    ...typography.bodyMd,
    color: colors.onSurface,
    flex: 1,
  },
  reasonTextSelected: {
    fontWeight: '500',
  },
  input: {
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: borderRadius.default,
    padding: spacing.md,
    marginTop: spacing.md,
    ...typography.bodyMd,
    color: colors.onSurface,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  closeBtn: {
    flex: 1,
    height: 48,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnText: {
    ...typography.labelMd,
    color: colors.onSurfaceVariant,
  },
  overrideBtn: {
    flex: 1,
    height: 48,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  overrideBtnDisabled: {
    opacity: 0.5,
  },
  overrideBtnText: {
    ...typography.labelMd,
    color: colors.onPrimary,
  },
});
