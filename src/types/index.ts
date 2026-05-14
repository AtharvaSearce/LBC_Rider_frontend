/**
 * LBC Rider — Type Definitions
 * Core data models for the delivery app
 */

export interface RiderProfile {
  id: string;
  name: string;
  phone: string;
  hubName: string;
  zone: string;
  avatarUrl?: string;
}

export interface Address {
  text: string;
  lat: number;
  lng: number;
}

export interface Recipient {
  name: string;
  phone: string;
}

export type StopStatus = 'pending' | 'completed' | 'failed' | 'rts';

export interface Stop {
  _id: string;
  id: string;
  stopId: string;
  manifestId: string;
  sequence: number;
  status: 'pending' | 'in_progress' | 'completed' | 'failed' | 'rts';
  recipient: Recipient;
  address: Address;
  trackingNumber: string;
  serviceType: string;
  codAmount: number;
  packageDetails: string;
  specialInstructions: string;
  distance: number;
  eta: string;
  attemptCount: number;
  maxAttempts: number;
  deliveryResult?: DeliveryResult;
}

export interface RouteManifest {
  id: string;
  routeName: string;
  date: string;
  status: 'pending' | 'in_progress' | 'completed';
  rider: RiderProfile;
  stops: Stop[];
  totalStops: number;
  completedStops: number;
  failedStops: number;
}

export interface DeliveryResult {
  stopId: string;
  outcome: 'completed' | 'failed';
  timestamp: string;
  signatureUri?: string;
  photoUri?: string;
  codCollected?: number;
  failureReason?: string;
  failureNotes?: string;
  nextAction?: 'reschedule' | 'rts' | 'keep_in_route';
  overrideReason?: string;
  gpsLat?: number;
  gpsLng?: number;
}

export type AIIntentType = 'OPTIMIZE_ROUTE' | 'FILTER_HISTORY' | 'QUERY_STATUS' | 'UNKNOWN';

export interface AIIntent {
  type: AIIntentType;
  priorityStopId?: string;
  date?: string;
  status?: string;
  query?: string;
  rawText: string;
}

export interface AIResponse {
  intent: AIIntent;
  message: string;
  action?: {
    tab?: string;
    filters?: Record<string, string>;
    reorderedStops?: string[];
  };
}

export interface Manifest {
  _id: string;
  manifestId: string;
  riderId: string;
  date: string;
  status: 'pending' | 'in_progress' | 'completed';
  totalStops: number;
  completedStops: number;
  failedStops: number;
  stops: Stop[];
}

export interface LatLng {
  lat: number;
  lng: number;
}

export interface AuthResponse {
  token: string;
  rider: RiderProfile;
}

export interface DeliveryProof {
  signatureBase64?: string;
  photoBase64?: string;
  codCollected?: number;
  timestamp: string;
}

export interface FailureData {
  reason: string;
  notes: string;
  photoBase64?: string;
  nextAction: 'reschedule' | 'rts' | 'retry';
  timestamp: string;
}
