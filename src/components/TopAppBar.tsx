import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing } from '../theme';

interface TopAppBarProps {
  onMenuPress?: () => void;
  onProfilePress?: () => void;
}

export function TopAppBar({ onMenuPress, onProfilePress }: TopAppBarProps) {
  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.iconButton} onPress={onMenuPress}>
        <MaterialIcons name="menu" size={24} color={Colors.primary} />
      </TouchableOpacity>
      <Text style={styles.title}>LBC RIDER</Text>
      <TouchableOpacity style={styles.iconButton} onPress={onProfilePress}>
        <MaterialIcons name="account-circle" size={24} color={Colors.primary} />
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
    paddingHorizontal: Spacing.marginMobile,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outlineVariant,
  },
  title: {
    ...Typography.headlineLg,
    color: Colors.primary,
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
