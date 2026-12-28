import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Pressable, ScrollView, Image, ActivityIndicator, Share } from 'react-native';
import { StyleSheet, Text } from '@/src/i18n/ui';
import { Alert } from '@/src/utils/crossPlatformAlert';
import { useRouter, useLocalSearchParams } from 'expo-router';
import axios from 'axios';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';

import colors from '@/src/utils/colors';
import { radii } from '@/src/utils/sizes';
import { getApiBaseUrl } from '@/constants/Network';
import { displayImageUri } from '@/src/utils/uploadServerImage';
import { t } from '@/src/i18n';

export default function LostFoundPosterPage() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const postId = Array.isArray(params.postId) ? params.postId[0] : params.postId;
  const posterRef = useRef(null);

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sharing, setSharing] = useState(false);

  const loadPost = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${getApiBaseUrl()}/api/lost-found/${postId}`);
      setPost(response.data?.data || null);
    } catch (e) {
      setPost(null);
    } finally {
      setLoading(false);
    }
  }, [postId]);

  useEffect(() => {
    loadPost();
  }, [loadPost]);

  const buildShareText = () => {
    if (!post) return '';
    const headline = post.type === 'lost' ? '🆘 כלב אבוד — PetUp' : '✅ כלב נמצא — PetUp';
    const ageText = post.age != null ? `${post.age} ${post.ageUnit === 'months' ? 'חודשים' : 'שנים'}` : 'לא צוין';
    return [
      t(headline),
      `${t('שם:')} ${t(post.dogName)}`,
      `${t('גזע:')} ${t(post.breed || 'לא צוין')}`,
      `${t('גודל:')} ${t(post.size)}`,
      `${t('גיל:')} ${t(ageText)}`,
      `${t('מיקום:')} ${t(post.location)}`,
      post.description ? `${t('פרטים:')} ${t(post.description)}` : '',
      `${t('יצירת קשר:')} ${post.contactName} — ${post.contactTel}`,
      '',
      t('שתפו כדי לעזור למצוא את הכלב! 🐕'),
    ]
      .filter(Boolean)
      .join('\n');
  };

  const sharePoster = async () => {
    if (!post || !posterRef.current) return;
    try {
      setSharing(true);
      const uri = await captureRef(posterRef, { format: 'png', quality: 1 });
      const message = buildShareText();

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: t('שיתוף פוסטר') });
      } else {
        await Share.share({ message, title: t('PetUp — כלב אבוד/נמצא') });
      }
    } catch (e) {
      await Share.share({ message: buildShareText() });
    } finally {
      setSharing(false);
    }
  };

  const markResolved = async () => {
    try {
      await axios.patch(`${getApiBaseUrl()}/api/lost-found/${postId}/resolve`);
      Alert.alert('עודכן', 'המודעה סומנה כטופלה.');
      router.back();
    } catch (e) {
      Alert.alert('שגיאה', 'לא הצלחנו לעדכן את המודעה');
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.darkPurple} />
      </View>
    );
  }

  if (!post) {
    return (
      <View style={styles.center}>
        <Text>המודעה לא נמצאה.</Text>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.link}>חזרה</Text>
        </Pressable>
      </View>
    );
  }

  const isLost = post.type === 'lost';
  const ageText = post.age != null ? `${post.age} ${post.ageUnit === 'months' ? 'חודשים' : 'שנים'}` : 'לא צוין';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Pressable onPress={() => router.back()}>
        <Text style={styles.back}>X חזור</Text>
      </Pressable>

      <Text style={styles.title}>פוסטר לשיתוף</Text>
      <Text style={styles.subtitle}>תבנית אוטומטית עם פרטי הכלב — ניתן לשתף בוואטסאפ, פייסבוק ועוד.</Text>

      <View ref={posterRef} collapsable={false} style={[styles.poster, isLost ? styles.posterLost : styles.posterFound]}>
        <Text style={styles.posterBanner}>{isLost ? 'כלב אבוד' : 'כלב נמצא'}</Text>
        <Text style={styles.posterBrand}>PetUp</Text>
        {post.image ? (
          <Image source={{ uri: displayImageUri(post.image) }} style={styles.posterImage} />
        ) : (
          <View style={styles.posterImagePlaceholder}>
            <Text style={styles.posterPlaceholderText}>🐕</Text>
          </View>
        )}
        <Text style={styles.posterName}>{post.dogName}</Text>
        <Text style={styles.posterLine}>גזע: {post.breed || 'לא צוין'}</Text>
        <Text style={styles.posterLine}>גודל: {post.size} | גיל: {ageText}</Text>
        <Text style={styles.posterLine}>מיקום: {post.location}</Text>
        {post.description ? <Text style={styles.posterDesc}>{post.description}</Text> : null}
        <View style={styles.posterContactBox}>
          <Text style={styles.posterContactTitle}>יצירת קשר</Text>
          <Text style={styles.posterContact}>{post.contactName}</Text>
          <Text style={styles.posterContact}>{post.contactTel}</Text>
        </View>
        <Text style={styles.posterFooter}>אנא שתפו — כל שיתוף עוזר! 🙏</Text>
      </View>

      <Pressable onPress={sharePoster} style={styles.shareBtn} disabled={sharing}>
        <Text style={styles.shareBtnText}>{sharing ? 'מכין לשיתוף...' : 'שיתוף הפוסטר'}</Text>
      </Pressable>

      <Pressable onPress={markResolved} style={styles.resolveBtn}>
        <Text style={styles.resolveBtnText}>סימון כטופל (נמצא / הוחזר)</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.purpleIsh },
  content: { padding: 16, paddingBottom: 40 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.purpleIsh },
  back: { fontSize: 14, textAlign: 'right', color: colors.darkPurple, paddingTop: 60 },
  title: { fontSize: 22, fontWeight: 'bold', textAlign: 'right', marginTop: 8, color: colors.text },
  subtitle: { fontSize: 14, textAlign: 'right', color: colors.textMuted, marginBottom: 16, lineHeight: 20 },
  poster: { borderRadius: radii.xl, padding: 20, marginBottom: 16, borderWidth: 3, backgroundColor: colors.surface },
  posterLost: { backgroundColor: '#fff5f5', borderColor: '#c62828' },
  posterFound: { backgroundColor: '#f1f8f4', borderColor: '#2e7d32' },
  posterBanner: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginBottom: 4, color: colors.text },
  posterBrand: { fontSize: 14, textAlign: 'center', color: colors.darkPurple, marginBottom: 12, fontWeight: '600' },
  posterImage: { width: '100%', height: 220, borderRadius: radii.lg, marginBottom: 12 },
  posterImagePlaceholder: { width: '100%', height: 220, borderRadius: radii.lg, backgroundColor: colors.surfaceMuted, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  posterPlaceholderText: { fontSize: 64 },
  posterName: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 8, color: colors.text },
  posterLine: { fontSize: 16, textAlign: 'center', marginBottom: 4, color: colors.text },
  posterDesc: { fontSize: 15, textAlign: 'center', marginTop: 8, marginBottom: 8, lineHeight: 22, paddingHorizontal: 8, color: colors.textMuted },
  posterContactBox: { backgroundColor: colors.surface, borderRadius: radii.md, padding: 12, marginTop: 12, borderWidth: 1, borderColor: colors.cardBorder },
  posterContactTitle: { fontSize: 14, fontWeight: 'bold', textAlign: 'center', marginBottom: 4, color: colors.text },
  posterContact: { fontSize: 16, textAlign: 'center', color: colors.text },
  posterFooter: { fontSize: 13, textAlign: 'center', marginTop: 12, color: colors.textMuted },
  shareBtn: { backgroundColor: colors.darkPurple, borderRadius: radii.pill, padding: 14 },
  shareBtnText: { textAlign: 'center', fontSize: 16, fontWeight: '600', color: colors.white },
  resolveBtn: { marginTop: 10, padding: 12 },
  resolveBtnText: { textAlign: 'center', color: colors.darkPurple, textDecorationLine: 'underline' },
  link: { color: colors.darkPurple, marginTop: 12 },
});
