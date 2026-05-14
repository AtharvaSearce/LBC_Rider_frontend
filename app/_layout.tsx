import React, { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { Provider } from 'react-redux';
import { ManifestProvider } from '../src/store/manifestStore';
import { store } from '../src/store';
import { colors } from '../src/theme';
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
      <Provider store={store}>
        <ManifestProvider>
          <SplashScreenView onFinish={() => setShowSplash(false)} />
        </ManifestProvider>
      </Provider>
    );
  }

  return (
    <Provider store={store}>
      <ManifestProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="active-route/[id]" options={{ presentation: 'card' }} />
          <Stack.Screen name="stop-detail/[id]" options={{ presentation: 'card' }} />
          <Stack.Screen name="delivery-success/[id]" options={{ presentation: 'modal' }} />
          <Stack.Screen name="delivery-failed/[id]" options={{ presentation: 'modal' }} />
        </Stack>
      </ManifestProvider>
    </Provider>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.primaryContainer },
});
