import React, { useState, useMemo } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, Elevation } from '../theme';
import { useManifest } from '../store/manifestStore';
import { TopAppBar } from '../components/TopAppBar';
import { StopCard } from '../components/StopCard';
import { FilterTabs } from '../components/FilterTabs';
import { StatCard } from '../components/StatCard';
import { FloatingAIButton } from '../components/FloatingAIButton';
import { AIChatbotModal } from '../components/AIChatbotModal';
import { StatusChip } from '../components/StatusChip';
import { Stop } from '../types';

type ViewMode = 'list' | 'map';
const FILTER_TABS = ['All', 'Pending', 'Completed', 'Failed'];

export function SequenceScreen() {
  const router = useRouter();
  const { state, currentStop, remainingCount } = useManifest();
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [activeFilter, setActiveFilter] = useState('All');
  const [showAI, setShowAI] = useState(false);

  const manifest = state.manifest;
  const stops = manifest?.stops ?? [];

  const filteredStops = useMemo(() => {
    if (activeFilter === 'All') return stops;
    const statusMap: Record<string, string> = { Pending: 'pending', Completed: 'completed', Failed: 'failed' };
    return stops.filter(s => s.status === statusMap[activeFilter]);
  }, [stops, activeFilter]);

  const getVariant = (stop: Stop): 'completed' | 'current' | 'pending' => {
    if (stop.status === 'completed') return 'completed';
    if (currentStop && stop.id === currentStop.id) return 'current';
    return 'pending';
  };

  const handleStopPress = (stop: Stop) => {
    router.push(`/active-route/${stop.id}`);
  };

  return (
    <SafeAreaView style={styles.container}>
      <TopAppBar onProfilePress={() => router.push('/(tabs)/profile')} />

      {/* Segmented Control */}
      <View style={styles.segmentedContainer}>
        <View style={styles.segmentedControl}>
          <TouchableOpacity
            style={[styles.segment, viewMode === 'list' && styles.activeSegment]}
            onPress={() => setViewMode('list')}
          >
            <MaterialIcons name="format-list-bulleted" size={18} color={viewMode === 'list' ? Colors.onSurface : Colors.secondary} />
            <Text style={[styles.segmentText, viewMode === 'list' && styles.activeSegmentText]}>List View</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.segment, viewMode === 'map' && styles.activeSegment]}
            onPress={() => setViewMode('map')}
          >
            <MaterialIcons name="map" size={18} color={viewMode === 'map' ? Colors.onSurface : Colors.secondary} />
            <Text style={[styles.segmentText, viewMode === 'map' && styles.activeSegmentText]}>Map View</Text>
          </TouchableOpacity>
        </View>
      </View>

      {viewMode === 'list' ? (
        <FlatList
          data={filteredStops}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <>
              {/* Route Summary */}
              <View style={styles.summaryCard}>
                <View style={styles.summaryHeader}>
                  <View>
                    <Text style={styles.routeLabel}>Current Route</Text>
                    <Text style={styles.routeName}>{manifest?.routeName || 'DDR-001'}</Text>
                  </View>
                  <StatusChip status="in_progress" />
                </View>
                <View style={styles.statsRow}>
                  <StatCard label="Total" value={manifest?.totalStops || 0} />
                  <StatCard label="Completed" value={manifest?.completedStops || 0} color={Colors.tertiaryContainer} />
                  <StatCard label="Remaining" value={remainingCount} color={Colors.primary} />
                </View>
              </View>

              {/* Filter Tabs */}
              <View style={styles.filterContainer}>
                <FilterTabs tabs={FILTER_TABS} activeTab={activeFilter} onTabPress={setActiveFilter} />
              </View>
            </>
          }
          renderItem={({ item }) => (
            <StopCard
              stop={item}
              variant={getVariant(item)}
              onPress={() => handleStopPress(item)}
              onNavigate={() => handleStopPress(item)}
              onCall={() => {}}
            />
          )}
          ItemSeparatorComponent={() => <View style={{ height: Spacing.gutter }} />}
        />
      ) : (
        <View style={styles.mapPlaceholder}>
          <MaterialIcons name="map" size={64} color={Colors.secondary} />
          <Text style={styles.mapPlaceholderText}>Map View</Text>
          <Text style={styles.mapSubtext}>Requires Google Maps API key</Text>
        </View>
      )}

      <FloatingAIButton onPress={() => setShowAI(true)} />
      <AIChatbotModal visible={showAI} onClose={() => setShowAI(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  segmentedContainer: { paddingHorizontal: Spacing.marginMobile, paddingVertical: Spacing.sm, backgroundColor: Colors.surfaceContainerLow, borderBottomWidth: 1, borderBottomColor: Colors.outlineVariant, alignItems: 'center' },
  segmentedControl: { flexDirection: 'row', backgroundColor: Colors.surfaceContainerLowest, borderRadius: BorderRadius.full, padding: 3, borderWidth: 1, borderColor: `${Colors.outlineVariant}50` },
  segment: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full },
  activeSegment: { backgroundColor: Colors.surfaceContainerLowest, ...Elevation.sm },
  segmentText: { ...Typography.labelMd, color: Colors.secondary },
  activeSegmentText: { color: Colors.onSurface },
  listContent: { padding: Spacing.marginMobile, paddingBottom: 100, gap: Spacing.gutter },
  summaryCard: { backgroundColor: Colors.surfaceContainerLowest, borderWidth: 1, borderColor: Colors.outlineVariant, borderRadius: BorderRadius.md, padding: Spacing.md },
  summaryHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.sm },
  routeLabel: { ...Typography.labelMd, color: Colors.secondary },
  routeName: { ...Typography.headlineLg, color: Colors.onSurface },
  statsRow: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.md },
  filterContainer: { marginTop: Spacing.sm },
  mapPlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.secondaryContainer },
  mapPlaceholderText: { ...Typography.headlineMd, color: Colors.secondary, marginTop: Spacing.md },
  mapSubtext: { ...Typography.detailSm, color: Colors.secondary, marginTop: Spacing.xs },
});
