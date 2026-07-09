import { getStoredString, storeString, removeStoredData } from '@/src/utils/storage';

/** Bump version when slides change so users see the updated flow once. */
export const ONBOARDING_KEY = 'petup_onboarding_seen_v4';
export const SWIPE_TUTORIAL_KEY = 'petup_swipe_tutorial_seen_v3';
export const DETAILS_TUTORIAL_KEY = 'petup_dog_details_tutorial_seen_v2';

export const GUEST_ONBOARDING_SCOPE = 'guest';

/** Scope intro state per account so a new user on a shared device still sees everything. */
export function getOnboardingScope(userId) {
  return userId || GUEST_ONBOARDING_SCOPE;
}

function scopedKey(baseKey, userId) {
  return `${baseKey}_${getOnboardingScope(userId)}`;
}

export async function hasCompletedOnboarding(userId) {
  const value = await getStoredString(scopedKey(ONBOARDING_KEY, userId));
  return value === '1';
}

export async function markOnboardingSeen(userId) {
  await storeString(scopedKey(ONBOARDING_KEY, userId), '1');
}

export async function hasCompletedSwipeTutorial(userId) {
  const value = await getStoredString(scopedKey(SWIPE_TUTORIAL_KEY, userId));
  return value === '1';
}

export async function markSwipeTutorialSeen(userId) {
  await storeString(scopedKey(SWIPE_TUTORIAL_KEY, userId), '1');
}

export async function hasCompletedDetailsTutorial(userId) {
  const value = await getStoredString(scopedKey(DETAILS_TUTORIAL_KEY, userId));
  return value === '1';
}

export async function markDetailsTutorialSeen(userId) {
  await storeString(scopedKey(DETAILS_TUTORIAL_KEY, userId), '1');
}

export async function resetAllIntros(userId) {
  await Promise.all([
    removeStoredData(scopedKey(ONBOARDING_KEY, userId)),
    removeStoredData(scopedKey(SWIPE_TUTORIAL_KEY, userId)),
    removeStoredData(scopedKey(DETAILS_TUTORIAL_KEY, userId)),
  ]);
}
