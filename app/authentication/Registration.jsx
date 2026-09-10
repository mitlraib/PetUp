import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Text, View, ScrollView, TextInput, StyleSheet, StatusBar, Platform, Image, Pressable, Linking,
  KeyboardAvoidingView, Keyboard, Dimensions,
} from 'react-native';
import { Alert } from '@/src/utils/crossPlatformAlert';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { colors } from '@/src/utils/colors';
import { buildScaledFontSizes, spacing, radii } from '@/src/utils/sizes';
import { useTypography } from '@/src/context/TypographyContext';
import { getRegistrationAlert } from '@/src/utils/apiError';
import englishIconImage from '../../assets/images/americanFlag.jpg';
import { useAuth } from '@/src/context/AuthContext';
import { PRIVACY_POLICY_URL } from '@/constants/Legal';


export const Registration = ({ }) => {
  const [english, setEnglish] = useState(false);
  const [hebrew, setHebrew] = useState(true);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [password, setPassword] = useState('');
  const [mail, setMail] = useState('');
  const [tel, setTel] = useState('');
  const [experience, setExperience] = useState('');
  const [aboutYou , setAboutYou] = useState('');

  const [firstNameMessage, setFirstNameMessage] = useState('');
  const [lastNameMessage, setLastNameMessage] = useState('');
  const [PasswordMessage, setPasswordMessage] = useState('');
  const [mailMessage, setMailMessage] = useState('');
  const [telMessage, setTelMessage] = useState('');


  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const router = useRouter();
  const { register: _register, user } = useAuth();
  const { textScale } = useTypography();
  const styles = useMemo(() => createRegistrationStyles(textScale), [textScale]);

  const scrollRef = useRef(null);
  const scrollYRef = useRef(0);
  const keyboardHeightRef = useRef(0);
  const telRef = useRef(null);
  const experienceRef = useRef(null);
  const aboutYouRef = useRef(null);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSub = Keyboard.addListener(showEvent, (e) => {
      keyboardHeightRef.current = e.endCoordinates.height;
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      keyboardHeightRef.current = 0;
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const scrollInputIntoView = useCallback((inputRef, extraScroll = 0) => {
    const scrollField = () => {
      inputRef.current?.measureInWindow((_x, windowY, _w, height) => {
        const keyboardHeight = keyboardHeightRef.current || (Platform.OS === 'ios' ? 320 : 280);
        const windowHeight = Dimensions.get('window').height;
        const inputBottom = windowY + height;
        const visibleBottom = windowHeight - keyboardHeight;
        const overlap = inputBottom - visibleBottom + 32 + extraScroll;
        if (overlap > 0) {
          scrollRef.current?.scrollTo({
            y: scrollYRef.current + overlap,
            animated: true,
          });
        }
      });
    };
    setTimeout(scrollField, Platform.OS === 'ios' ? 80 : 120);
    setTimeout(scrollField, Platform.OS === 'ios' ? 320 : 280);
  }, []);

  const toggleShowPassword = () => {
    setShowPassword(!showPassword);
  };
  
  useEffect(() => {
    if (user) {
      router.navigate('/swipepage/SwipePage')
    }
  }, [user])
  
  const moveToLoginPage = () => {
    router.navigate('/authentication/Login')
    };

  const englishPress = () => {
    setEnglish(true);
    setHebrew(false);  };

  const hebrewPress = () => {
    setHebrew(true);
    setEnglish(false);  };

  const openPrivacyPolicy = () => {
    Linking.openURL(PRIVACY_POLICY_URL).catch(() => {
      Alert.alert(
        hebrew ? 'לא הצלחנו לפתוח את הקישור' : 'Could not open the link'
      );
    });
  };

  // הפיכת מספר הטלפון למספרים בלבד:
  const handleTelChange = (text) => {
    const numericText = text.replace(/[^0-9]/g, '').slice(0, 10);
    setTel(numericText);
  };

  const validateFields = () => {
    let isValid = true

    // תמיד מאפסים קודם — כדי שהודעות ישנות ייעלמו כששדה תוקן
    let nextFirstName = ''
    let nextLastName = ''
    let nextPassword = ''
    let nextMail = ''
    let nextTel = ''

    if (firstName.trim().length < 1) {
      isValid = false
      nextFirstName = hebrew ? 'נא למלא שם פרטי' : 'Please fill your first name!'
    } else if (firstName.trim().length < 2) {
      isValid = false
      nextFirstName = hebrew ? 'השם הפרטי קצר מדי!' : 'Your first name is too short!'
    }

    if (lastName.trim().length < 1) {
      isValid = false
      nextLastName = hebrew ? 'נא למלא שם משפחה' : 'Please fill your last name!'
    } else if (lastName.trim().length < 2) {
      isValid = false
      nextLastName = hebrew ? 'שם המשפחה קצר מדי!' : 'Your last name is too short!'
    }

    if (password.length < 7) {
      isValid = false
      nextPassword = hebrew
        ? 'הסיסמה חייבת להיות מעל 6 תווים!'
        : 'Password must include more than 6 characters...'
    } else if (password.length > 30) {
      isValid = false
      nextPassword = hebrew
        ? 'אופסס.. הסתחררנו... לסיסמה יש יותר מדי תווים...'
        : 'Your password is too long!'
    }

    if (!(mail.includes('@') && mail.trim().length > 3)) {
      isValid = false
      nextMail = hebrew ? 'אופס.. נראה שהמייל לא תקין...' : 'Your mail is invalid!'
    }

    const phoneDigits = tel.replace(/\D/g, '')
    if (phoneDigits.length === 0) {
      isValid = false
      nextTel = hebrew ? 'נא למלא מספר טלפון' : 'Please fill your phone number!'
    } else if (phoneDigits.length > 10) {
      isValid = false
      nextTel = hebrew
        ? 'מספר הטלפון ארוך מדי (עד 10 ספרות)'
        : 'Phone number is too long (max 10 digits)'
    } else if (phoneDigits.length < 9) {
      isValid = false
      nextTel = hebrew
        ? 'מספר הטלפון קצר מדי (לפחות 9 ספרות)'
        : 'Phone number is too short (min 9 digits)'
    } else if (phoneDigits[0] !== '0') {
      isValid = false
      nextTel = hebrew
        ? 'שימו לב! מספר הטלפון חייב להתחיל בספרה 0'
        : 'Phone number must start with 0'
    } else if (!(phoneDigits.length === 9 || phoneDigits.length === 10)) {
      isValid = false
      nextTel = hebrew
        ? 'אופס.. מספר הטלפון לא תקין'
        : 'This phone number is invalid'
    }

    setFirstNameMessage(nextFirstName)
    setLastNameMessage(nextLastName)
    setPasswordMessage(nextPassword)
    setMailMessage(nextMail)
    setTelMessage(nextTel)

    return isValid
  }

  const register = async (e) => {
    if (typeof e?.preventDefault === 'function') {
      e.preventDefault()
    }

    const isValid = validateFields()
    if (isValid) {
      try {
        setSubmitting(true)
        const result = await _register({
          firstName,
          lastName,
          password,
          email: mail,
          tel,
          experience,
          aboutYou
        })
        if (!result.ok) {
          const alert = getRegistrationAlert(result.error, hebrew)
          Alert.alert(alert.title, alert.message)
          return
        }
        Alert.alert(
          hebrew ? 'נרשמת בהצלחה' : 'Registration successful',
          hebrew
            ? 'עכשיו אפשר להתחבר עם האימייל והסיסמה.'
            : 'You can now sign in with your email and password.',
          [
            {
              text: hebrew ? 'מעבר לכניסה' : 'Go to login',
              onPress: () => router.replace('/authentication/Login')
            }
          ]
        )
      } catch (error) {
        const alert = getRegistrationAlert(error, hebrew)
        Alert.alert(alert.title, alert.message)
      } finally {
        setSubmitting(false)
      }
    } else {
      Alert.alert(
        hebrew ? 'שגיאה בטופס' : 'Form error',
        hebrew
          ? 'נא לתקן את השדות המסומנים למטה.'
          : 'Please fix the fields marked below.'
      )
    }
  };

 


  return (
    <KeyboardAvoidingView
      style={styles.keyboardAvoid}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? (StatusBar.currentHeight || 0) + 8 : 0}
    >
    <ScrollView
      ref={scrollRef}
      style={styles.scrollView}
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
      onScroll={(e) => {
        scrollYRef.current = e.nativeEvent.contentOffset.y;
      }}
      scrollEventThrottle={16}
    >

    <View style={styles.container} >
        <>

          <View style={styles.langSwitcher}>
            <Text onPress={hebrewPress}>עב </Text>
            <Text>  |</Text>
            <Pressable onPress={englishPress}>
              <Image source={englishIconImage} style={styles.langIcon} />
            </Pressable>
          </View>
          
            {/* כותרת */}
          <Text style={styles.welcomeText}>{hebrew ? "הרשמה בקלות ובמהירות: " : "Register:"}</Text>
      
          
            
            {/* שם משתמש */}
            <View style={styles.textInput_wrapper}>

            <TextInput
                id='firstName'
                style={[styles.textInput,{textAlign: hebrew? "right" : "left"}]}
                onChangeText={setFirstName}
                autoComplete='given-name'
                placeholder={hebrew ? 'שם פרטי: *' : 'First name: *'}
                placeholderTextColor={colors.inputPlaceholder}
              />
            </View>
            
            <Text style={styles.messageText}>{firstNameMessage}</Text>


           <View style={styles.textInput_wrapper}>

              <TextInput
                id='lastName'
                style={[styles.textInput,{textAlign: hebrew? "right" : "left"}]}
                onChangeText={setLastName}
                placeholder={hebrew ? 'שם משפחה: *' : 'Last name: *'}
                placeholderTextColor={colors.inputPlaceholder}
                autoComplete='family-name'
              />
              
            </View>
            <Text style={styles.messageText}>{lastNameMessage}</Text>

            
           
            {/* סיסמה */}
            <View style={styles.textInput_wrapper}>
              <View style={styles.passwordFieldWrap}>
                <TextInput
                  id='Password'
                  style={[
                    styles.textInput,
                    {
                      // Password text stays LTR regardless of app language: RTL + secureTextEntry
                      // renders the masked dots glitchy/"stuck" on Android as you type.
                      // (Label/eye are still positioned per the app language, see padding below.)
                      textAlign: 'left',
                      writingDirection: 'ltr',
                      paddingLeft: hebrew ? 38 : 10,
                      paddingRight: hebrew ? 10 : 38,
                    },
                  ]}
                  onChangeText={setPassword}
                  placeholder={hebrew ? '' : 'Password: *'}
                  placeholderTextColor={colors.inputPlaceholder}
                  secureTextEntry={!showPassword}
                  value={password}
                />
                {hebrew && !password ? (
                  <Text pointerEvents="none" style={styles.passwordPlaceholder}>
                    סיסמה: *
                  </Text>
                ) : null}
                <Pressable
                  onPress={toggleShowPassword}
                  style={[
                    styles.eyeButton,
                    hebrew ? styles.eyeButtonStart : styles.eyeButtonEnd,
                  ]}
                  hitSlop={8}
                >
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={22}
                    color={colors.headerIcon}
                  />
                </Pressable>
              </View>
              <Text style={styles.messageText}>{PasswordMessage}</Text>
            </View>
            

            {/* מייל */}
            <View style={styles.textInput_wrapper}>

              <TextInput
                id='mail'
                style = {[ styles.textInput ,{ textAlign: hebrew?"right":"left"}]}
                onChangeText={setMail}
                placeholder={hebrew ? 'אימייל: *' : 'Email: *'}
                placeholderTextColor={colors.inputPlaceholder}
            
              />
           
           <Text style={styles.messageText}>{mailMessage}</Text>
           </View>

            
            {/* מספר טלפון */}
            <View style={styles.textInput_wrapper}>

         <TextInput
                ref={telRef}
                id='tel'
                style={[styles.textInput, { textAlign: hebrew ? "right" : "left" }]}
                onChangeText={handleTelChange}
                onFocus={() => scrollInputIntoView(telRef, 140)}
                keyboardType="numeric"
                value={tel}
                maxLength={10}
                placeholder={hebrew ? 'טלפון: *' : 'Phone: *'}
                placeholderTextColor={colors.inputPlaceholder}
              />
             
             <Text style={styles.messageText}>{telMessage}</Text>
             </View>
            
{/* ניסיון */}
<View style={styles.textInput_wrapper}>

<TextInput
    ref={experienceRef}
    id='Experience'
    style={[styles.textInput,{textAlign: hebrew? "right" : "left"}]}
    onChangeText={setExperience}
    onFocus={() => scrollInputIntoView(experienceRef)}
    placeholder={hebrew ? 'ניסיון עם כלבים (לא חובה):' : 'Experience with dogs (optional):'}
    placeholderTextColor={colors.inputPlaceholder}
  />
 </View>

            
                       
{/* תיאור עצמי  */}
<View style={styles.textInput_wrapper}>

<TextInput
    ref={aboutYouRef}
    id='AboutYou'
    style={[styles.textInput,{textAlign: hebrew? "right" : "left"},{height:75}]}
    onChangeText={setAboutYou}
    onFocus={() => scrollInputIntoView(aboutYouRef)}
    placeholder={hebrew ? 'משהו נוסף שתרצו לספר על עצמכם (לא חובה):' : 'Anything else about yourself (optional):'}
    placeholderTextColor={colors.inputPlaceholder}
  multiline={true}
              />
 </View>
            

            {/* כפתור שליחה */}

            <View style={[styles.privacyRow, { flexDirection: hebrew ? 'row-reverse' : 'row' }]}>
              <Text style={styles.privacyText}>
                {hebrew ? 'בהרשמה הנך מסכימ/ה ל' : 'By registering I agree to the '}
              </Text>
              <Pressable onPress={openPrivacyPolicy}>
                <Text style={styles.privacyLink}>
                  {hebrew ? 'מדיניות הפרטיות' : 'Privacy Policy'}
                </Text>
              </Pressable>
            </View>

        
            <View style={styles.registerButtonWrap}>
              <Pressable
                onPress={register}
                disabled={submitting}
                style={[styles.button, submitting && { opacity: 0.6 }]}
              >
                <Text style={styles.registerText}>
                  {submitting ? (hebrew ? 'שולח...' : 'Sending...') : (hebrew ? 'הירשמו' : 'Register!')}
                </Text>
              </Pressable>
            </View>



           
            {/* חזרה להתחברות */}

            <Text style={styles.loginFooter}>
              {hebrew ? (
                <>
                  {'כבר יש לך חשבון אצלנו? '}
                  <Text onPress={moveToLoginPage} style={styles.loginLink}>
                    התחברות לאזור האישי
                  </Text>
                </>
              ) : (
                <>
                  {'Already have an account? '}
                  <Text onPress={moveToLoginPage} style={styles.loginLink}>
                    Login
                  </Text>
                </>
              )}
            </Text>
          
        </>
      </View>
      </ScrollView>
    </KeyboardAvoidingView>

  );
};

function createRegistrationStyles(textScale) {
  const fs = buildScaledFontSizes(textScale);
  const sz = (n) => Math.round(n * textScale * 10) / 10;

  return StyleSheet.create({
  keyboardAvoid: {
    flex: 1,
    backgroundColor: colors.purpleIsh,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    // Extra room so fields near the bottom (experience/about) can still scroll
    // clear of the keyboard instead of hitting the end of the content.
    paddingBottom: 320,
  },
  container: {
    backgroundColor: colors.purpleIsh,
    paddingTop: spacing.lg,
    marginTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
    flex: 1
  },
  welcomeText: {
    fontSize: fs.xxl,
    textAlign: 'center',
    marginBottom: 25,
    color: colors.text,
  },
  langSwitcher: {
    flexDirection: 'row-reverse',
    alignSelf: 'flex-end',
    paddingRight: 15,
    alignItems: 'center',
  },
  langIcon: {
    width: 20,
    height: 20,
  },
  textInput: {
    marginTop: spacing.sm,
    width: 280,
    height: 44,
    fontSize: sz(14),
    textAlign: 'right',
    borderColor: colors.darkPurple,
    borderWidth: 1,
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: 14,
    color: colors.text,
  },
  textInput_wrapper: {
    marginTop: spacing.sm,
    alignItems:'center'
  },
  passwordFieldWrap: {
    width: 280,
    position: 'relative',
  },
  eyeButton: {
    position: 'absolute',
    top: spacing.sm,
    height: 44,
    justifyContent: 'center',
    width: 34,
  },
  eyeButtonStart: {
    left: 12,
  },
  eyeButtonEnd: {
    right: 12,
  },
  passwordPlaceholder: {
    position: 'absolute',
    top: spacing.sm,
    left: 38,
    right: 14,
    height: 44,
    lineHeight: 44,
    fontSize: sz(14),
    textAlign: 'right',
    writingDirection: 'rtl',
    color: colors.inputPlaceholder,
  },
  messageText: {
    fontSize: sz(12),
    color: 'red',
    textAlign: 'center',
    alignSelf: 'center',
    width: '90%',
    paddingHorizontal: 8,
    flexWrap: 'wrap',
  },
  loginFooter: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxxl,
    fontSize: sz(13),
    color: colors.textMuted,
    textAlign: 'center',
    writingDirection: 'rtl',
    alignSelf: 'center',
  },
  loginLink: {
    fontWeight: '600',
    textDecorationLine: 'underline',
    color: colors.darkPurple,
  },
  privacyRow: {
    alignSelf: 'center',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
    paddingHorizontal: 16,
  },
  privacyText: {
    fontSize: sz(12),
    color: colors.textMuted,
    textAlign: 'center',
  },
  privacyLink: {
    fontSize: sz(12),
    color: colors.darkPurple,
    textDecorationLine: 'underline',
    fontWeight: '600',
  },
  registerButtonWrap: {
    alignSelf: 'center',
    alignItems: 'center',
  },
  registerText: {
    color: colors.white,
    fontSize: sz(17),
    textAlign: 'center',
    fontWeight: '600',
  },
  button: {
    marginTop: spacing.lg,
    minWidth: 140,
    height: 44,
    paddingHorizontal: 28,
    backgroundColor: colors.darkPurple,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: radii.pill,
  },
});
}

export default Registration;
