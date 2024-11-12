import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/useColorScheme';
import { AuthContextProvider } from './src/context/AuthContext';
import { DogContextProvider } from './swipepage/DogContext';

import axios from 'axios';
import { getStoredString } from './src/utils/storage';
// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

axios.interceptors.request.use(async (req) => {
  const token = await getStoredString("token")  
  if (token) { 
    req.headers.Authorization = `Bearer ${token}`
    console.log(    req.headers.Authorization)
  }
  return req
})
export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <AuthContextProvider>
      <DogContextProvider>

      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack screenOptions={{
          headerShown:false
        }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }}  />
           <Stack.Screen name="swipepage"  options={{ headerShown: false }} /> 
           <Stack.Screen name="userProfile"  options={{ headerShown: false, presentation: 'modal' }} /> 
          <Stack.Screen name="+not-found" />
        </Stack>
        </ThemeProvider>
      </DogContextProvider>
    </AuthContextProvider>
  );
}
