import React, { useCallback, useState } from 'react';
import { ScrollView, Pressable, View } from 'react-native';
import { StyleSheet, Text } from '@/src/i18n/ui';
import { useRouter } from 'expo-router';

import colors from '@/src/utils/colors';
import { radii } from '@/src/utils/sizes';

const SECTIONS = [
  {
    title: 'מחויבות לטווח ארוך',
    body:
      'אימוץ כלב הוא התחייבות לשנים רבות (לעיתים 10–15 שנה ויותר). כלב זקוק לטיפול יומיומי: הליכות, האכלה, משחק, ניקיון ותשומת לב — גם בימים עמוסים ובחופשות.',
  },
  {
    title: 'סוג המגורים',
    body:
      'חשוב לבדוק אם הדירה או הבית מתאימים לכלב — גודל, רעש, מרחב וגישה לגינה. בדירה יש לוודא מראש עם בעל הדירה/ועד הבית שהחזקת כלב מותרת.',
  },
  {
    title: 'משפחה, ילדים וחיות נוספות',
    body:
      'לפני אימוץ כדאי לשוחח עם כל בני הבית. יש לבדוק אלרגיות, התאמה לילדים קטנים, ואיך הכלב עלול להתמודד עם חתולים או כלבים אחרים בבית.',
  },
  {
    title: 'זמן, שגרה ואילוף',
    body:
      'לכלבים צריכה שגרה יציבה: שעות הליכה קבועות, זמן בבית וגבולות ברורים. רוב הכלבים זקוקים לאילוף בסיסי. בימים הראשונים אחרי האימוץ נדרשת סבלנות — הסתגלות לבית חדש לוקחת זמן.',
  },
  {
    title: 'עלויות כלכליות',
    body:
      'מעבר לעלות האימוץ עצמו, יש הוצאות שוטפות: מזון, וטרינר, חיסונים, תולעים, טיפולים, ציוד (רצועה, מיטה, צעצועים), ולעיתים מספרה או ביטוח. מומלץ לבנות תקציב חודשי לפני שמחליטים.',
  },
  {
    title: 'בריאות וטיפול רפואי',
    body:
      'יש לוודא גישה לוטרינר אמין, לשמור על חיסונים ותילוע, ולטפל בבעיות בריאות בזמן. כלבים מבוגרים או עם צרכים מיוחדים עשויים לדרוש טיפול תכוף ועלויות גבוהות יותר.',
  },
  {
    title: 'חוק ואחריות',
    body:
      'בעלים אחראים על בטיחות הכלב ושל הסביבה: רישום, שבב, רצועה במקומות הציבוריים, ואיסוף צרכים. אימוץ אינו החלטה רגעית — כדאי לחשוב היטב לפני שמביאים כלב הביתה.',
  },
  {
    title: 'מה לשאול לפני אימוץ',
    body:
      'מומלץ לשאול על היסטוריה רפואית, התנהגות, חשיפה לילדים ולחיות, רמת אילוף, ומה הכלב אוהב או מפחד ממנו. ככל שיודעים יותר מראש — כך קל יותר לבנות בית מתאים.',
  },
];

export default function BeforeAdoptionPage() {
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

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Pressable onPress={returnToMainPage} disabled={isNavigate}>
        <Text style={styles.back}>X חזור</Text>
      </Pressable>

      <Text style={styles.title}>חשוב לדעת לפני אימוץ</Text>
      <Text style={styles.subtitle}>
        אימוץ כלב הוא החלטה משמחת — וגם אחריות גדולה. הנה נקודות מרכזיות שכדאי לקרוא לפני שמחליטים:
      </Text>

      {SECTIONS.map((section, index) => (
        <View key={section.title} style={styles.card}>
          <Text style={styles.cardTitle}>
            {index + 1}. {section.title}
          </Text>
          <Text style={styles.cardText}>{section.body}</Text>
        </View>
      ))}

      <View style={styles.noteBox}>
        <Text style={styles.noteTitle}>רוצים עוד מידע?</Text>
        <Text style={styles.noteText}>
          בתפריט הראשי יש גם לשונית &quot;טיפים לאימוץ כלבים&quot; עם עצות מעשיות נוספות לתהליך האימוץ.
        </Text>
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
  back: {
    fontSize: 14,
    textAlign: 'right',
    color: colors.darkPurple,
    paddingTop: 70,
    width: '100%',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    writingDirection: 'rtl',
    color: colors.text,
    marginTop: 10,
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
    writingDirection: 'rtl',
    color: colors.textMuted,
    marginTop: 10,
    marginBottom: 18,
    lineHeight: 22,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    padding: 14,
    marginBottom: 12,
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    textAlign: 'center',
    writingDirection: 'rtl',
    color: colors.text,
    marginBottom: 8,
    width: '100%',
  },
  cardText: {
    fontSize: 15,
    textAlign: 'center',
    writingDirection: 'rtl',
    color: colors.text,
    lineHeight: 22,
    width: '100%',
  },
  noteBox: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    padding: 14,
    marginTop: 8,
    alignItems: 'center',
  },
  noteTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    writingDirection: 'rtl',
    color: colors.darkPurple,
    marginBottom: 6,
    width: '100%',
  },
  noteText: {
    fontSize: 14,
    textAlign: 'center',
    writingDirection: 'rtl',
    color: colors.textMuted,
    lineHeight: 21,
    width: '100%',
  },
});
