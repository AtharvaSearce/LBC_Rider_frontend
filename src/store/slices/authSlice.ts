import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import * as SecureStore from 'expo-secure-store';
import type { RiderProfile } from '../../types';
import { api } from '../api';

const TOKEN_KEY = 'lbc_auth_token';
const RIDER_KEY = 'lbc_rider_profile';

interface AuthState {
  rider: RiderProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const initialState: AuthState = {
  rider: null,
  isAuthenticated: false,
  isLoading: true,
};

export const checkAuth = createAsyncThunk('auth/checkAuth', async () => {
  const token = await SecureStore.getItemAsync(TOKEN_KEY);
  if (!token) return null;
  const stored = await SecureStore.getItemAsync(RIDER_KEY);
  return stored ? (JSON.parse(stored) as RiderProfile) : null;
});

export const logout = createAsyncThunk('auth/logout', async () => {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
  await SecureStore.deleteItemAsync(RIDER_KEY);
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(checkAuth.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(checkAuth.fulfilled, (state, action: PayloadAction<RiderProfile | null>) => {
        state.rider = action.payload;
        state.isAuthenticated = !!action.payload;
        state.isLoading = false;
      })
      .addCase(checkAuth.rejected, (state) => {
        state.isLoading = false;
      })
      .addCase(logout.fulfilled, (state) => {
        state.rider = null;
        state.isAuthenticated = false;
      })
      .addMatcher(api.endpoints.login.matchFulfilled, (state, { payload }) => {
        state.rider = payload.rider;
        state.isAuthenticated = true;
        state.isLoading = false;
        SecureStore.setItemAsync(TOKEN_KEY, payload.token);
        SecureStore.setItemAsync(RIDER_KEY, JSON.stringify(payload.rider));
      });
  },
});

export default authSlice.reducer;
