import React, { useCallback, useState } from 'react';
import { ScrollView, Pressable, View } from 'react-native';
import { StyleSheet, Text } from '@/src/i18n/ui';
import { useRouter } from 'expo-router';

import colors from '@/src/utils/colors';
import { radii } from '@/src/utils/sizes';
import { KNOWLEDGE_ARTICLES } from '@/src/content/knowledgeArticles';

export default function KnowledgeHubPage() {
  const router = useRouter();
  const [isNavigate, setIsNavigate] = useState(false);

  const returnToMainPage = useCallback(() => {
    if (isNavigate) return;
    setIsNavigate(true);
    router.replace('/swipepage/SwipePage');
    setTimeout(() => setIsNavigate(false), 500);
  }, [isNavigate, router]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Pressable onPress={returnToMainPage} disabled={isNavigate}>
        <Text style={styles.back}>X חזור</Text>
      </Pressable>

      <Text style={styles.title}>פינת טיפים</Text>
      <Text style={styles.subtitle}>מאמרים קצרים לטיפול נכון בכלב.</Text>

      {KNOWLEDGE_ARTICLES.map((article) => (
        <Pressable
          key={article.id}
          style={styles.card}
          onPress={() =>
            router.push({
              pathname: '/src/menu/KnowledgeArticlePage',
              params: { id: article.id },
            })
          }
        >
          <Text style={styles.cardTitle}>{article.title}</Text>
          <Text style={styles.cardSummary}>{article.summary}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.purpleIsh },
  content: { padding: 16, paddingBottom: 40 },
  back: { fontSize: 14, textAlign: 'right', color: colors.darkPurple, paddingTop: 60 },
  title: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginTop: 10, writingDirection: 'rtl', color: colors.text },
  subtitle: { fontSize: 15, textAlign: 'center', color: colors.textMuted, marginBottom: 16, writingDirection: 'rtl' },
  card: { backgroundColor: colors.surface, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.cardBorder, padding: 14, marginBottom: 10, alignItems: 'center' },
  cardTitle: { fontSize: 17, fontWeight: 'bold', textAlign: 'center', width: '100%', writingDirection: 'rtl', color: colors.text },
  cardSummary: { fontSize: 14, textAlign: 'center', marginTop: 6, color: colors.textMuted, lineHeight: 20, width: '100%', writingDirection: 'rtl' },
});
