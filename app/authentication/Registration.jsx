import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Text, View, ScrollView, TextInput, StyleSheet, StatusBar, Platform, Image, Pressable, Alert, Linking,
  KeyboardAvoidingView, Keyboard, Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';

import { colors } from '@/src/utils/colors';
import { buildScaledFontSizes, spacing } from '@/src/utils/sizes';
import { useTypography } from '@/src/context/TypographyContext';
import { getRegistrationAlert } from '@/src/utils/apiError';
import eyeIconImage from '../../assets/images/eye.png';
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
    const numericText = text.replace(/[^0-9]/g, '');
    setTel(numericText);
  };

  const validateFields = () => {
    let isValid=true
  


  // ולידציה של שם :
    if (!(firstName.length>1)) {
      isValid = false
      
      if (firstName.length < 1) {
        {hebrew ? (setFirstNameMessage('נא למלא שם פרטי ')):(setFirstNameMessage( 'Please fill your first name!')) }
      }
      if (0<firstName.length < 2) {
        {hebrew ? (setFirstNameMessage('השם הפרטי קצר מדי!')):(setFirstNameMessage( 'Your first name is too short!')) }
      }
    }

    if (!(lastName.length>1)) {
      isValid = false
      
      
      if (lastName.length < 1) {
        {hebrew ? (setLastNameMessage('נא למלא שם משפחה ')):(setLastNameMessage( 'Please fill your last name!')) }
      }
      if (0<lastName.length < 2) {
        {hebrew ? (setLastNameMessage('שם המשפחה קצר מדי!')):(setLastNameMessage( 'Your last name is too short!')) }
      }
    }

  // ולידציה של סיסמה:
    if (!(password.length > 6 && password.length <= 30)) {
      isValid = false
      if (password.length < 7) { 
        {hebrew ? (setPasswordMessage('הסיסמה חייבת להיות מעל 6 ספרות!')) :
          (setPasswordMessage('Password must include more than 6 charecters...'))}
      }
      if (password.length > 30) {
        { hebrew ? (setPasswordMessage('אופסס.. הסתחררנו... לסיסמה יש יותר מדי ספרות...')) :
          (setPasswordMessage('Your password is too long!'))}
      }
    }
    
    
  // ולידציה של מייל:
  if (!(mail.includes("@"))) {
    isValid = false
    {hebrew ? (setMailMessage('אופס.. נראה שהמייל לא תקין...')) :
      setMailMessage('Your mail is unvalid!')}
  }

    // ולידציה של מספר טלפון:
    if (!((tel.length === 9 || tel.length === 10) && tel[0] === '0')) {
      
      isValid = false

      if (tel.length < 9) {
        {hebrew ? (setTelMessage('אופס.. נראה לנו שחסר לך כמה ספרות..')) :
           (setTelMessage('This number is too short!'))}
      } 

      if (tel.length > 10) {
        {hebrew ? ('אופס.. נראה לנו שיש לך כמה ספרות מיותרות כאן..'):('This number is too long!')}
      }

      if (tel[0] !== '0') {
        { hebrew ? ('שים לב! מספר הטלפון חייב להתחיל בספרה 0!') : ('phone number must start with 0 !') }
      }
    }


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
                      textAlign: hebrew ? 'right' : 'left',
                      writingDirection: hebrew ? 'rtl' : 'ltr',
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
                  <Image source={eyeIconImage} style={styles.eyeIcon} />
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
    placeholder={hebrew?" ניסיון עם כלבים:":"Experience with dogs:"}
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
    placeholder={hebrew?" משהו נוסף שתרצה לספר לנו על עצמך:":"Anything else you would like to  tell us about yourself:"}
    placeholderTextColor={colors.inputPlaceholder}
  multiline={true}
              />
 </View>
            

            {/* כפתור שליחה */}

            <View style={[styles.privacyRow, { flexDirection: hebrew ? 'row-reverse' : 'row' }]}>
              <Text style={styles.privacyText}>
                {hebrew ? 'בהרשמה מתבקשת הסכמה ל' : 'By registering I agree to the '}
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
    paddingBottom: spacing.xxl,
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
    marginBottom: 25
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
    width: 200,
    fontSize: sz(12),
    textAlign: 'right',
    borderColor: 'black',
    borderWidth: 1,
    backgroundColor: colors.pinkIsh,
    paddingHorizontal: 10,
    color: colors.black,
  },
  textInput_wrapper: {
    marginTop: spacing.sm,
    alignItems:'center'
  },
  passwordFieldWrap: {
    width: 200,
    position: 'relative',
  },
  eyeButton: {
    position: 'absolute',
    top: spacing.sm,
    height: 36,
    justifyContent: 'center',
    width: 34,
  },
  eyeButtonStart: {
    left: 2,
  },
  eyeButtonEnd: {
    right: 2,
  },
  eyeIcon: {
    width: 26,
    height: 26,
  },
  passwordPlaceholder: {
    position: 'absolute',
    top: spacing.sm,
    left: 38,
    right: 10,
    height: 36,
    lineHeight: 36,
    fontSize: sz(12),
    textAlign: 'right',
    writingDirection: 'rtl',
    color: colors.inputPlaceholder,
  },
  messageText: {
    fontSize: sz(12),
    color: 'red',
    textAlign: 'right',
    flexWrap: 'nowrap',
  },
  loginFooter: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxxl,
    fontSize: sz(13),
    color: colors.white,
    textAlign: 'center',
    writingDirection: 'rtl',
    alignSelf: 'center',
  },
  loginLink: {
    fontWeight: '600',
    textDecorationLine: 'underline',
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
    color: colors.white,
    textAlign: 'center',
  },
  privacyLink: {
    fontSize: sz(12),
    color: colors.white,
    textDecorationLine: 'underline',
    fontWeight: '600',
  },
  registerButtonWrap: {
    alignSelf: 'center',
    alignItems: 'center',
  },
  registerText: {
    color: 'purple',
    fontSize: sz(17),
    textAlign: 'center',
  },
  button: {
    marginTop: spacing.lg,
    minWidth: 85,
    height: 35,
    paddingTop: 5,
    paddingHorizontal: 14,
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
 
 
});
}

export default Registration;
