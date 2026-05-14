import React, { useCallback, useEffect, useState, useMemo } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Linking, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
// import { Colors, Typography, Spacing, BorderRadius, Elevation } from '../theme';
import { useManifest } from '../store/manifestStore';
import { TopAppBar } from '../components/TopAppBar';
import { StopCard } from '../components/StopCard';
import { FilterTabs } from '../components/FilterTabs';
import { StatCard } from '../components/StatCard';
import { FloatingAIButton } from '../components/FloatingAIButton';
import { AIChatbotModal } from '../components/AIChatbotModal';
import { RouteMapView } from "../components/RouteMapView";
import { StatusChip } from '../components/StatusChip';
import { Stop } from '../types';
import { useAppSelector, useAppDispatch } from "../store";
import { useGetManifestQuery } from "../store/api";
import { setManifestFromCache } from "../store/slices/manifestSlice";
import {
  selectManifestState,
  selectRouteStats,
} from "../store/selectors";
import { offlineCache } from "../../src/services/offlineCache";
import {
  colors,
  typography,
  spacing,
  borderRadius,
  elevation,
} from "../theme";

type ViewMode = 'list' | 'map';
const FILTERS = ["All", "Pending", "Completed", "Failed"];
const FILTER_MAP: Record<string, string[]> = {
  All: [],
  Pending: ["pending", "in_progress"],
  Completed: ["completed"],
  Failed: ["failed", "rts"],
};

export function SequenceScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const manifestState = useAppSelector(selectManifestState);
  const stats = useAppSelector(selectRouteStats);

  const { data: manifest, isLoading, error, refetch, isFetching } = useGetManifestQuery();
  console.log(manifest);
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const [activeFilter, setActiveFilter] = useState("All");
  const [chatVisible, setChatVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  useEffect(() => {
    if (manifest) {
      offlineCache.cacheManifest(manifest);
    }
  }, [manifest]);

  useEffect(() => {
    if (error && manifestState.stops.length === 0) {
      offlineCache.getCachedManifest().then((cached) => {
        if (cached) dispatch(setManifestFromCache(cached));
      });
    }
  }, [error]);

  const stops = manifestState.stops;
  const filteredStops =
  activeFilter === "All"
    ? stops
    : stops.filter((s) => FILTER_MAP[activeFilter]?.includes(s.status));
  
  const getStopVariant = (stop: Stop): "completed" | "active" | "pending" | "failed" => {
    if (stop.status === "completed") return "completed";
    if (stop.status === "in_progress") return "active";
    if (stop.status === "failed" || stop.status === "rts") return "failed";
    return "pending";
  };

  const handleStopPress = (stop: Stop) => {
    if (
      stop.status === "completed" ||
      stop.status === "failed" ||
      stop.status === "rts"
    )
      return;
    router.push(`/(tabs)/active-route/${stop.stopId}`);
  };

  const handleCall = (phone: string) => {
    Linking.openURL(`tel:${phone}`);
  };

  if (isLoading && stops.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading manifest...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TopAppBar />

      <View style={styles.toggleContainer}>
        <View style={styles.toggle}>
          <TouchableOpacity
            style={[
              styles.toggleBtn,
              viewMode === "list" && styles.toggleActive,
            ]}
            onPress={() => setViewMode("list")}
          >
            <MaterialIcons
              name="format-list-bulleted"
              size={18}
              color={viewMode === "list" ? colors.onSurface : colors.secondary}
            />
            <Text
              style={[
                styles.toggleText,
                viewMode === "list" && styles.toggleTextActive,
              ]}
            >
              List View
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.toggleBtn,
              viewMode === "map" && styles.toggleActive,
            ]}
            onPress={() => setViewMode("map")}
          >
            <MaterialIcons
              name="map"
              size={18}
              color={viewMode === "map" ? colors.onSurface : colors.secondary}
            />
            <Text
              style={[
                styles.toggleText,
                viewMode === "map" && styles.toggleTextActive,
              ]}
            >
              Map View
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {viewMode === "list" ? (
        <FlatList
          data={filteredStops}
          keyExtractor={(item) => item.stopId}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
          ListHeaderComponent={
            <View style={styles.headerSection}>
              <View style={styles.summaryCard}>
                <View style={styles.summaryHeader}>
                  <View>
                    <Text style={styles.summaryLabel}>Current Route</Text>
                    <Text style={styles.summaryTitle}>
                      {manifestState.manifest?.manifestId || "N/A"}
                    </Text>
                  </View>
                  <StatusChip status="in_progress" size="md" />
                </View>
                <View style={styles.statsRow}>
                  <StatCard label="Total" value={stats.total} />
                  <StatCard
                    label="Completed"
                    value={stats.completed}
                    color={colors.tertiaryContainer}
                  />
                  <StatCard
                    label="Remaining"
                    value={stats.remaining}
                    color={colors.primary}
                  />
                </View>
              </View>
              <FilterTabs
                tabs={FILTERS}
                activeTab={activeFilter}
                onTabPress={setActiveFilter}
              />
            </View>
          }
          renderItem={({ item }) => (
            <StopCard
              stop={item}
              variant={getStopVariant(item)}
              onPress={() => handleStopPress(item)}
              onNavigate={() => handleStopPress(item)}
              onCall={() => handleCall(item.recipient.phone)}
            />
          )}
          ItemSeparatorComponent={() => (
            <View style={{ height: spacing.gutter }} />
          )}
        />
      ) : (
        <RouteMapView />
      )}

      <FloatingAIButton onPress={() => setChatVisible(true)} />
      <AIChatbotModal
        visible={chatVisible}
        onClose={() => setChatVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
  },
  loadingText: { ...typography.bodyMd, color: colors.secondary },
  toggleContainer: {
    paddingHorizontal: spacing.marginMobile,
    paddingBottom: spacing.sm,
    paddingTop: spacing.sm,
    backgroundColor: colors.surface,
    alignItems: "center",
  },
  toggle: {
    flexDirection: "row",
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: borderRadius.full,
    padding: 2,
    borderWidth: 1,
    borderColor: "rgba(228,190,186,0.3)",
  },
  toggleBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
  },
  toggleActive: {
    backgroundColor: colors.surfaceContainerLowest,
    ...elevation.sm,
  },
  toggleText: { ...typography.labelMd, color: colors.secondary },
  toggleTextActive: { color: colors.onSurface },
  listContent: {
    padding: spacing.marginMobile,
    gap: spacing.gutter,
    paddingBottom: 100,
  },
  headerSection: { gap: spacing.gutter },
  summaryCard: {
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: borderRadius.default,
    padding: spacing.md,
  },
  summaryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: spacing.sm,
  },
  summaryLabel: { ...typography.labelMd, color: colors.secondary },
  summaryTitle: { ...typography.headlineLg, color: colors.onSurface },
  statsRow: { flexDirection: "row", gap: spacing.sm, marginTop: spacing.md },
});