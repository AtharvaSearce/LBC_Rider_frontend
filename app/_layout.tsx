import React, { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { ManifestProvider } from '../src/store/manifestStore';
import { Colors } from '../src/theme';
import { SplashScreenView } from '../src/screens/SplashScreen';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [showSplash, setShowSplash] = useState(true);
  const fontsLoaded = true; // Bypassing font load for MVP since assets are missing

  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  if (showSplash) {
    return (
      <ManifestProvider>
        <SplashScreenView onFinish={() => setShowSplash(false)} />
      </ManifestProvider>
    );
  }

  return (
    <ManifestProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="active-route/[id]" options={{ presentation: 'card' }} />
        <Stack.Screen name="stop-detail/[id]" options={{ presentation: 'card' }} />
        <Stack.Screen name="delivery-success/[id]" options={{ presentation: 'modal' }} />
        <Stack.Screen name="delivery-failed/[id]" options={{ presentation: 'modal' }} />
      </Stack>
    </ManifestProvider>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.primaryContainer },
});
