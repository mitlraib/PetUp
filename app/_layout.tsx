import '@/src/utils/forceLtrLayout';
import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Image, Platform, StyleSheet, View } from 'react-native';
import 'react-native-reanimated';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import { ensureApiBaseUrlResolved } from '@/constants/Network';
import { AuthContextProvider, useAuth } from '@/src/context/AuthContext';
import { BackgroundMusicProvider } from '@/src/context/BackgroundMusicContext';
import { DogContextProvider } from '@/src/context/DogContext';
import { TypographyProvider } from '@/src/context/TypographyContext';
import { OnboardingGateContext } from '@/src/context/OnboardingGateContext';
import OnboardingScreen from './onboarding/OnboardingScreen';
import { hasCompletedOnboarding, resetAllIntros } from '@/src/utils/onboarding';

import axios from 'axios';
import { getStoredString } from '@/src/utils/storage';
import colors from '@/src/utils/colors';
import { LanguageProvider, useLanguage } from '@/src/i18n';

const PetUpTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.purpleIsh,
    card: colors.purpleIsh,
    text: colors.text,
    border: colors.cardBorder,
    primary: colors.darkPurple,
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

  if (!loaded || !apiUrlReady) {
    return <AppLoadingScreen />;
  }

  return (
    <SafeAreaProvider>
      <LanguageProvider>
        <AuthContextProvider>
          <DogContextProvider>
            <TypographyProvider>
              <BackgroundMusicProvider>
                <ThemeProvider value={PetUpTheme}>
                  <AppWithOnboarding />
                </ThemeProvider>
              </BackgroundMusicProvider>
            </TypographyProvider>
          </DogContextProvider>
        </AuthContextProvider>
      </LanguageProvider>
    </SafeAreaProvider>
  );
}

function AppWithOnboarding() {
  const { user, token, loading } = useAuth();
  const { language } = useLanguage();
  const [onboardingDone, setOnboardingDone] = useState<boolean | null>(null);
  const onboardingUserId = user?._id ?? null;

  const replayOnboarding = useCallback(() => {
    void resetAllIntros(onboardingUserId).then(() => setOnboardingDone(false));
  }, [onboardingUserId]);

  const onboardingGateValue = useMemo(
    () => ({ replayOnboarding }),
    [replayOnboarding],
  );

  useEffect(() => {
    if (user === undefined && (loading || token)) {
      return;
    }

    let cancelled = false;
    void hasCompletedOnboarding(onboardingUserId).then((done) => {
      if (!cancelled) setOnboardingDone(done);
    });

    return () => {
      cancelled = true;
    };
  }, [user, token, loading, onboardingUserId]);

  useEffect(() => {
    if (onboardingDone !== null) {
      SplashScreen.hideAsync();
    }
  }, [onboardingDone]);

  if (onboardingDone === null) {
    return <AppLoadingScreen />;
  }

  return (
    <OnboardingGateContext.Provider value={onboardingGateValue}>
      {/* Remount on language change so every screen picks up the new texts and styles. */}
      <RootSafeFrame key={language}>
        {onboardingDone ? (
          <Stack
            screenOptions={{
              headerShown: false,
            }}
          >
            <Stack.Screen name="swipepage/SwipePage" options={{ headerShown: false }} />
            <Stack.Screen name="+not-found" />
          </Stack>
        ) : (
          <OnboardingScreen
            userId={onboardingUserId}
            onComplete={() => setOnboardingDone(true)}
          />
        )}
      </RootSafeFrame>
    </OnboardingGateContext.Provider>
  );
}

function AppLoadingScreen() {
  return (
    <View style={styles.bootScreen}>
      <View style={styles.bootLogoFrame}>
        <Image
          source={require('../assets/images/logo.png')}
          style={styles.bootLogo}
          resizeMode="contain"
          accessibilityLabel="PetUp"
        />
      </View>
      <ActivityIndicator size="large" color={colors.darkPurple} style={styles.bootSpinner} />
    </View>
  );
}

function RootSafeFrame({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <View style={{ height: insets.top, backgroundColor: colors.homeCanvas }} />
      <View style={styles.topDivider} />
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  bootScreen: {
    flex: 1,
    backgroundColor: colors.purpleIsh,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  bootLogoFrame: {
    width: 240,
    height: 240,
    borderRadius: 40,
    backgroundColor: '#E4D0EF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bootLogo: {
    width: 190,
    height: 190,
  },
  bootSpinner: {
    marginTop: 28,
  },
  root: {
    flex: 1,
    backgroundColor: colors.homeCanvas,
  },
  topDivider: {
    height: 1,
    backgroundColor: 'rgba(53, 6, 62, 0.18)',
  },
  content: {
    flex: 1,
  },
});
