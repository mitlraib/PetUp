import React from 'react';
import { ScrollView, Pressable } from 'react-native';
import { StyleSheet, Text } from '@/src/i18n/ui';
import { useRouter, useLocalSearchParams } from 'expo-router';

import colors from '@/src/utils/colors';
import { radii } from '@/src/utils/sizes';
import { KNOWLEDGE_ARTICLES } from '@/src/content/knowledgeArticles';

export default function KnowledgeArticlePage() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const article = KNOWLEDGE_ARTICLES.find((a) => a.id === id);

  if (!article) {
    return (
      <ScrollView style={styles.container}>
        <Text style={styles.title}>המאמר לא נמצא</Text>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.back}>חזרה</Text>
        </Pressable>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Pressable onPress={() => router.back()}>
        <Text style={styles.back}>X חזור</Text>
      </Pressable>
      <Text style={styles.title}>{article.title}</Text>
      <Text style={styles.body}>{article.body}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.purpleIsh },
  content: { padding: 16, paddingBottom: 40 },
  back: { fontSize: 14, textAlign: 'right', color: colors.darkPurple, paddingTop: 60 },
  title: { fontSize: 22, fontWeight: 'bold', textAlign: 'right', marginTop: 12, marginBottom: 16, color: colors.text },
  body: {
    fontSize: 16,
    textAlign: 'right',
    lineHeight: 26,
    color: colors.text,
    writingDirection: 'rtl',
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    padding: 16,
  },
});
