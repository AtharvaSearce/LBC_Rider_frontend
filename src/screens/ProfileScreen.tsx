import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius } from '../theme';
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
            <MaterialIcons name="person" size={48} color={Colors.white} />
          </View>
          <Text style={s.name}>{rider.name}</Text>
          <Text style={s.idText}>ID: {rider.id}</Text>
          
          <View style={s.detailsRow}>
            <View style={s.detailBadge}>
              <MaterialIcons name="store" size={16} color={Colors.primary} />
              <Text style={s.detailText}>{rider.hubName}</Text>
            </View>
            <View style={s.detailBadge}>
              <MaterialIcons name="map" size={16} color={Colors.primary} />
              <Text style={s.detailText}>{rider.zone}</Text>
            </View>
          </View>
        </View>

        {/* Settings Links */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>SETTINGS</Text>
          <View style={s.card}>
            <TouchableOpacity style={s.linkItem}>
              <MaterialIcons name="settings" size={24} color={Colors.secondary} />
              <Text style={s.linkText}>App Settings</Text>
              <MaterialIcons name="chevron-right" size={24} color={Colors.outlineVariant} />
            </TouchableOpacity>
            <View style={s.divider} />
            <TouchableOpacity style={s.linkItem}>
              <MaterialIcons name="help-outline" size={24} color={Colors.secondary} />
              <Text style={s.linkText}>Help & Support</Text>
              <MaterialIcons name="chevron-right" size={24} color={Colors.outlineVariant} />
            </TouchableOpacity>
            <View style={s.divider} />
            <TouchableOpacity style={s.linkItem} onPress={handleLogout}>
              <MaterialIcons name="logout" size={24} color={Colors.error} />
              <Text style={[s.linkText, { color: Colors.error }]}>Log Out</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={s.version}>App Version 1.0.0 (MVP)</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { padding: Spacing.md, backgroundColor: Colors.surfaceContainerLowest, borderBottomWidth: 1, borderBottomColor: Colors.outlineVariant },
  headerTitle: { ...Typography.headlineLg, color: Colors.onSurface },
  content: { padding: Spacing.md, gap: Spacing.lg },
  profileCard: { backgroundColor: Colors.surfaceContainerLowest, padding: Spacing.xl, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.outlineVariant, alignItems: 'center', gap: Spacing.sm },
  avatarContainer: { width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.primaryContainer, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.sm },
  name: { ...Typography.headlineLg, color: Colors.onSurface },
  idText: { ...Typography.labelMd, color: Colors.secondary },
  detailsRow: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.sm },
  detailBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: Colors.primaryFixed, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full },
  detailText: { ...Typography.labelMd, color: Colors.primary },
  section: { gap: Spacing.sm },
  sectionTitle: { ...Typography.detailSm, color: Colors.secondary, fontWeight: '700', letterSpacing: 1 },
  card: { backgroundColor: Colors.surfaceContainerLowest, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.outlineVariant },
  linkItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, padding: Spacing.md },
  linkText: { ...Typography.bodyMd, color: Colors.onSurface, flex: 1 },
  divider: { height: 1, backgroundColor: Colors.outlineVariant, marginLeft: 48 },
  version: { ...Typography.detailSm, color: Colors.secondary, textAlign: 'center', marginTop: Spacing.xl },
});
