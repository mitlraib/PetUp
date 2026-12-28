
import React, { useState, useCallback } from 'react';
import { View, ScrollView, Image, Pressable, Platform } from 'react-native';
import { StyleSheet, Text } from '@/src/i18n/ui';
import { useRouter } from 'expo-router';

import littlePoxi from '../../../assets/images/poxi.jpeg';
import bigPoxi from '../../../assets/images/bigpoxi.jpeg';
import brandLogo from '../../../assets/images/logo.png';
import colors from '@/src/utils/colors';
import { radii } from '@/src/utils/sizes';
import { useBackgroundMusic } from '@/src/context/BackgroundMusicContext';

export default function AboutPage() {
  const router = useRouter();
  const [isNavigate,setIsNavigate]=useState(false)
  const { muted, toggleMute } = useBackgroundMusic()

  const returnToMainPaige = useCallback( () => {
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
    <ScrollView style={styles.container}>
      
     < Pressable
              onPress={returnToMainPaige}  disabled={isNavigate}>
              <Text style={styles.X} > X חזור </Text>
            </Pressable>
          
      <Image source={brandLogo} style={styles.brandLogo} resizeMode="contain" />
      <Text style={styles.title} >אודות:</Text>
      <Text style={styles.text}  >היי! שמי מיטל לרנר.</Text>
      <Text style={styles.text}>בשנת 2023 התחתנתי עם בעלי דולב ויחד רצינו לאמץ כלב 🐶 </Text>
      <Text style={styles.text}>אז התחלנו בתהליך...וגילינו שהתהליך הזה לא פשוט בכלל. הייינו צריכים לעבור כל פעם ממקום למקום,
        בין כל מיני אתרים לכל מיני אפליקציות לכל מיני  עמותות וחיפשנו בין חברים שיפרסמו בשבילנו
        שאנחנו מחפשים לאמץ כלב.  </Text>
        <Text style={styles.text}>לאט לאט הבנו שזה לא כזה פשוט כמו שחשבנו בהתחלה והבנו שאולי זוג אחר כבר היה מתייאש.. </Text>
      <Text style={styles.text}>בסוף באחד האתרים מצאנו מישהו שמוסר גורה קטנה 🤩. 
        החלטנו ללכת לראות לראות ו... התאהבנו 😍 ! </Text>
      
        <Text style={styles.text}  >באותו יום הגורה הקטנה כבר ישנה אצלנו בבית ...</Text>

        
      <Text style={styles.text}>הכירו את פוקסי הקטנה: </Text>
      <Image source={littlePoxi} style={styles.image} />

      <Text style={styles.text}>מאז עברה כבר שנה , בה גידלנו את פוקסי והיא הפכה כבר לחלק מהמשפחה שלנו ..
        ביחד עם פוקסי הכרנו חלק קטן מעולם הגדול של הכלבים , הלכנו לגינות כלבים והכרנו עוד המון בעלי כלבים 
        ולכל אחד סיפור האימוץ שלו... הבנתי שיש צורך ממשי באפליקציה נוחה ונגישה, שתוכל לעשות לכם את החיים יותר קלים בדרך אל החבר הכי טוב שלכם. מקווה שתהנו ותמצאו את אשר חפצה נפשכם ❤️
      </Text>
      <Text style={styles.text}>אגב, הנה פוקסי הגדולה:</Text>

      <Image source={bigPoxi} style={styles.image} />

      {Platform.OS !== 'web' ? (
        <View style={styles.musicBlock}>
          <Text style={styles.musicCredit}>
            מוזיקת רקע: &quot;Happy Alley&quot; מאת Kevin MacLeod (incompetech.com), רישיון Creative Commons BY 4.0
          </Text>
          <Pressable onPress={toggleMute} style={styles.musicToggle}>
            <Text style={styles.musicToggleText}>
              {muted ? 'הפעלת מוזיקת רקע' : 'השתקת מוזיקת רקע'}
            </Text>
          </Pressable>
        </View>
      ) : null}
    </ScrollView>
  )
}
const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.purpleIsh,
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  image: {
    width: 200,
    height: 200,
    alignSelf: 'flex-end',
    marginVertical: 12,
    marginRight: 4,
    borderRadius: radii.md,
  },
  brandLogo: {
    width: 140,
    height: 140,
    alignSelf: 'center',
    marginTop: 8,
    marginBottom: 4,
  },
  title: {
    fontSize: 18,
    color: colors.text,
    paddingVertical: 16,
    fontWeight:'bold',
    textAlign: 'right',
    writingDirection: 'rtl',
    width: '100%',
  },
  text: {
    fontSize: 14,
    color: colors.text,
    paddingVertical: 6,
    textAlign: 'right',
    writingDirection: 'rtl',
    width: '100%',
  },
  X: {
    fontSize: 14,
    textAlign: 'right',
    color: colors.darkPurple,
    paddingTop: 70,
    paddingRight: 16,
    zIndex: 6,
    width: '100%',
  },
  musicBlock: {
    marginTop: 24,
    marginBottom: 32,
    padding: 16,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  musicCredit: {
    fontSize: 11,
    color: colors.textMuted,
    textAlign: 'right',
    writingDirection: 'rtl',
    lineHeight: 16,
    marginBottom: 10,
  },
  musicToggle: {
    alignSelf: 'flex-end',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: radii.pill,
    backgroundColor: colors.darkPurple,
  },
  musicToggleText: {
    fontSize: 14,
    color: colors.white,
    textAlign: 'right',
    fontWeight: '600',
  },
})