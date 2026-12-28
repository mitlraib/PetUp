import React, { useCallback, useState } from 'react';
import { ScrollView, Pressable, View } from 'react-native';
import { StyleSheet, Text } from '@/src/i18n/ui';
import { useRouter } from 'expo-router';

import colors from '@/src/utils/colors';
import { radii } from '@/src/utils/sizes';

const GUIDELINES = [
  'כבדו משתמשים אחרים. אין להטריד, לאיים, להשפיל או לפרסם תוכן פוגעני.',
  'יש לפרסם רק כלבים ותוכן אמיתי ורלוונטי לאימוץ או מסירה.',
  'אין לשתף ספאם, פרסומות, הונאות, או מידע מטעה.',
  'אין לפרסם פרטים אישיים של אדם אחר ללא רשותו.',
  'בתוך הצ׳אט אין לשלוח תוכן מיני, אלים, גזעני או מסית.',
  'ניתן לדווח על משתמש או הודעה, ולחסום משתמשים בעייתיים מתוך האפליקציה.',
  'דיווחים נבדקים, ובמקרה הצורך ניתן להסיר תוכן או להגביל משתמשים.'
];

export default function CommunityGuidelinesPage() {
  const router = useRouter();
  const [isNavigate, setIsNavigate] = useState(false);

  const returnToSettings = useCallback(() => {
    if (isNavigate) return;
    try {
      setIsNavigate(true);
      router.replace('/src/menu/SettingsPage');
    } catch (error) {
      console.log(error);
    } finally {
      setTimeout(() => setIsNavigate(false), 500);
    }
  }, [isNavigate, router]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Pressable onPress={returnToSettings} disabled={isNavigate}>
        <Text style={styles.back}>X חזור</Text>
      </Pressable>

      <Text style={styles.title}>כללי קהילה ובטיחות</Text>
      <Text style={styles.subtitle}>
        PetUp היא קהילה לאימוץ ומסירת כלבים. כדי לשמור על סביבה בטוחה, כל המשתמשים מתבקשים לפעול לפי הכללים הבאים:
      </Text>

      {GUIDELINES.map((item, index) => (
        <View key={index} style={styles.card}>
          <Text style={styles.ruleNumber}>{index + 1}.</Text>
          <Text style={styles.ruleText}>{item}</Text>
        </View>
      ))}

      <View style={styles.noteBox}>
        <Text style={styles.noteTitle}>מה קורה אחרי דיווח?</Text>
        <Text style={styles.noteText}>
          דיווחים נשמרים במערכת ויכולים להיבדק על ידי מנהל. בעת הצורך ניתן לסמן דיווח כבטיפול או כטופל, וכן להוסיף הערות פנימיות.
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
    textAlign: 'right',
    writingDirection: 'rtl',
    color: colors.text,
    marginTop: 10,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'right',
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
    padding: 14,
    marginBottom: 12,
    flexDirection: 'row-reverse',
  },
  ruleNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.darkPurple,
    marginLeft: 8,
  },
  ruleText: {
    flex: 1,
    fontSize: 15,
    textAlign: 'right',
    writingDirection: 'rtl',
    color: colors.text,
    lineHeight: 21,
  },
  noteBox: {
    marginTop: 8,
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    padding: 14,
  },
  noteTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    textAlign: 'right',
    writingDirection: 'rtl',
    marginBottom: 6,
    color: colors.text,
  },
  noteText: {
    fontSize: 14,
    textAlign: 'right',
    writingDirection: 'rtl',
    color: colors.textMuted,
    lineHeight: 20,
  },
});
