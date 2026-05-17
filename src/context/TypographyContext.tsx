import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { getStoredString, storeString } from '@/src/utils/storage';

const STORAGE_KEY = 'petup_text_scale';

const DEFAULT_SCALE = 1;
const MIN_SCALE = 0.85;
const MAX_SCALE = 1.35;
const STEP = 0.05;

function clampScale(n: number) {
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, Math.round(n / STEP) * STEP));
}

type TypographyContextValue = {
  textScale: number;
  increaseTextScale: () => void;
  decreaseTextScale: () => void;
  resetTextScale: () => void;
};

const TypographyContext = createContext<TypographyContextValue | null>(null);

export function useTypography(): TypographyContextValue {
  const ctx = useContext(TypographyContext);
  if (!ctx) {
    return {
      textScale: DEFAULT_SCALE,
      increaseTextScale: () => {},
      decreaseTextScale: () => {},
      resetTextScale: () => {},
    };
  }
  return ctx;
}

export function TypographyProvider({ children }: { children: React.ReactNode }) {
  const [textScale, setTextScaleState] = useState(DEFAULT_SCALE);

  useEffect(() => {
    let cancelled = false;
    getStoredString(STORAGE_KEY).then((raw) => {
      if (cancelled) return;
      const n = raw != null ? parseFloat(raw) : DEFAULT_SCALE;
      setTextScaleState(clampScale(Number.isFinite(n) ? n : DEFAULT_SCALE));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const setScaled = useCallback((next: number) => {
    const v = clampScale(next);
    void storeString(STORAGE_KEY, String(v));
    setTextScaleState(v);
  }, []);

  const increaseTextScale = useCallback(() => {
    setTextScaleState((prev) => {
      const v = clampScale(prev + STEP);
      void storeString(STORAGE_KEY, String(v));
      return v;
    });
  }, []);

  const decreaseTextScale = useCallback(() => {
    setTextScaleState((prev) => {
      const v = clampScale(prev - STEP);
      void storeString(STORAGE_KEY, String(v));
      return v;
    });
  }, []);

  const resetTextScale = useCallback(() => {
    setScaled(DEFAULT_SCALE);
  }, [setScaled]);

  const value = useMemo(
    () => ({
      textScale,
      increaseTextScale,
      decreaseTextScale,
      resetTextScale,
    }),
    [textScale, increaseTextScale, decreaseTextScale, resetTextScale],
  );

  return (
    <TypographyContext.Provider value={value}>{children}</TypographyContext.Provider>
  );
}
