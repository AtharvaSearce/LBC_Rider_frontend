import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import * as SecureStore from 'expo-secure-store';
import type {
  Manifest,
  AuthResponse
} from '../types';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:3002';
const TOKEN_KEY = 'lbc_auth_token';

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: BASE_URL,
    prepareHeaders: async (headers) => {
      const token = await SecureStore.getItemAsync(TOKEN_KEY);
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['Manifest','Stop','DeliveryHistory'],
  endpoints: (builder) => ({
    // ─── Auth ────────────────────────────────────────
    login: builder.mutation<AuthResponse, { email: string; password: string }>({
        query: (body) => ({
          url: '/api/auth/login',
          method: 'POST',
          body,
        }),
        invalidatesTags: ['Manifest', 'DeliveryHistory'],
      }),

    // ─── Manifest ────────────────────────────────────
    getManifest: builder.query<Manifest, void>({
      query: () => '/api/manifest',
      providesTags: ['Manifest'],
    }),
  }),
});

export const {
  useGetManifestQuery,
} = api;
