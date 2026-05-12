/**
 * LBC Rider — Manifest Store
 * Central state management using Context + useReducer
 */

import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { RouteManifest, Stop, DeliveryResult, StopStatus } from '../types';

// State
interface ManifestState {
  manifest: RouteManifest | null;
  currentStopIndex: number;
  isLoading: boolean;
  isSyncing: boolean;
  error: string | null;
  deliveryHistory: DeliveryResult[];
}

const initialState: ManifestState = {
  manifest: null,
  currentStopIndex: 0,
  isLoading: true,
  isSyncing: false,
  error: null,
  deliveryHistory: [],
};

// Actions
type ManifestAction =
  | { type: 'SYNC_MANIFEST'; payload: RouteManifest }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_SYNCING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'REORDER_STOPS'; payload: Stop[] }
  | { type: 'COMPLETE_DELIVERY'; payload: { stopId: string; result: DeliveryResult } }
  | { type: 'FAIL_DELIVERY'; payload: { stopId: string; result: DeliveryResult } }
  | { type: 'UPDATE_STOP_STATUS'; payload: { stopId: string; status: StopStatus } }
  | { type: 'ADVANCE_TO_NEXT_STOP' };

// Reducer
function manifestReducer(state: ManifestState, action: ManifestAction): ManifestState {
  switch (action.type) {
    case 'SYNC_MANIFEST':
      return {
        ...state,
        manifest: action.payload,
        isLoading: false,
        error: null,
        currentStopIndex: action.payload.stops.findIndex(s => s.status === 'pending'),
      };

    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };

    case 'SET_SYNCING':
      return { ...state, isSyncing: action.payload };

    case 'SET_ERROR':
      return { ...state, error: action.payload, isLoading: false };

    case 'REORDER_STOPS':
      if (!state.manifest) return state;
      return {
        ...state,
        manifest: {
          ...state.manifest,
          stops: action.payload,
        },
        currentStopIndex: action.payload.findIndex(s => s.status === 'pending'),
      };

    case 'COMPLETE_DELIVERY': {
      if (!state.manifest) return state;
      const updatedStops = state.manifest.stops.map(stop =>
        stop.id === action.payload.stopId
          ? { ...stop, status: 'completed' as StopStatus, completedAt: action.payload.result.timestamp }
          : stop
      );
      const completedCount = updatedStops.filter(s => s.status === 'completed').length;
      return {
        ...state,
        manifest: {
          ...state.manifest,
          stops: updatedStops,
          completedStops: completedCount,
        },
        deliveryHistory: [...state.deliveryHistory, action.payload.result],
      };
    }

    case 'FAIL_DELIVERY': {
      if (!state.manifest) return state;
      const updatedStops = state.manifest.stops.map(stop =>
        stop.id === action.payload.stopId
          ? {
              ...stop,
              status: 'failed' as StopStatus,
              attemptCount: stop.attemptCount + 1,
              failureReason: action.payload.result.failureReason,
              failureNotes: action.payload.result.failureNotes,
            }
          : stop
      );
      const failedCount = updatedStops.filter(s => s.status === 'failed').length;
      return {
        ...state,
        manifest: {
          ...state.manifest,
          stops: updatedStops,
          failedStops: failedCount,
        },
        deliveryHistory: [...state.deliveryHistory, action.payload.result],
      };
    }

    case 'UPDATE_STOP_STATUS': {
      if (!state.manifest) return state;
      const updatedStops = state.manifest.stops.map(stop =>
        stop.id === action.payload.stopId
          ? { ...stop, status: action.payload.status }
          : stop
      );
      return {
        ...state,
        manifest: { ...state.manifest, stops: updatedStops },
      };
    }

    case 'ADVANCE_TO_NEXT_STOP': {
      if (!state.manifest) return state;
      const nextIndex = state.manifest.stops.findIndex(
        (s, i) => i > state.currentStopIndex && s.status === 'pending'
      );
      return {
        ...state,
        currentStopIndex: nextIndex >= 0 ? nextIndex : state.currentStopIndex,
      };
    }

    default:
      return state;
  }
}

// Context
interface ManifestContextValue {
  state: ManifestState;
  dispatch: React.Dispatch<ManifestAction>;
  // Computed selectors
  currentStop: Stop | null;
  pendingStops: Stop[];
  completedStops: Stop[];
  failedStops: Stop[];
  remainingCount: number;
}

const ManifestContext = createContext<ManifestContextValue | null>(null);

// Provider
export function ManifestProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(manifestReducer, initialState);

  const currentStop = state.manifest?.stops[state.currentStopIndex] ?? null;
  const pendingStops = state.manifest?.stops.filter(s => s.status === 'pending') ?? [];
  const completedStops = state.manifest?.stops.filter(s => s.status === 'completed') ?? [];
  const failedStops = state.manifest?.stops.filter(s => s.status === 'failed') ?? [];
  const remainingCount = pendingStops.length;

  return (
    <ManifestContext.Provider
      value={{ state, dispatch, currentStop, pendingStops, completedStops, failedStops, remainingCount }}
    >
      {children}
    </ManifestContext.Provider>
  );
}

// Hook
export function useManifest() {
  const context = useContext(ManifestContext);
  if (!context) {
    throw new Error('useManifest must be used within a ManifestProvider');
  }
  return context;
}
