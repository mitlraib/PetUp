import React, { useCallback, useState } from 'react';
import { ScrollView, Pressable, View, Linking, Platform, StatusBar, Image } from 'react-native';
import { StyleSheet, Text } from '@/src/i18n/ui';
import { Alert } from '@/src/utils/crossPlatformAlert';
import { useRouter } from 'expo-router';

import colors from '@/src/utils/colors';
import { radii } from '@/src/utils/sizes';
import { AFFILIATED_ORGANIZATIONS } from '@/src/content/affiliatedOrganizations';

export default function AffiliatedOrganizations() {
  const router = useRouter();
  const [isNavigate, setIsNavigate] = useState(false);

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

  const openLink = (url) => {
    Linking.openURL(url).catch(() => {
      Alert.alert('לא הצלחנו לפתוח את הקישור', 'נסו שוב מאוחר יותר.');
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Pressable onPress={returnToMainPage} disabled={isNavigate}>
        <Text style={styles.back}>X חזור</Text>
      </Pressable>

      <Text style={styles.title}>עמותות בשיתוף פעולה</Text>
      <Text style={styles.subtitle}>
        חלק מהכלבים שתפגשו כאן שייכים לעמותות האלה — שמחים להכיר לכם את מי שדואג להם 🐾
      </Text>

      {AFFILIATED_ORGANIZATIONS.map((org) => (
        <View key={org.id} style={styles.card}>
          {org.logo ? (
            <View style={styles.logoWrap}>
              <Image source={org.logo} style={styles.logo} resizeMode="contain" />
            </View>
          ) : null}

          <Text style={styles.cardTitle}>{org.name}</Text>
          <Text style={styles.cardDesc}>{org.description}</Text>

          {org.location ? (
            <Text style={styles.cardMeta}>📍 {org.location}</Text>
          ) : null}
          {org.phone ? (
            <Text style={styles.cardMeta}>📞 {org.phone}</Text>
          ) : null}

          <View style={styles.linksRow}>
            {org.website ? (
              <Pressable style={styles.linkBtn} onPress={() => openLink(org.website)}>
                <Text style={styles.linkBtnText}>אתר ›</Text>
              </Pressable>
            ) : null}
            {org.facebook ? (
              <Pressable style={styles.linkBtn} onPress={() => openLink(org.facebook)}>
                <Text style={styles.linkBtnText}>פייסבוק ›</Text>
              </Pressable>
            ) : null}
            {org.instagram ? (
              <Pressable style={styles.linkBtn} onPress={() => openLink(org.instagram)}>
                <Text style={styles.linkBtnText}>אינסטגרם ›</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.purpleIsh,
    marginTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  back: {
    fontSize: 14,
    textAlign: 'right',
    color: colors.darkPurple,
    paddingTop: 60,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    writingDirection: 'rtl',
    color: colors.darkPurple,
    marginTop: 10,
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
    writingDirection: 'rtl',
    color: colors.textMuted,
    marginBottom: 16,
    lineHeight: 22,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
  },
  logoWrap: {
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.md,
    padding: 16,
    marginBottom: 12,
  },
  logo: {
    width: 220,
    height: 120,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    color: colors.darkPurple,
    width: '100%',
    writingDirection: 'rtl',
  },
  cardDesc: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
    color: colors.text,
    lineHeight: 21,
    width: '100%',
    writingDirection: 'rtl',
  },
  cardMeta: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 6,
    color: colors.textMuted,
    width: '100%',
    writingDirection: 'rtl',
  },
  linksRow: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
    justifyContent: 'center',
    width: '100%',
  },
  linkBtn: {
    backgroundColor: colors.darkPurple,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: radii.pill,
  },
  linkBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.white,
  },
});
