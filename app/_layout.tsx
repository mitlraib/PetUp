import '@/src/utils/forceLtrLayout';
import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import 'react-native-reanimated';

import { ensureApiBaseUrlResolved } from '@/constants/Network';
import { AuthContextProvider } from '@/src/context/AuthContext';
import { BackgroundMusicProvider } from '@/src/context/BackgroundMusicContext';
import { DogContextProvider } from '@/src/context/DogContext';
import { TypographyProvider } from '@/src/context/TypographyContext';

import axios from 'axios';
import { getStoredString } from '@/src/utils/storage';
import colors from '@/src/utils/colors';

const PetUpTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.purpleIsh,
    card: colors.purpleIsh,
    text: '#1a1a1a',
  },
};
// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

axios.interceptors.request.use(async (req) => {
  const token = await getStoredString("token")  
  if (token) {
    req.headers.Authorization = `Bearer ${token}`
  }
  return req
})
export default function RootLayout() {
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });
  const [apiUrlReady, setApiUrlReady] = useState(Platform.OS === 'web');

  useEffect(() => {
    if (Platform.OS === 'web') return;
    let cancelled = false;
    ensureApiBaseUrlResolved().finally(() => {
      if (!cancelled) setApiUrlReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (loaded && apiUrlReady) {
      SplashScreen.hideAsync();
    }
  }, [loaded, apiUrlReady]);

  if (!loaded || !apiUrlReady) {
    return null;
  }

  return (
    <AuthContextProvider>
      <DogContextProvider>
        <TypographyProvider>
          <BackgroundMusicProvider>
            <ThemeProvider value={PetUpTheme}>
              <Stack
                screenOptions={{
                  headerShown: false,
                }}
              >
                <Stack.Screen name="swipepage/SwipePage" options={{ headerShown: false }} />
                <Stack.Screen name="+not-found" />
              </Stack>
            </ThemeProvider>
          </BackgroundMusicProvider>
        </TypographyProvider>
      </DogContextProvider>
    </AuthContextProvider>
  );
}
