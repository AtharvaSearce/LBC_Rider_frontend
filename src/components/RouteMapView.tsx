import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, typography, spacing } from '../theme';

export function RouteMapView() {
  return (
    <View style={styles.mapPlaceholder}>
      <MaterialIcons name="map" size={64} color={colors.secondary} />
      <Text style={styles.mapPlaceholderText}>Map View</Text>
      <Text style={styles.mapSubtext}>Requires Google Maps API key</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  mapPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceContainerHigh,
  },
  mapPlaceholderText: {
    ...typography.headlineMd,
    color: colors.secondary,
    marginTop: spacing.md,
  },
  mapSubtext: {
    ...typography.detailSm,
    color: colors.secondary,
    marginTop: spacing.xs,
  },
});