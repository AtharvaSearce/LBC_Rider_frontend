/**
 * LBC Rider — API Client Service
 * Communicates with the mock Express backend.
 * All responses are typed to match the data models.
 */

import { RouteManifest, Stop, DeliveryResult, AIResponse } from '../types';
import { offlineCache } from './offlineCache';

// Configure base URL — change this when deploying real backend
const BASE_URL = 'http://10.0.2.2:3001/api'; // Android emulator → localhost
const TIMEOUT_MS = 10000;

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error: any) {
    if (error.name === 'AbortError') {
      throw new Error('Request timed out');
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

export const api = {
  // Manifest
  async getManifest(): Promise<RouteManifest> {
    try {
      const data = await request<RouteManifest>('/manifest');
      // Cache for offline use
      await offlineCache.cacheManifest(data);
      return data;
    } catch (error) {
      // Fallback to cached data when offline
      const cached = await offlineCache.getCachedManifest();
      if (cached) {
        console.log('[API] Using cached manifest (offline mode)');
        return cached;
      }
      throw error;
    }
  },

  async getStopDetail(stopId: string): Promise<Stop> {
    return request<Stop>(`/manifest/stop/${stopId}`);
  },

  // Route
  async optimizeRoute(stops: Stop[], priorityStopId: string): Promise<Stop[]> {
    return request<Stop[]>('/route/optimize', {
      method: 'POST',
      body: JSON.stringify({ stops, priorityStopId }),
    });
  },

  async computeRoute(originLat: number, originLng: number, destLat: number, destLng: number) {
    return request<{ polyline: Array<{ lat: number; lng: number }>; eta: string; distance: string }>(
      `/route/compute?originLat=${originLat}&originLng=${originLng}&destLat=${destLat}&destLng=${destLng}`
    );
  },

  // Delivery
  async completeDelivery(stopId: string, result: DeliveryResult): Promise<{ nextStop: Stop | null }> {
    try {
      const response = await request<{ nextStop: Stop | null }>(`/delivery/${stopId}/complete`, {
        method: 'POST',
        body: JSON.stringify(result),
      });
      return response;
    } catch (error) {
      // Queue for sync when offline
      await offlineCache.cacheDeliveryResult(result);
      return { nextStop: null };
    }
  },

  async failDelivery(stopId: string, result: DeliveryResult): Promise<{ nextStop: Stop | null }> {
    try {
      const response = await request<{ nextStop: Stop | null }>(`/delivery/${stopId}/fail`, {
        method: 'POST',
        body: JSON.stringify(result),
      });
      return response;
    } catch (error) {
      await offlineCache.cacheDeliveryResult(result);
      return { nextStop: null };
    }
  },

  async getDeliveryHistory(params?: { date?: string; status?: string; search?: string }) {
    const query = new URLSearchParams();
    if (params?.date) query.set('date', params.date);
    if (params?.status) query.set('status', params.status);
    if (params?.search) query.set('search', params.search);
    const qs = query.toString();
    return request<DeliveryResult[]>(`/deliveries/history${qs ? `?${qs}` : ''}`);
  },

  // AI
  async sendAICommand(text: string): Promise<AIResponse> {
    return request<AIResponse>('/ai/command', {
      method: 'POST',
      body: JSON.stringify({ text }),
    });
  },
};
