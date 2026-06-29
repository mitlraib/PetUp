import { createContext, useContext } from 'react';

export const OnboardingGateContext = createContext({
  replayOnboarding: () => {},
});

export function useOnboardingGate() {
  return useContext(OnboardingGateContext);
}
