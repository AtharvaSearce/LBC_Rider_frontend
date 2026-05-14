import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from './index';

// ─── Manifest selectors ─────────────────────────────
export const selectManifestState = (state: RootState) => state.manifest;
export const selectStops = (state: RootState) => state.manifest.stops;

export const selectRouteStats = createSelector(
  [selectStops],
  (stops) => {
    const total = stops.length;
    const completed = stops.filter((s) => s.status === 'completed').length;
    const rts = stops.filter((s) => s.status === 'rts').length;
    const retryableFailed = stops.filter(
      (s) => s.status === 'failed' && (s.attemptCount || 0) < (s.maxAttempts || 3),
    ).length;
    const remaining = stops.filter((s) => ['pending', 'in_progress'].includes(s.status)).length + retryableFailed;
    return { total, completed, failed: rts, remaining };
  },
);
