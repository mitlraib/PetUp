import React, { useMemo, useRef, useState } from 'react';
import { View, Image, Dimensions, Pressable, FlatList, Platform, StatusBar } from 'react-native';
import { StyleSheet, Text } from '@/src/i18n/ui';

import colors from '@/src/utils/colors';
import { spacing, radii } from '@/src/utils/sizes';
import { markOnboardingSeen } from '@/src/utils/onboarding';
import SoundToggleButton from '@/src/components/SoundToggleButton';
import LanguageToggle from '@/src/components/LanguageToggle';
import { isHebrew } from '@/src/i18n';

const { width } = Dimensions.get('window');

const SLIDES = [
  {
    key: 'welcome',
    emoji: '🐾',
    title: 'ברוכים הבאים ל-PetUp',
    body: 'המקום הנוח ביותר למצוא את החבר הכי טוב שלכם — כלב לאימוץ שמתאים בדיוק לכם.',
  },
  {
    key: 'swipe',
    emoji: '💜',
    title: 'דפדפו בקלות',
    body: 'החליקו בין כלבים, סננו לפי מה שחשוב לכם, ולחצו על כרטיס כדי לראות את כל הפרטים.',
  },
  {
    key: 'adopt',
    emoji: '🏠',
    title: 'התחברו ואמצו באהבה',
    body: 'שמרו לייקים, שלחו הודעה לבעלי הכלב, וקבלו טיפים שיעזרו לכם בדרך לאימוץ מוצלח.',
  },
];

export default function OnboardingScreen({ userId, onComplete }) {
  const listRef = useRef(null);
  const [index, setIndex] = useState(0);

  const finish = async () => {
    await markOnboardingSeen(userId);
    onComplete?.();
  };

  const goNext = () => {
    if (index >= SLIDES.length - 1) {
      void finish();
      return;
    }
    const next = index + 1;
    listRef.current?.scrollToIndex({ index: next, animated: true });
    setIndex(next);
  };

  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems[0]?.index != null) {
      setIndex(viewableItems[0].index);
    }
  }).current;

  const viewabilityConfig = useMemo(
    () => ({ viewAreaCoveragePercentThreshold: 60 }),
    [],
  );

  const renderSlide = ({ item }) => (
    <View style={[styles.slide, isHebrew() && styles.slideContent]}>
      <View style={styles.logoWrap}>
        <Image source={require('../../assets/images/logo.png')} style={styles.logo} resizeMode="contain" />
      </View>
      <Text style={styles.emoji}>{item.emoji}</Text>
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.body}>{item.body}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Pressable onPress={finish} hitSlop={12}>
          <Text style={styles.skipText}>דלג</Text>
        </Pressable>
        <LanguageToggle />
        <SoundToggleButton />
      </View>

      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(item) => item.key}
        renderItem={renderSlide}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        style={isHebrew() && styles.rtlPager}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
      />

      <View style={styles.footer}>
        <View style={styles.dots}>
          {SLIDES.map((slide, i) => (
            <View
              key={slide.key}
              style={[styles.dot, i === index && styles.dotActive]}
            />
          ))}
        </View>

        <Pressable onPress={goNext} style={styles.cta}>
          <Text style={styles.ctaText}>
            {index === SLIDES.length - 1 ? 'בואו נתחיל!' : 'הבא'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.purpleIsh,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  topBar: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  skipText: {
    fontSize: 16,
    color: colors.darkPurple,
    fontWeight: '600',
    writingDirection: 'rtl',
  },
  rtlPager: {
    transform: [{ scaleX: -1 }],
  },
  slide: {
    width,
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
  },
  slideContent: {
    transform: [{ scaleX: -1 }],
  },
  logoWrap: {
    width: 140,
    height: 140,
    marginBottom: spacing.lg,
    alignSelf: 'center',
  },
  logo: {
    width: 140,
    height: 140,
  },
  emoji: {
    fontSize: 56,
    marginBottom: spacing.md,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.darkPurple,
    textAlign: 'center',
    marginBottom: spacing.md,
    writingDirection: 'rtl',
  },
  body: {
    fontSize: 18,
    lineHeight: 28,
    color: colors.textMuted,
    textAlign: 'center',
    writingDirection: 'rtl',
    maxWidth: 320,
  },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
    gap: spacing.lg,
  },
  dots: {
    flexDirection: 'row-reverse',
    justifyContent: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(74, 44, 110, 0.25)',
  },
  dotActive: {
    width: 24,
    backgroundColor: colors.darkPurple,
  },
  cta: {
    backgroundColor: colors.darkPurple,
    borderRadius: radii.pill,
    paddingVertical: 14,
    alignItems: 'center',
  },
  ctaText: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.white,
    writingDirection: 'rtl',
  },
});
