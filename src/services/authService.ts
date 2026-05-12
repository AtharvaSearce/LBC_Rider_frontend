/**
 * LBC Rider — Auth Service
 * Abstraction layer for rider authentication.
 * MVP: Auto-loads mock rider profile.
 * Future: MongoDB Atlas / JWT integration.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { RiderProfile } from '../types';

const AUTH_STORAGE_KEY = '@lbc_rider_auth';

// Mock rider profile for MVP
const MOCK_RIDER: RiderProfile = {
  id: 'RIDER-001',
  name: 'Carlos Reyes',
  phone: '+63 917 123 4567',
  hubName: 'Makati Hub',
  zone: 'Zone 4A',
};

export interface LoginCredentials {
  riderId: string;
  password: string;
}

export interface AuthService {
  login(credentials: LoginCredentials): Promise<RiderProfile>;
  logout(): Promise<void>;
  getCurrentRider(): Promise<RiderProfile | null>;
  isAuthenticated(): Promise<boolean>;
  autoLogin(): Promise<RiderProfile>;
}

/**
 * Mock implementation — returns hardcoded rider profile.
 * Replace this class with a real auth service (MongoDB Atlas, Firebase Auth, etc.)
 * by implementing the same AuthService interface.
 */
class MockAuthService implements AuthService {
  async login(_credentials: LoginCredentials): Promise<RiderProfile> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 300));
    await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(MOCK_RIDER));
    return MOCK_RIDER;
  }

  async logout(): Promise<void> {
    await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
  }

  async getCurrentRider(): Promise<RiderProfile | null> {
    const stored = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored) as RiderProfile;
    }
    return null;
  }

  async isAuthenticated(): Promise<boolean> {
    const rider = await this.getCurrentRider();
    return rider !== null;
  }

  async autoLogin(): Promise<RiderProfile> {
    // MVP: Always auto-login with mock rider
    await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(MOCK_RIDER));
    return MOCK_RIDER;
  }
}

// Export singleton instance
export const authService: AuthService = new MockAuthService();
