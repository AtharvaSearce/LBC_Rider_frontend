import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../theme';
import { authService } from '../services/authService';
import { RiderProfile } from '../types';

export function ProfileScreen() {
  const [rider, setRider] = useState<RiderProfile | null>(null);

  useEffect(() => {
    authService.getCurrentRider().then(setRider);
  }, []);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: async () => {
          await authService.logout();
          // Real app would navigate to Login here
          Alert.alert('Logged out', 'In the MVP, you will be auto-logged back in on restart.');
        } 
      },
    ]);
  };

  if (!rider) return null;

  return (
    <SafeAreaView style={s.container}>
      <View style={s.header}>
        <Text style={s.headerTitle}>Rider Profile</Text>
      </View>

      <ScrollView contentContainerStyle={s.content}>
        {/* Profile Card */}
        <View style={s.profileCard}>
          <View style={s.avatarContainer}>
            <MaterialIcons name="person" size={48} color={colors.white} />
          </View>
          <Text style={s.name}>{rider.name}</Text>
          <Text style={s.idText}>ID: {rider.id}</Text>
          
          <View style={s.detailsRow}>
            <View style={s.detailBadge}>
              <MaterialIcons name="store" size={16} color={colors.primary} />
              <Text style={s.detailText}>{rider.hubName}</Text>
            </View>
            <View style={s.detailBadge}>
              <MaterialIcons name="map" size={16} color={colors.primary} />
              <Text style={s.detailText}>{rider.zone}</Text>
            </View>
          </View>
        </View>

        {/* Settings Links */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>SETTINGS</Text>
          <View style={s.card}>
            <TouchableOpacity style={s.linkItem}>
              <MaterialIcons name="settings" size={24} color={colors.secondary} />
              <Text style={s.linkText}>App Settings</Text>
              <MaterialIcons name="chevron-right" size={24} color={colors.outlineVariant} />
            </TouchableOpacity>
            <View style={s.divider} />
            <TouchableOpacity style={s.linkItem}>
              <MaterialIcons name="help-outline" size={24} color={colors.secondary} />
              <Text style={s.linkText}>Help & Support</Text>
              <MaterialIcons name="chevron-right" size={24} color={colors.outlineVariant} />
            </TouchableOpacity>
            <View style={s.divider} />
            <TouchableOpacity style={s.linkItem} onPress={handleLogout}>
              <MaterialIcons name="logout" size={24} color={colors.error} />
              <Text style={[s.linkText, { color: colors.error }]}>Log Out</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={s.version}>App Version 1.0.0 (MVP)</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { padding: spacing.md, backgroundColor: colors.surfaceContainerLowest, borderBottomWidth: 1, borderBottomColor: colors.outlineVariant },
  headerTitle: { ...typography.headlineLg, color: colors.onSurface },
  content: { padding: spacing.md, gap: spacing.lg },
  profileCard: { backgroundColor: colors.surfaceContainerLowest, padding: spacing.xl, borderRadius: borderRadius.md, borderWidth: 1, borderColor: colors.outlineVariant, alignItems: 'center', gap: spacing.sm },
  avatarContainer: { width: 80, height: 80, borderRadius: 40, backgroundColor: colors.primaryContainer, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm },
  name: { ...typography.headlineLg, color: colors.onSurface },
  idText: { ...typography.labelMd, color: colors.secondary },
  detailsRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  detailBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.primaryFixed, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: borderRadius.full },
  detailText: { ...typography.labelMd, color: colors.primary },
  section: { gap: spacing.sm },
  sectionTitle: { ...typography.detailSm, color: colors.secondary, fontWeight: '700', letterSpacing: 1 },
  card: { backgroundColor: colors.surfaceContainerLowest, borderRadius: borderRadius.md, borderWidth: 1, borderColor: colors.outlineVariant },
  linkItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
  linkText: { ...typography.bodyMd, color: colors.onSurface, flex: 1 },
  divider: { height: 1, backgroundColor: colors.outlineVariant, marginLeft: 48 },
  version: { ...typography.detailSm, color: colors.secondary, textAlign: 'center', marginTop: spacing.xl },
});
