import React, { useState, useMemo } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../theme';
import { useManifest } from '../store/manifestStore';
import { TopAppBar } from '../components/TopAppBar';
import { FilterTabs } from '../components/FilterTabs';
import { StatusChip } from '../components/StatusChip';
import { Stop } from '../types';

const FILTER_TABS = ['All', 'Completed', 'Failed', 'Returned'];

export function DeliveriesScreen() {
  const { state } = useManifest();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');

  const history = state.deliveryHistory;
  const stops = state.manifest?.stops || [];

  // Metrics
  const totalStops = stops.length;
  const completedStops = history.filter(h => h.outcome === 'completed').length;
  const failedStops = history.filter(h => h.outcome === 'failed').length;
  const returnedStops = 0; // Mock

  const filteredHistory = useMemo(() => {
    let result = history;

    if (activeFilter !== 'All') {
      const statusMap: Record<string, string> = { Completed: 'completed', Failed: 'failed', Returned: 'rts' };
      result = result.filter(h => h.outcome === statusMap[activeFilter]);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(h => {
        const stop = stops.find(s => s.id === h.stopId);
        return stop?.trackingNumber.toLowerCase().includes(q) || stop?.recipient.name.toLowerCase().includes(q);
      });
    }

    return result.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [history, stops, activeFilter, searchQuery]);

  const renderHistoryCard = ({ item }: { item: any }) => {
    const stop = stops.find(s => s.id === item.stopId);
    if (!stop) return null;

    const isCompleted = item.outcome === 'completed';

    return (
      <View style={s.card}>
        <View style={s.cardHeader}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={[s.iconBox, { backgroundColor: isCompleted ? colors.successLight : colors.failedLight }]}>
              <MaterialIcons name={isCompleted ? 'check' : 'close'} size={16} color={isCompleted ? colors.success : colors.failed} />
            </View>
            <Text style={s.timeText}>{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
          </View>
          <StatusChip status={item.outcome} />
        </View>

        <View style={s.cardBody}>
          <Text style={s.recipientName}>{stop.recipient.name}</Text>
          <Text style={s.address} numberOfLines={1}>{stop.address.text}</Text>
          <View style={s.footerRow}>
            <Text style={s.trackingText}>{stop.trackingNumber}</Text>
            {isCompleted ? (
              <Text style={s.codText}>₱{item.codCollected?.toLocaleString()}</Text>
            ) : (
              <Text style={s.reasonText}>{item.failureReason}</Text>
            )}
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={s.container}>
      <TopAppBar />

      <View style={s.searchContainer}>
        <View style={s.searchBar}>
          <MaterialIcons name="search" size={20} color={colors.secondary} />
          <TextInput
            style={s.searchInput}
            placeholder="Search Tracking No. or Recipient"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <MaterialIcons name="close" size={20} color={colors.secondary} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      <FlatList
        data={filteredHistory}
        keyExtractor={item => `${item.stopId}-${item.timestamp}`}
        contentContainerStyle={s.listContent}
        ListHeaderComponent={
          <>
            {/* Bento Grid Metrics */}
            <View style={s.bentoGrid}>
              <View style={[s.bentoItem, s.bentoTotal]}>
                <MaterialIcons name="list-alt" size={24} color={colors.onSurface} style={s.bentoIcon} />
                <Text style={s.bentoLabel}>Total Stops</Text>
                <Text style={s.bentoValue}>{totalStops}</Text>
              </View>
              <View style={[s.bentoItem, s.bentoCompleted]}>
                <MaterialIcons name="check-circle" size={24} color={colors.success} style={s.bentoIcon} />
                <Text style={[s.bentoLabel, { color: colors.success }]}>Delivered</Text>
                <Text style={[s.bentoValue, { color: colors.success }]}>{completedStops}</Text>
              </View>
              <View style={[s.bentoItem, s.bentoFailed]}>
                <MaterialIcons name="error" size={24} color={colors.failed} style={s.bentoIcon} />
                <Text style={[s.bentoLabel, { color: colors.failed }]}>Failed</Text>
                <Text style={[s.bentoValue, { color: colors.failed }]}>{failedStops}</Text>
              </View>
              <View style={[s.bentoItem, s.bentoReturned]}>
                <MaterialIcons name="undo" size={24} color={colors.rts} style={s.bentoIcon} />
                <Text style={[s.bentoLabel, { color: colors.rts }]}>Returned</Text>
                <Text style={[s.bentoValue, { color: colors.rts }]}>{returnedStops}</Text>
              </View>
            </View>

            {/* Filters */}
            <View style={s.filterContainer}>
              <FilterTabs tabs={FILTER_TABS} activeTab={activeFilter} onTabPress={setActiveFilter} />
            </View>
          </>
        }
        renderItem={renderHistoryCard}
        ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
        ListEmptyComponent={
          <View style={s.emptyState}>
            <MaterialIcons name="history" size={48} color={colors.outlineVariant} />
            <Text style={s.emptyStateText}>No history found</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  searchContainer: { padding: spacing.md, backgroundColor: colors.surfaceContainerLowest, borderBottomWidth: 1, borderBottomColor: colors.outlineVariant },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surfaceContainerLow, borderRadius: borderRadius.full, paddingHorizontal: spacing.md, height: 44, borderWidth: 1, borderColor: colors.outlineVariant },
  searchInput: { flex: 1, marginLeft: spacing.sm, ...typography.bodyMd, color: colors.onSurface },
  listContent: { padding: spacing.md, paddingBottom: 100 },
  bentoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  bentoItem: { flex: 1, minWidth: '45%', padding: spacing.md, borderRadius: borderRadius.md, backgroundColor: colors.surfaceContainerLowest, borderWidth: 1, borderColor: colors.outlineVariant, position: 'relative', overflow: 'hidden' },
  bentoIcon: { position: 'absolute', top: -10, right: -10, opacity: 0.1, fontSize: 64 },
  bentoLabel: { ...typography.detailSm, color: colors.secondary, fontWeight: '600' },
  bentoValue: { ...typography.headlineLg, color: colors.onSurface, marginTop: spacing.xs },
  bentoTotal: { backgroundColor: colors.surfaceContainerLowest },
  bentoCompleted: { backgroundColor: colors.successLight, borderColor: '#C8E6C9' },
  bentoFailed: { backgroundColor: colors.failedLight, borderColor: '#FFCDD2' },
  bentoReturned: { backgroundColor: colors.rtsLight, borderColor: '#D1C4E9' },
  filterContainer: { marginBottom: spacing.md },
  card: { backgroundColor: colors.surfaceContainerLowest, borderRadius: borderRadius.md, borderWidth: 1, borderColor: colors.outlineVariant, overflow: 'hidden' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.sm, backgroundColor: colors.surfaceContainerLow, borderBottomWidth: 1, borderBottomColor: colors.outlineVariant },
  iconBox: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  timeText: { ...typography.detailSm, color: colors.secondary, fontWeight: '500' },
  cardBody: { padding: spacing.md, gap: spacing.xs },
  recipientName: { ...typography.labelMd, color: colors.onSurface },
  address: { ...typography.detailSm, color: colors.secondary },
  footerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.sm },
  trackingText: { ...typography.detailXs, color: colors.secondary, fontFamily: 'monospace' },
  codText: { ...typography.labelMd, color: colors.success, fontWeight: '700' },
  reasonText: { ...typography.detailXs, color: colors.failed, fontWeight: '500' },
  emptyState: { alignItems: 'center', justifyContent: 'center', padding: spacing.xl, marginTop: spacing.xl },
  emptyStateText: { ...typography.bodyMd, color: colors.secondary, marginTop: spacing.md },
});
