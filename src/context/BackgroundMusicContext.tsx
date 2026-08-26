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
import {
  createAudioPlayer,
  setAudioModeAsync,
  type AudioPlayer,
} from 'expo-audio';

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
  const playerRef = useRef<AudioPlayer | null>(null);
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
        await setAudioModeAsync({
          playsInSilentMode: true,
          shouldPlayInBackground: false,
          interruptionMode: 'duckOthers',
        });

        const player = createAudioPlayer({ uri: BGM_URI });
        player.loop = true;
        player.volume = mutedRef.current ? 0 : BGM_VOLUME;

        if (cancelled) {
          player.remove();
          return;
        }

        playerRef.current = player;
        setSoundReady(true);

        if (!mutedRef.current) {
          player.play();
        }
      } catch (e) {
        console.warn('[BackgroundMusic] init failed', e);
      }
    };

    void run();

    return () => {
      cancelled = true;
      const player = playerRef.current;
      playerRef.current = null;
      setSoundReady(false);
      if (player) {
        player.remove();
      }
    };
  }, [storageLoaded]);

  useEffect(() => {
    if (!soundReady || !playerRef.current || Platform.OS === 'web') return;
    const player = playerRef.current;
    try {
      if (muted) {
        // Zero the volume in addition to pausing: on some devices pause()
        // alone leaves a moment of audible sound while the stream buffer drains.
        player.volume = 0;
        player.pause();
      } else {
        player.volume = BGM_VOLUME;
        player.play();
      }
    } catch (e) {
      console.warn('[BackgroundMusic] play/pause', e);
    }
  }, [muted, soundReady]);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    const onAppState = (state: AppStateStatus) => {
      const player = playerRef.current;
      if (!player) return;
      if (state !== 'active') {
        try {
          player.pause();
        } catch {
          // ignore
        }
        return;
      }
      if (!mutedRef.current) {
        try {
          player.play();
        } catch {
          // ignore
        }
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
