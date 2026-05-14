import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Manifest, DeliveryProof, FailureData } from '../types';

const KEYS = {
  MANIFEST: '@lbc/manifest',
  DELIVERY_QUEUE: '@lbc/delivery_queue',
  LAST_SYNC: '@lbc/last_sync',
};

interface QueuedDelivery {
  id: string;
  stopId: string;
  type: 'complete' | 'fail';
  data: DeliveryProof | FailureData;
  timestamp: string;
}

class OfflineCache {
  async cacheManifest(manifest: Manifest): Promise<void> {
    await AsyncStorage.setItem(KEYS.MANIFEST, JSON.stringify(manifest));
    await AsyncStorage.setItem(KEYS.LAST_SYNC, new Date().toISOString());
  }

  async getCachedManifest(): Promise<Manifest | null> {
    try {
      const data = await AsyncStorage.getItem(KEYS.MANIFEST);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  async queueDeliveryResult(
    stopId: string,
    type: 'complete' | 'fail',
    data: DeliveryProof | FailureData
  ): Promise<void> {
    const queue = await this.getPendingSyncs();
    const entry: QueuedDelivery = {
      id: `${stopId}-${Date.now()}`,
      stopId,
      type,
      data,
      timestamp: new Date().toISOString(),
    };
    queue.push(entry);
    await AsyncStorage.setItem(KEYS.DELIVERY_QUEUE, JSON.stringify(queue));
  }

  async getPendingSyncs(): Promise<QueuedDelivery[]> {
    try {
      const data = await AsyncStorage.getItem(KEYS.DELIVERY_QUEUE);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  async removeFromQueue(id: string): Promise<void> {
    const queue = await this.getPendingSyncs();
    const filtered = queue.filter((item) => item.id !== id);
    await AsyncStorage.setItem(KEYS.DELIVERY_QUEUE, JSON.stringify(filtered));
  }

  async clearSyncQueue(): Promise<void> {
    await AsyncStorage.removeItem(KEYS.DELIVERY_QUEUE);
  }

  async getLastSyncTime(): Promise<string | null> {
    return AsyncStorage.getItem(KEYS.LAST_SYNC);
  }

  async clearAll(): Promise<void> {
    await AsyncStorage.multiRemove([KEYS.MANIFEST, KEYS.DELIVERY_QUEUE, KEYS.LAST_SYNC]);
  }
}

export const offlineCache = new OfflineCache();
