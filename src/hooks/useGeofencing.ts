/**
 * LBC Rider — Geofencing Hook
 * Checks if rider is within a configurable radius of a delivery stop.
 */
import { useState, useCallback } from 'react';
import * as Location from 'expo-location';
import { haversineDistance, formatDistance } from '../utils/haversine';

const DEFAULT_RADIUS_METERS = 100;

interface GeofenceResult {
  isWithinRadius: boolean;
  distanceMeters: number;
  distanceFormatted: string;
  riderLat: number;
  riderLng: number;
}

export function useGeofencing(radiusMeters = DEFAULT_RADIUS_METERS) {
  const [isChecking, setIsChecking] = useState(false);
  const [lastResult, setLastResult] = useState<GeofenceResult | null>(null);

  const checkArrival = useCallback(
    async (stopLat: number, stopLng: number): Promise<GeofenceResult> => {
      setIsChecking(true);
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          // If permission denied, allow override (assume within radius)
          const result: GeofenceResult = {
            isWithinRadius: true,
            distanceMeters: 0,
            distanceFormatted: '0 m',
            riderLat: stopLat,
            riderLng: stopLng,
          };
          setLastResult(result);
          return result;
        }

        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });

        const distance = haversineDistance(
          location.coords.latitude,
          location.coords.longitude,
          stopLat,
          stopLng
        );

        const result: GeofenceResult = {
          isWithinRadius: distance <= radiusMeters,
          distanceMeters: Math.round(distance),
          distanceFormatted: formatDistance(distance),
          riderLat: location.coords.latitude,
          riderLng: location.coords.longitude,
        };

        setLastResult(result);
        return result;
      } catch (error) {
        // On error, allow the rider to proceed (fail-open)
        const result: GeofenceResult = {
          isWithinRadius: true,
          distanceMeters: 0,
          distanceFormatted: '0 m',
          riderLat: stopLat,
          riderLng: stopLng,
        };
        setLastResult(result);
        return result;
      } finally {
        setIsChecking(false);
      }
    },
    [radiusMeters]
  );

  return { checkArrival, isChecking, lastResult };
}
