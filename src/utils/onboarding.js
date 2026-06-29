import { getStoredString, storeString, removeStoredData } from '@/src/utils/storage';

/** Bump version if onboarding slides change and should show again for everyone. */
export const ONBOARDING_KEY = 'petup_onboarding_seen_v3';

export async function hasCompletedOnboarding() {
  const value = await getStoredString(ONBOARDING_KEY);
  return value === '1';
}

export async function markOnboardingSeen() {
  await storeString(ONBOARDING_KEY, '1');
}

export async function resetOnboarding() {
  await removeStoredData(ONBOARDING_KEY);
}
