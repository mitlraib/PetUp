import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TextInput,
  Image,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import axios from 'axios';

import colors from '@/src/utils/colors';
import { getApiBaseUrl } from '@/constants/Network';
import { displayImageUri } from '@/src/utils/uploadServerImage';

const SIZE_OPTIONS = [
  { id: '', label: 'הכל' },
  { id: 'small', label: 'קטן' },
  { id: 'medium', label: 'בינוני' },
  { id: 'large', label: 'גדול' },
];

const TYPE_OPTIONS = [
  { id: '', label: 'הכל' },
  { id: 'lost', label: 'אבוד' },
  { id: 'found', label: 'נמצא' },
];

export default function LostFoundListPage() {
  const router = useRouter();
  const [isNavigate, setIsNavigate] = useState(false);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterType, setFilterType] = useState('');
  const [filterSize, setFilterSize] = useState('');
  const [minAge, setMinAge] = useState('');
  const [maxAge, setMaxAge] = useState('');

  const returnToMainPage = useCallback(() => {
    if (isNavigate) return;
    setIsNavigate(true);
    router.replace('/swipepage/SwipePage');
    setTimeout(() => setIsNavigate(false), 500);
  }, [isNavigate, router]);

  const fetchPosts = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filterType) params.append('type', filterType);
      if (filterSize) params.append('size', filterSize);
      if (minAge) params.append('minAge', minAge);
      if (maxAge) params.append('maxAge', maxAge);
      const qs = params.toString();
      const response = await axios.get(`${getApiBaseUrl()}/api/lost-found${qs ? `?${qs}` : ''}`);
      setPosts(Array.isArray(response.data?.data) ? response.data.data : []);
    } catch (e) {
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }, [filterType, filterSize, minAge, maxAge]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const sizeLabel = (s) => SIZE_OPTIONS.find((o) => o.id === s)?.label || s;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchPosts} />}
    >
      <Pressable onPress={returnToMainPage} disabled={isNavigate}>
        <Text style={styles.back}>X חזור</Text>
      </Pressable>

      <Text style={styles.title}>כלב אבד / נמצא</Text>
      <Text style={styles.subtitle}>פרסום והתאמה לפי גודל וגיל.</Text>

      <View style={styles.row}>
        {TYPE_OPTIONS.map((opt) => (
          <Pressable
            key={opt.id || 'all-type'}
            onPress={() => setFilterType(opt.id)}
            style={[styles.chip, filterType === opt.id && styles.chipActive]}
          >
            <Text>{opt.label}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.row}>
        {SIZE_OPTIONS.map((opt) => (
          <Pressable
            key={opt.id || 'all-size'}
            onPress={() => setFilterSize(opt.id)}
            style={[styles.chip, filterSize === opt.id && styles.chipActive]}
          >
            <Text>{opt.label}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.ageRow}>
        <TextInput style={styles.ageInput} placeholder="גיל מינימום" value={minAge} onChangeText={setMinAge} keyboardType="numeric" textAlign="right" />
        <TextInput style={styles.ageInput} placeholder="גיל מקסימום" value={maxAge} onChangeText={setMaxAge} keyboardType="numeric" textAlign="right" />
      </View>

      <View style={styles.actionRow}>
        <Pressable style={styles.primaryBtn} onPress={() => router.push({ pathname: '/src/menu/LostFoundFormPage', params: { type: 'lost' } })}>
          <Text style={styles.primaryBtnText}>פרסום כלב אבוד</Text>
        </Pressable>
        <Pressable style={styles.secondaryBtn} onPress={() => router.push({ pathname: '/src/menu/LostFoundFormPage', params: { type: 'found' } })}>
          <Text style={styles.secondaryBtnText}>פרסום כלב שנמצא</Text>
        </Pressable>
      </View>

      {posts.length === 0 ? (
        <Text style={styles.empty}>אין מודעות פעילות כרגע.</Text>
      ) : (
        posts.map((post) => (
          <Pressable
            key={post._id}
            style={styles.card}
            onPress={() =>
              router.push({
                pathname: '/src/menu/LostFoundPosterPage',
                params: { postId: String(post._id) },
              })
            }
          >
            <View style={styles.cardHeader}>
              <Text style={[styles.badge, post.type === 'lost' ? styles.badgeLost : styles.badgeFound]}>
                {post.type === 'lost' ? 'אבוד' : 'נמצא'}
              </Text>
              <Text style={styles.cardTitle}>{post.dogName}</Text>
            </View>
            {post.image ? (
              <Image source={{ uri: displayImageUri(post.image) }} style={styles.cardImage} />
            ) : null}
            <Text style={styles.cardText}>גזע: {post.breed || 'לא צוין'}</Text>
            <Text style={styles.cardText}>גודל: {sizeLabel(post.size)}</Text>
            <Text style={styles.cardText}>
              גיל: {post.age != null ? `${post.age} ${post.ageUnit === 'months' ? 'חודשים' : 'שנים'}` : 'לא צוין'}
            </Text>
            <Text style={styles.cardText}>מיקום: {post.location}</Text>
            <Text style={styles.posterLink}>צפייה ויצירת פוסטר לשיתוף ›</Text>
          </Pressable>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.purpleIsh },
  content: { padding: 16, paddingBottom: 40 },
  back: { fontSize: 14, textAlign: 'right', color: colors.darkPurple, paddingTop: 60 },
  title: { fontSize: 22, fontWeight: 'bold', textAlign: 'right', marginTop: 10 },
  subtitle: { fontSize: 14, textAlign: 'right', color: '#333', marginBottom: 12 },
  row: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  chip: { padding: 8, backgroundColor: '#fff', borderRadius: 8, borderWidth: 1, borderColor: '#ccc' },
  chipActive: { backgroundColor: colors.pinkIsh, borderColor: colors.darkPurple },
  ageRow: { flexDirection: 'row-reverse', gap: 8, marginBottom: 12 },
  ageInput: { flex: 1, backgroundColor: '#fff', borderRadius: 8, borderWidth: 1, borderColor: '#ccc', padding: 10 },
  actionRow: { gap: 8, marginBottom: 16 },
  primaryBtn: { backgroundColor: '#ffcdd2', borderRadius: 10, padding: 12, borderWidth: 1, borderColor: '#c62828' },
  primaryBtnText: { textAlign: 'center', fontWeight: '600', color: '#b71c1c' },
  secondaryBtn: { backgroundColor: '#c8e6c9', borderRadius: 10, padding: 12, borderWidth: 1, borderColor: '#2e7d32' },
  secondaryBtnText: { textAlign: 'center', fontWeight: '600', color: '#1b5e20' },
  empty: { textAlign: 'center', marginTop: 24, fontSize: 16 },
  card: { backgroundColor: 'rgba(255,255,255,0.75)', borderRadius: 12, padding: 12, marginBottom: 12 },
  cardHeader: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8, marginBottom: 8 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, overflow: 'hidden', fontWeight: 'bold', fontSize: 12 },
  badgeLost: { backgroundColor: '#ffcdd2', color: '#b71c1c' },
  badgeFound: { backgroundColor: '#c8e6c9', color: '#1b5e20' },
  cardTitle: { fontSize: 18, fontWeight: 'bold', flex: 1, textAlign: 'right' },
  cardImage: { width: '100%', height: 160, borderRadius: 8, marginBottom: 8 },
  cardText: { fontSize: 14, textAlign: 'right', marginBottom: 2 },
  posterLink: { textAlign: 'right', marginTop: 8, color: colors.darkPurple, fontWeight: '600' },
});
