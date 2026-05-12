/**
 * LBC Rider — Offline Cache Service
 * AsyncStorage-based offline caching.
 * Future: Migrate to Firestore offline.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { RouteManifest, DeliveryResult } from '../types';

const KEYS = {
  MANIFEST: '@lbc_cache_manifest',
  DELIVERY_QUEUE: '@lbc_cache_delivery_queue',
  LAST_SYNC: '@lbc_cache_last_sync',
};

export const offlineCache = {
  // Manifest caching
  async cacheManifest(data: RouteManifest): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.MANIFEST, JSON.stringify(data));
      await AsyncStorage.setItem(KEYS.LAST_SYNC, new Date().toISOString());
    } catch (error) {
      console.error('[OfflineCache] Error caching manifest:', error);
    }
  },

  async getCachedManifest(): Promise<RouteManifest | null> {
    try {
      const stored = await AsyncStorage.getItem(KEYS.MANIFEST);
      return stored ? JSON.parse(stored) : null;
    } catch (error) {
      console.error('[OfflineCache] Error getting cached manifest:', error);
      return null;
    }
  },

  async getLastSyncTime(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(KEYS.LAST_SYNC);
    } catch (error) {
      console.error('[OfflineCache] Error getting last sync time:', error);
      return null;
    }
  },

  // Delivery result queue (for offline sync)
  async cacheDeliveryResult(result: DeliveryResult): Promise<void> {
    try {
      const queue = await this.getPendingSyncs();
      
      // Update existing result for this stop if it exists, otherwise add new
      const existingIndex = queue.findIndex(r => r.stopId === result.stopId);
      if (existingIndex > -1) {
        queue[existingIndex] = result;
      } else {
        queue.push(result);
      }
      
      await AsyncStorage.setItem(KEYS.DELIVERY_QUEUE, JSON.stringify(queue));
    } catch (error) {
      console.error('[OfflineCache] Error caching delivery result:', error);
    }
  },

  async getPendingSyncs(): Promise<DeliveryResult[]> {
    try {
      const stored = await AsyncStorage.getItem(KEYS.DELIVERY_QUEUE);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('[OfflineCache] Error getting pending syncs:', error);
      return [];
    }
  },

  async removeSyncedResult(stopId: string): Promise<void> {
    try {
      const queue = await this.getPendingSyncs();
      const filtered = queue.filter(r => r.stopId !== stopId);
      await AsyncStorage.setItem(KEYS.DELIVERY_QUEUE, JSON.stringify(filtered));
    } catch (error) {
      console.error('[OfflineCache] Error removing synced result:', error);
    }
  },

  async clearSyncQueue(): Promise<void> {
    try {
      await AsyncStorage.removeItem(KEYS.DELIVERY_QUEUE);
    } catch (error) {
      console.error('[OfflineCache] Error clearing sync queue:', error);
    }
  },

  async clearAll(): Promise<void> {
    try {
      await AsyncStorage.multiRemove(Object.values(KEYS));
    } catch (error) {
      console.error('[OfflineCache] Error clearing all offline cache:', error);
    }
  },
};
