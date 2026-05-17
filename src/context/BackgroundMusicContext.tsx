import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState, type AppStateStatus, Platform } from 'react-native';
import { Audio, type AVPlaybackStatus } from 'expo-av';

import { getStoredString, storeString } from '@/src/utils/storage';

const STORAGE_KEY = 'petup_bgm_muted';
const BGM_VOLUME = 0.22;

/** Kevin MacLeod — Creative Commons BY 4.0 (credit in About). */
const BGM_URI =
  'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Happy%20Alley.mp3';

type BackgroundMusicContextValue = {
  muted: boolean;
  toggleMute: () => Promise<void>;
};

const BackgroundMusicContext = createContext<BackgroundMusicContextValue | null>(
  null,
);

export function useBackgroundMusic(): BackgroundMusicContextValue {
  const ctx = useContext(BackgroundMusicContext);
  if (!ctx) {
    return { muted: true, toggleMute: async () => {} };
  }
  return ctx;
}

export function BackgroundMusicProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const soundRef = useRef<Audio.Sound | null>(null);
  const mutedRef = useRef(false);
  const [muted, setMuted] = useState(false);
  const [storageLoaded, setStorageLoaded] = useState(false);
  const [soundReady, setSoundReady] = useState(false);

  mutedRef.current = muted;

  useEffect(() => {
    let cancelled = false;
    getStoredString(STORAGE_KEY).then((v) => {
      if (cancelled) return;
      setMuted(v === '1');
      setStorageLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!storageLoaded || Platform.OS === 'web') return;

    let cancelled = false;

    const run = async () => {
      try {
        await Audio.setAudioModeAsync({
          playsInSilentModeIOS: true,
          staysActiveInBackground: false,
          shouldDuckAndroid: true,
          playThroughEarpieceAndroid: false,
        });

        const { sound } = await Audio.Sound.createAsync(
          { uri: BGM_URI },
          {
            isLooping: true,
            volume: BGM_VOLUME,
            shouldPlay: false,
          },
          (status: AVPlaybackStatus) => {
            if (!status.isLoaded && 'error' in status && status.error) {
              console.warn('[BackgroundMusic] playback status', status.error);
            }
          },
          true,
        );

        if (cancelled) {
          await sound.unloadAsync();
          return;
        }

        soundRef.current = sound;
        setSoundReady(true);

        if (!mutedRef.current) {
          await sound.playAsync();
        }
      } catch (e) {
        console.warn('[BackgroundMusic] init failed', e);
      }
    };

    void run();

    return () => {
      cancelled = true;
      const s = soundRef.current;
      soundRef.current = null;
      setSoundReady(false);
      if (s) {
        void s.unloadAsync();
      }
    };
  }, [storageLoaded]);

  useEffect(() => {
    if (!soundReady || !soundRef.current || Platform.OS === 'web') return;
    const s = soundRef.current;
    void (async () => {
      try {
        if (muted) {
          await s.pauseAsync();
        } else {
          await s.playAsync();
        }
      } catch (e) {
        console.warn('[BackgroundMusic] play/pause', e);
      }
    })();
  }, [muted, soundReady]);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    const onAppState = (state: AppStateStatus) => {
      const s = soundRef.current;
      if (!s) return;
      if (state !== 'active') {
        void s.pauseAsync().catch(() => {});
        return;
      }
      if (!mutedRef.current) {
        void s.playAsync().catch(() => {});
      }
    };

    const sub = AppState.addEventListener('change', onAppState);
    return () => sub.remove();
  }, []);

  const toggleMute = useCallback(async () => {
    if (Platform.OS === 'web') return;
    setMuted((prev) => {
      const next = !prev;
      void storeString(STORAGE_KEY, next ? '1' : '0');
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      muted,
      toggleMute,
    }),
    [muted, toggleMute],
  );

  return (
    <BackgroundMusicContext.Provider value={value}>
      {children}
    </BackgroundMusicContext.Provider>
  );
}
