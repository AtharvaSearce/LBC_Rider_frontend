import React, { useState, useMemo } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius } from '../theme';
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
            <View style={[s.iconBox, { backgroundColor: isCompleted ? Colors.statusSuccessLight : Colors.statusFailedLight }]}>
              <MaterialIcons name={isCompleted ? 'check' : 'close'} size={16} color={isCompleted ? Colors.statusSuccess : Colors.statusFailed} />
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
          <MaterialIcons name="search" size={20} color={Colors.secondary} />
          <TextInput
            style={s.searchInput}
            placeholder="Search Tracking No. or Recipient"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <MaterialIcons name="close" size={20} color={Colors.secondary} />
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
                <MaterialIcons name="list-alt" size={24} color={Colors.onSurface} style={s.bentoIcon} />
                <Text style={s.bentoLabel}>Total Stops</Text>
                <Text style={s.bentoValue}>{totalStops}</Text>
              </View>
              <View style={[s.bentoItem, s.bentoCompleted]}>
                <MaterialIcons name="check-circle" size={24} color={Colors.statusSuccess} style={s.bentoIcon} />
                <Text style={[s.bentoLabel, { color: Colors.statusSuccess }]}>Delivered</Text>
                <Text style={[s.bentoValue, { color: Colors.statusSuccess }]}>{completedStops}</Text>
              </View>
              <View style={[s.bentoItem, s.bentoFailed]}>
                <MaterialIcons name="error" size={24} color={Colors.statusFailed} style={s.bentoIcon} />
                <Text style={[s.bentoLabel, { color: Colors.statusFailed }]}>Failed</Text>
                <Text style={[s.bentoValue, { color: Colors.statusFailed }]}>{failedStops}</Text>
              </View>
              <View style={[s.bentoItem, s.bentoReturned]}>
                <MaterialIcons name="undo" size={24} color={Colors.statusRts} style={s.bentoIcon} />
                <Text style={[s.bentoLabel, { color: Colors.statusRts }]}>Returned</Text>
                <Text style={[s.bentoValue, { color: Colors.statusRts }]}>{returnedStops}</Text>
              </View>
            </View>

            {/* Filters */}
            <View style={s.filterContainer}>
              <FilterTabs tabs={FILTER_TABS} activeTab={activeFilter} onTabPress={setActiveFilter} />
            </View>
          </>
        }
        renderItem={renderHistoryCard}
        ItemSeparatorComponent={() => <View style={{ height: Spacing.sm }} />}
        ListEmptyComponent={
          <View style={s.emptyState}>
            <MaterialIcons name="history" size={48} color={Colors.outlineVariant} />
            <Text style={s.emptyStateText}>No history found</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  searchContainer: { padding: Spacing.md, backgroundColor: Colors.surfaceContainerLowest, borderBottomWidth: 1, borderBottomColor: Colors.outlineVariant },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surfaceContainerLow, borderRadius: BorderRadius.full, paddingHorizontal: Spacing.md, height: 44, borderWidth: 1, borderColor: Colors.outlineVariant },
  searchInput: { flex: 1, marginLeft: Spacing.sm, ...Typography.bodyMd, color: Colors.onSurface },
  listContent: { padding: Spacing.md, paddingBottom: 100 },
  bentoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.md },
  bentoItem: { flex: 1, minWidth: '45%', padding: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: Colors.surfaceContainerLowest, borderWidth: 1, borderColor: Colors.outlineVariant, position: 'relative', overflow: 'hidden' },
  bentoIcon: { position: 'absolute', top: -10, right: -10, opacity: 0.1, fontSize: 64 },
  bentoLabel: { ...Typography.detailSm, color: Colors.secondary, fontWeight: '600' },
  bentoValue: { ...Typography.headlineLg, color: Colors.onSurface, marginTop: Spacing.xs },
  bentoTotal: { backgroundColor: Colors.surfaceContainerLowest },
  bentoCompleted: { backgroundColor: Colors.statusSuccessLight, borderColor: '#C8E6C9' },
  bentoFailed: { backgroundColor: Colors.statusFailedLight, borderColor: '#FFCDD2' },
  bentoReturned: { backgroundColor: Colors.statusRtsLight, borderColor: '#D1C4E9' },
  filterContainer: { marginBottom: Spacing.md },
  card: { backgroundColor: Colors.surfaceContainerLowest, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.outlineVariant, overflow: 'hidden' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.sm, backgroundColor: Colors.surfaceContainerLow, borderBottomWidth: 1, borderBottomColor: Colors.outlineVariant },
  iconBox: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  timeText: { ...Typography.detailSm, color: Colors.secondary, fontWeight: '500' },
  cardBody: { padding: Spacing.md, gap: Spacing.xs },
  recipientName: { ...Typography.labelMd, color: Colors.onSurface },
  address: { ...Typography.detailSm, color: Colors.secondary },
  footerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: Spacing.sm },
  trackingText: { ...Typography.detailXs, color: Colors.secondary, fontFamily: 'monospace' },
  codText: { ...Typography.labelMd, color: Colors.statusSuccess, fontWeight: '700' },
  reasonText: { ...Typography.detailXs, color: Colors.statusFailed, fontWeight: '500' },
  emptyState: { alignItems: 'center', justifyContent: 'center', padding: Spacing.xl, marginTop: Spacing.xl },
  emptyStateText: { ...Typography.bodyMd, color: Colors.secondary, marginTop: Spacing.md },
});
