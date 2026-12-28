import { ScrollView, Pressable, View } from 'react-native';
import { StyleSheet, Text } from '@/src/i18n/ui';
import React, { useState, useCallback } from 'react';
import colors from '@/src/utils/colors';
import { radii } from '@/src/utils/sizes';
import { useRouter } from 'expo-router';

export default function TipsForAdoption() {
  const router = useRouter();
  const [isNavigate,setIsNavigate]=useState(false)

 const returnToMainPage = useCallback( () => {
     if (isNavigate) return
     try {
       setIsNavigate(true)
       router.replace('/swipepage/SwipePage');
       router.push({
         pathname: '/swipepage/SwipePage',
         params: {
           reset:true
         }
       })
     } catch (error) {
       console.log(error)
     } finally {
       setTimeout(() => {
         setIsNavigate(false)
       },500)
     }
      
  
     
   },[isNavigate])

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Pressable onPress={returnToMainPage} disabled={isNavigate}>
        <Text style={styles.X}>X חזור</Text>
      </Pressable>
      <View style={styles.card}>
      <Text style={styles.title}>טיפים לאימוץ כלב :</Text>
      <Text style={styles.text}  >
        תהליך אימוץ כלב יכול להיות מרגש אך גם מאתגר.
        אז אספנו כמה טיפים שיכולים לעזור:</Text>
      <Text style={styles.text}>
1. מחקר ראשוני: כדאי לבדוק גזעים שונים והתאמה לאורח החיים. יש כלבים שדורשים יותר פעילות גופנית ואחרים שפחות.
        וכל גזע יכול להיות מתאים לאורח חיים שונה.
        לדוגמה, כלבי רועה דורשים הרבה פעילות גופנית ומרחב לרוץ,
        בעוד שכלבים קטנים כמו צ'יוואוואה או שפיץ יכולים להסתדר היטב בדירה קטנה. </Text>
      
      <Text style={styles.text}>
        
        2. הבנת צרכים מיוחדים: כלבים מסוימים עשויים להיות בעלי צרכים מיוחדים,
        כמו טיפול רפואי מיוחד,
        אלרגיות או בעיות התנהגותיות.
        חשוב להיות מודעים לצרכים הללו מראש
        ולבדוק אם אפשר להתמודד עם האתגרים שהם מציבים. </Text>
      


        <Text style={styles.text}>
3. ביקור במקלטים ואירועי אימוץ: ביקור במקלטים לבעלי חיים ואירועי אימוץ יכול לעזור להכיר את הכלבים באופן אישי ולראות איך הם מתנהגים בסביבה שונה. זה גם נותן הזדמנות לשוחח עם הצוות ולקבל מידע נוסף על אורח החיים שלהם. 
      </Text>
      


      <Text style={styles.text}>
4. הכרת הכלב מראש: אם אפשר, כדאי לבקר מספר פעמים כדי להכיר את הכלב שמעוניינים בו ולראות איך הוא מתנהג בסביבה חדשה.
</Text>
      
        <Text style={styles.text}  >
5. שאלות חשובות: כדאי לשאול על בריאות הכלב, התנהגות, דרישות טיפוח וכל פרט רלוונטי אחר.
 </Text>

        
      <Text style={styles.text}>
6. הכנת תקציב: כלב זה עסק יקר, עשו הערכה 
כלכלית מראש. תבדקו מחירים, לכו אפילו לוטרינר השכונתי ותבדקו כמה עולה מנוי , כמה עולים חיסונים. בנוסף מוצרים נוספים שכדאי לבדוק: אוכל, חטיפים, ומחירי אילוף.
 </Text>
      <Text style={styles.text}>
7. אילוף: קחו בחשבון שרוב הכלבים יזדקקו לאילוף וכדאי לעשות לפחות שיעור אחד.. ויכול להיות שתצרכו אפילו שנה של שיעורי אילוף (תלוי בכלב)
</Text>

      <Text style={styles.text}>
8. גיל הכלב: חשוב לבדוק את גיל הכלב בעת שקילת אימוץ. גיל הכלב יכול להשפיע על מספר גורמים חשובים כמו התנהגות, צרכים בריאותיים, רמת פעילות והדרכה.
גורים דורשים הרבה תשומת לב ואימון, והם זקוקים לחיסונים נוספים וטיפולים רפואיים.
בנוסף, הם יכולים להיות שובבים ופעילים מאוד. לעומתם, כלבים בוגרים בדרך כלל יותר יציבים מבחינת התנהגות, הם עשויים להיות כבר מאולפים ופחות פעילים מגורים. בנוסף, הם יכולים להוות בני לוויה נהדרים ומסורים.
</Text>

      <Text style={styles.text}>
9. מעבר הדרגתי: כשהכלב מגיע הביתה, כדאי לתת לו להסתגל בהדרגה לסביבה החדשה. יכול לקחת זמן עד שהוא ירגיש בנוח.
</Text>

      <Text style={styles.footer}>מקווים שהטיפים האלה יעזרו בתהליך האימוץ! 🐶</Text>
      </View>
    </ScrollView>  )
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
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    padding: 16,
  },
  title: {
    fontSize: 18,
    color: colors.text,
    paddingVertical: 20,
    fontWeight: 'bold',
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  text: {
    fontSize: 14,
    color: colors.text,
    paddingVertical: 5,
    textAlign: 'right',
    writingDirection: 'rtl',
    lineHeight: 22,
  },
  footer: {
    fontSize: 14,
    color: colors.text,
    paddingVertical: 12,
    textAlign: 'right',
    writingDirection: 'rtl',
    fontWeight: 'bold',
  },
  X: {
    fontSize: 14,
    textAlign: 'right',
    color: colors.darkPurple,
    paddingTop: 70,
    width: '100%',
    zIndex: 6,
  },
})
