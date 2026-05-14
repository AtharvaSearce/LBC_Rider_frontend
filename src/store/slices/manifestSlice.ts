import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { Manifest, Stop, LatLng } from '../../types';
import { api } from '../api';

interface ManifestState {
  manifest: Manifest | null;
  stops: Stop[];
  currentStopIndex: number;
  routePolyline: LatLng[];
  isLoading: boolean;
  error: string | null;
}

const initialState: ManifestState = {
  manifest: null,
  stops: [],
  currentStopIndex: -1,
  routePolyline: [],
  isLoading: false,
  error: null,
};

function findCurrentIndex(stops: Stop[]): number {
  return stops.findIndex((s) => s.status === 'in_progress');
}

function sortStops(stops: Stop[]): Stop[] {
  return [...stops].sort((a, b) => a.sequence - b.sequence);
}

const manifestSlice = createSlice({
  name: 'manifest',
  initialState,
  reducers: {
    setManifestFromCache(state, action: PayloadAction<Manifest>) {
      const manifest = action.payload;
      const stops = sortStops(manifest.stops as unknown as Stop[]);
      state.manifest = manifest;
      state.stops = stops;
      state.currentStopIndex = findCurrentIndex(stops);
      state.isLoading = false;
      state.error = null;
    },
    reorderStops(state, action: PayloadAction<string[]>) {
      const orderMap = new Map(action.payload.map((id, i) => [id, i]));
      const reordered = [...state.stops]
        .sort((a, b) => {
          const aIdx = orderMap.get(a.stopId);
          const bIdx = orderMap.get(b.stopId);
          if (aIdx !== undefined && bIdx !== undefined) return aIdx - bIdx;
          return a.sequence - b.sequence;
        })
        .map((s, i) => ({ ...s, sequence: i + 1 }));
      state.stops = reordered;
      state.currentStopIndex = findCurrentIndex(reordered);
    },
    updateStopStatus(state, action: PayloadAction<{ stopId: string; status: Stop['status'] }>) {
      state.stops = state.stops.map((s) =>
        s.stopId === action.payload.stopId ? { ...s, status: action.payload.status } : s
      );
      state.currentStopIndex = findCurrentIndex(state.stops);
    },
    completeDelivery(state, action: PayloadAction<{ stopId: string; nextStop?: Stop }>) {
      state.stops = state.stops.map((s) => {
        if (s.stopId === action.payload.stopId) return { ...s, status: 'completed' as const };
        if (action.payload.nextStop && s.stopId === action.payload.nextStop.stopId)
          return { ...s, status: 'in_progress' as const };
        return s;
      });
      if (state.manifest) {
        state.manifest.completedStops += 1;
      }
      state.currentStopIndex = findCurrentIndex(state.stops);
    },
    failDelivery(state, action: PayloadAction<{ stopId: string; nextStop?: Stop }>) {
      state.stops = state.stops.map((s) => {
        if (s.stopId === action.payload.stopId) {
          const newAttemptCount = (s.attemptCount || 0) + 1;
          const maxAttempts = s.maxAttempts || 3;
          const isExhausted = newAttemptCount >= maxAttempts;
          return {
            ...s,
            attemptCount: newAttemptCount,
            status: isExhausted ? ('rts' as const) : ('failed' as const),
          };
        }
        if (action.payload.nextStop && s.stopId === action.payload.nextStop.stopId)
          return { ...s, status: 'in_progress' as const };
        return s;
      });
      if (state.manifest) {
        state.manifest.failedStops += 1;
      }
      state.currentStopIndex = findCurrentIndex(state.stops);
    },
    setRoutePolyline(state, action: PayloadAction<LatLng[]>) {
      state.routePolyline = action.payload;
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload;
    },
    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
      state.isLoading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addMatcher(api.endpoints.getManifest.matchPending, (state) => {
        state.isLoading = true;
      })
      .addMatcher(api.endpoints.getManifest.matchFulfilled, (state, { payload }) => {
        const stops = sortStops(payload.stops as unknown as Stop[]);
        state.manifest = payload;
        state.stops = stops;
        state.currentStopIndex = findCurrentIndex(stops);
        state.isLoading = false;
        state.error = null;
      })
      .addMatcher(api.endpoints.getManifest.matchRejected, (state, { error }) => {
        state.error = error.message || 'Failed to load manifest';
        state.isLoading = false;
      });
  },
});

export const {
  setManifestFromCache,
  reorderStops,
  updateStopStatus,
  completeDelivery,
  failDelivery,
  setRoutePolyline,
  setLoading,
  setError,
} = manifestSlice.actions;

export default manifestSlice.reducer;
