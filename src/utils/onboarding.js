import { getStoredString, storeString, removeStoredData } from '@/src/utils/storage';

/** Bump version when slides change so users see the updated flow once. */
export const ONBOARDING_KEY = 'petup_onboarding_seen_v4';
export const SWIPE_TUTORIAL_KEY = 'petup_swipe_tutorial_seen_v3';
export const DETAILS_TUTORIAL_KEY = 'petup_dog_details_tutorial_seen_v2';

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

export async function resetAllIntros() {
  await Promise.all([
    removeStoredData(ONBOARDING_KEY),
    removeStoredData(SWIPE_TUTORIAL_KEY),
    removeStoredData(DETAILS_TUTORIAL_KEY),
  ]);
}
