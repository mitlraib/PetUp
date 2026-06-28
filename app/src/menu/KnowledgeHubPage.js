import React, { useCallback, useState } from 'react';
import { ScrollView, Text, StyleSheet, Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';

import colors from '@/src/utils/colors';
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

      <Text style={styles.title}>אזור ידע</Text>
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
  title: { fontSize: 24, fontWeight: 'bold', textAlign: 'right', marginTop: 10 },
  subtitle: { fontSize: 15, textAlign: 'right', color: '#333', marginBottom: 16 },
  card: { backgroundColor: 'rgba(255,255,255,0.65)', borderRadius: 12, padding: 14, marginBottom: 10 },
  cardTitle: { fontSize: 17, fontWeight: 'bold', textAlign: 'right' },
  cardSummary: { fontSize: 14, textAlign: 'right', marginTop: 6, color: '#333', lineHeight: 20 },
});
