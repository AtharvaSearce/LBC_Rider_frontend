import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, typography, spacing } from '../theme';

interface TopAppBarProps {
  onMenuPress?: () => void;
  onProfilePress?: () => void;
}

export function TopAppBar({ onMenuPress, onProfilePress }: TopAppBarProps) {
  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.iconButton} onPress={onMenuPress}>
        <MaterialIcons name="menu" size={24} color={colors.primary} />
      </TouchableOpacity>
      <Text style={styles.title}>LBC RIDER</Text>
      <TouchableOpacity style={styles.iconButton} onPress={onProfilePress}>
        <MaterialIcons name="account-circle" size={24} color={colors.primary} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.marginMobile,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.outlineVariant,
  },
  title: {
    ...typography.headlineLg,
    color: colors.primary,
    letterSpacing: -0.5,
    textTransform: 'uppercase',
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
