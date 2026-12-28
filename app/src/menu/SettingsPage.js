import React, { useCallback, useState } from 'react';
import { View, ScrollView, Pressable, Switch, Platform, Linking } from 'react-native';
import { StyleSheet, Text } from '@/src/i18n/ui';
import { Alert } from '@/src/utils/crossPlatformAlert';
import { useRouter } from 'expo-router';
import axios from 'axios';

import colors from '@/src/utils/colors';
import { radii } from '@/src/utils/sizes';
import { useBackgroundMusic } from '@/src/context/BackgroundMusicContext';
import { useOnboardingGate } from '@/src/context/OnboardingGateContext';
import { useTypography } from '@/src/context/TypographyContext';
import { useAuth } from '@/src/context/AuthContext';
import { getApiBaseUrl } from '@/constants/Network';
import { PRIVACY_POLICY_URL } from '@/constants/Legal';
import LanguageToggle from '@/src/components/LanguageToggle';

const ACCOUNT_DELETION_URL = 'https://petup-3457.onrender.com/delete-account';

const MIN_PCT = 85;
const MAX_PCT = 135;

export default function SettingsPage() {
  const router = useRouter();
  const { token, logout, user } = useAuth();
  const [isNavigate, setIsNavigate] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const { muted, toggleMute } = useBackgroundMusic();
  const { replayOnboarding } = useOnboardingGate();
  const {
    textScale,
    increaseTextScale,
    decreaseTextScale,
    resetTextScale,
  } = useTypography();

  const pct = Math.round(textScale * 100);
  const atMin = pct <= MIN_PCT;
  const atMax = pct >= MAX_PCT;

  const returnToMainPage = useCallback(() => {
    if (isNavigate) return;
    try {
      setIsNavigate(true);
      router.replace('/swipepage/SwipePage');
      router.push({
        pathname: '/swipepage/SwipePage',
        params: { reset: true },
      });
    } catch (error) {
      console.log(error);
    } finally {
      setTimeout(() => setIsNavigate(false), 500);
    }
  }, [isNavigate, router]);

  const onMusicSwitch = useCallback(
    (wantSound) => {
      if (wantSound === !muted) return;
      void toggleMute();
    },
    [muted, toggleMute],
  );

  const openDeletionInfo = useCallback(() => {
    Linking.openURL(ACCOUNT_DELETION_URL).catch(() => {
      Alert.alert('לא הצלחנו לפתוח את הקישור');
    });
  }, []);

  const openPrivacyPolicy = useCallback(() => {
    Linking.openURL(PRIVACY_POLICY_URL).catch(() => {
      Alert.alert('לא הצלחנו לפתוח את הקישור');
    });
  }, []);

  const confirmReplayOnboarding = useCallback(() => {
    Alert.alert(
      'מסכי פתיחה והסברים',
      'להציג שוב את מסכי ההיכרות, ההסברים בעמוד הסווייפ וההסברים בדף פרטי הכלב?',
      [
        { text: 'ביטול', style: 'cancel' },
        { text: 'הצג', onPress: replayOnboarding },
      ],
    );
  }, [replayOnboarding]);

  const confirmLogout = useCallback(() => {
    Alert.alert(
      'התנתקות',
      'בטוח שברצונך להתנתק מהחשבון?',
      [
        { text: 'ביטול', style: 'cancel' },
        {
          text: 'התנתק',
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/authentication/Login');
          },
        },
      ]
    );
  }, [logout, router]);

  const confirmDeleteAccount = useCallback(() => {
    Alert.alert(
      'מחיקת חשבון',
      'בטוח? פעולה זו תמחק את הפרופיל, ההודעות והמודעות שפורסמו ולא ניתן לשחזר אותן.',
      [
        { text: 'ביטול', style: 'cancel' },
        {
          text: 'מחק חשבון',
          style: 'destructive',
          onPress: async () => {
            if (!token || isDeleting) return;
            try {
              setIsDeleting(true);
              await axios.delete(`${getApiBaseUrl()}/api/users/me`, {
                headers: { Authorization: `Bearer ${token}` },
              });
              await logout();
              Alert.alert('החשבון נמחק', 'החשבון הוסר בהצלחה.');
              router.replace('/authentication/Login');
            } catch (error) {
              console.error(error);
              Alert.alert(
                'מחיקה נכשלה',
                error?.response?.data?.error || 'נסו שוב מאוחר יותר'
              );
            } finally {
              setIsDeleting(false);
            }
          },
        },
      ]
    );
  }, [token, isDeleting, logout, router]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Pressable onPress={returnToMainPage} disabled={isNavigate}>
        <Text style={styles.X}> X חזור </Text>
      </Pressable>

      <Text style={styles.title}>הגדרות</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>שפה / Language</Text>
        <LanguageToggle />
      </View>

      {Platform.OS !== 'web' ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>מוזיקת רקע</Text>
          <View style={styles.row}>
            <Text style={styles.label}>השמעת מוזיקה באפליקציה</Text>
            <Switch
              value={!muted}
              onValueChange={onMusicSwitch}
              trackColor={{ false: '#ccc', true: colors.purpleIsh }}
              thumbColor={!muted ? colors.darkPurple : '#f4f4f4'}
            />
          </View>
          <Text style={styles.hint}>
            כשהמוזיקה כבויה, אפשר להפעיל שוב גם מעמוד &quot;אודות&quot;.
          </Text>
        </View>
      ) : null}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>גודל גופן</Text>
        <Text style={styles.label}>הגדלה או הקטנה של הטקסט במסכים העיקריים (סוויפּ, התחברות והרשמה)</Text>

        <View style={styles.fontRow}>
          <Pressable
            onPress={decreaseTextScale}
            disabled={atMin}
            style={[styles.fontBtn, atMin && styles.fontBtnDisabled]}
          >
            <Text style={styles.fontBtnText}>א −</Text>
          </Pressable>

          <Text style={[styles.pctText, { marginHorizontal: 14 }]}>{pct}%</Text>

          <Pressable
            onPress={increaseTextScale}
            disabled={atMax}
            style={[styles.fontBtn, atMax && styles.fontBtnDisabled]}
          >
            <Text style={styles.fontBtnText}>א +</Text>
          </Pressable>
        </View>

        <Pressable onPress={resetTextScale} style={styles.resetBtn}>
          <Text style={styles.resetBtnText}>ברירת מחדל (100%)</Text>
        </Pressable>

        <Text style={styles.previewLabel}>תצוגה מקדימה:</Text>
        <Text style={[styles.preview, { fontSize: Math.round(17 * textScale * 10) / 10 }]}>
          כך ייראה טקסט רגיל באפליקציה — נעים לקרוא ולמצוא את החבר על ארבע 🐕
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>אפליקציה</Text>
        <Pressable onPress={confirmReplayOnboarding} style={styles.linkButton}>
          <Text style={styles.linkButtonText}>צפייה שוב במסכי הפתיחה וההסברים</Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>בטיחות וקהילה</Text>
        <Pressable
          onPress={() => router.push('/src/menu/CommunityGuidelinesPage')}
          style={styles.linkButton}
        >
          <Text style={styles.linkButtonText}>כללי קהילה</Text>
        </Pressable>
        <Pressable onPress={openPrivacyPolicy} style={styles.linkButton}>
          <Text style={styles.linkButtonText}>מדיניות פרטיות (Privacy Policy)</Text>
        </Pressable>
        <Pressable
          onPress={() => router.push('/src/menu/BlockedUsersPage')}
          style={styles.linkButton}
        >
          <Text style={styles.linkButtonText}>משתמשים חסומים</Text>
        </Pressable>
        {user?.isAdmin ? (
          <>
            <Pressable
              onPress={() => router.push('/src/menu/ModerationReportsPage')}
              style={styles.linkButton}
            >
              <Text style={styles.linkButtonText}>מרכז דיווחים למנהלים</Text>
            </Pressable>
            <Text style={styles.hint}>
              הרשאת מנהל למסך הדיווחים נקבעת בשרת דרך המשתנה `ADMIN_EMAILS`.
            </Text>
          </>
        ) : null}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>חשבון</Text>
        <Pressable onPress={confirmLogout} style={styles.linkButton}>
          <Text style={styles.linkButtonText}>התנתק מהחשבון</Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>מחיקת חשבון</Text>
        <Text style={styles.label}>
          ניתן למחוק את החשבון ואת הנתונים הקשורים אליו. פעולה זו אינה ניתנת לביטול.
        </Text>
        <Pressable
          onPress={confirmDeleteAccount}
          disabled={isDeleting}
          style={[styles.dangerButton, isDeleting && styles.dangerButtonDisabled]}
        >
          <Text style={styles.dangerButtonText}>
            {isDeleting ? 'מוחק...' : 'מחיקת חשבון'}
          </Text>
        </Pressable>
        <Pressable onPress={openDeletionInfo} style={styles.linkButton}>
          <Text style={styles.linkButtonText}>מידע נוסף על מחיקת חשבון</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.purpleIsh,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  X: {
    fontSize: 14,
    textAlign: 'right',
    color: colors.darkPurple,
    paddingTop: 70,
    paddingRight: 8,
    width: '100%',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    writingDirection: 'rtl',
    marginBottom: 20,
    color: colors.text,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    padding: 16,
    marginBottom: 18,
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    writingDirection: 'rtl',
    marginBottom: 12,
    color: colors.text,
    width: '100%',
  },
  row: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    fontSize: 15,
    textAlign: 'right',
    writingDirection: 'rtl',
    color: colors.text,
    flex: 1,
    marginLeft: 12,
  },
  hint: {
    fontSize: 12,
    textAlign: 'center',
    writingDirection: 'rtl',
    color: colors.textMuted,
    marginTop: 10,
    width: '100%',
  },
  fontRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
  },
  fontBtn: {
    minWidth: 52,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.darkPurple,
  },
  fontBtnDisabled: {
    opacity: 0.35,
  },
  fontBtnText: {
    fontSize: 18,
    color: colors.darkPurple,
    textAlign: 'center',
    fontWeight: '600',
  },
  pctText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.darkPurple,
    minWidth: 56,
    textAlign: 'center',
  },
  resetBtn: {
    alignSelf: 'flex-end',
    marginTop: 14,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  resetBtnText: {
    fontSize: 14,
    color: colors.darkPurple,
    textDecorationLine: 'underline',
    textAlign: 'right',
  },
  previewLabel: {
    marginTop: 18,
    fontSize: 14,
    textAlign: 'right',
    writingDirection: 'rtl',
    color: colors.textMuted,
  },
  preview: {
    marginTop: 8,
    textAlign: 'right',
    writingDirection: 'rtl',
    color: colors.text,
    lineHeight: 24,
  },
  linkButton: {
    backgroundColor: colors.darkPurple,
    borderRadius: radii.pill,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginTop: 10,
  },
  linkButtonText: {
    fontSize: 15,
    color: colors.white,
    textAlign: 'center',
    writingDirection: 'rtl',
    fontWeight: '600',
  },
  dangerButton: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#b00020',
    borderRadius: radii.pill,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginTop: 12,
  },
  dangerButtonDisabled: {
    opacity: 0.6,
  },
  dangerButtonText: {
    fontSize: 15,
    color: '#b00020',
    textAlign: 'center',
    fontWeight: '700',
  },
});
