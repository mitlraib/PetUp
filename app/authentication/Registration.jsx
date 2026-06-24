import React, { useState, useEffect, useMemo } from 'react';
import { Text, View,ScrollView, TextInput, StyleSheet, StatusBar, Platform, Image, Pressable, Alert, Linking } from 'react-native';
import { useRouter } from 'expo-router';

import { colors } from '@/src/utils/colors';
import { buildScaledFontSizes, spacing } from '@/src/utils/sizes';
import { useTypography } from '@/src/context/TypographyContext';
import { getApiErrorMessage } from '@/src/utils/apiError';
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
          Alert.alert(
            hebrew ? 'הרשמה נכשלה' : 'Registration failed',
            getApiErrorMessage(result.error, hebrew)
          )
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
        Alert.alert(
          hebrew ? 'הרשמה נכשלה' : 'Registration failed',
          getApiErrorMessage(error, hebrew)
        )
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
    <ScrollView keyboardShouldPersistTaps="handled">

    <View style={styles.container} >
        <>

          <View style={{ flexDirection: 'row-reverse',  paddingRight: 15 }}>
            <Text onPress={hebrewPress}>עב </Text>
            <Text>  |</Text>
              <Pressable
                onPress={englishPress}>
              <Image source={englishIconImage} style={{ width: 20, height: 20 }}/>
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
                placeholder={hebrew?"שם פרטי:":"First name:"}
              />
            </View>
            
            <Text style={styles.messageText}>{firstNameMessage}</Text>


           <View style={styles.textInput_wrapper}>

              <TextInput
                id='lastName'
                style={[styles.textInput,{textAlign: hebrew? "right" : "left"}]}
                onChangeText={setLastName}
                placeholder={hebrew ? "שם משפחה:" : "Last name:"}
                autoComplete='family-name'
              />
              
            </View>
            <Text style={styles.messageText}>{lastNameMessage}</Text>

            
           
            {/* סיסמה */}
            <View style={styles.textInput_wrapper}>
              <View style={{ flexDirection: 'row' }}>
                <TextInput
                  id='Password'
                    style={[styles.password, {textAlign: hebrew? "right" : "left"}]}
                  onChangeText={setPassword}
                    placeholder={hebrew?"סיסמה:":"Password:"}
                  secureTextEntry={!showPassword}
                />
                 {/* כפתור הצגת/הסתרת סיסמה */}
                <Pressable onPress={toggleShowPassword}>
                  <Image
                    source={eyeIconImage}
                    style={{ width: 30, height: 30, marginTop: spacing.lg}}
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
                placeholder={hebrew? "אימייל: ": "Email:" }
            
              />
           
           <Text style={styles.messageText}>{mailMessage}</Text>
           </View>

            
            {/* מספר טלפון */}
            <View style={styles.textInput_wrapper}>

         <TextInput
                id='tel'
                style={[styles.textInput, { textAlign: hebrew ? "right" : "left" }]}
                onChangeText={handleTelChange}
                keyboardType="numeric"
                value={tel}
                placeholder={hebrew ? "טלפון:" : "tel:"}
              />
             
             <Text style={styles.messageText}>{telMessage}</Text>
             </View>
            
{/* ניסיון */}
<View style={styles.textInput_wrapper}>

<TextInput
    id='Experience'
    style={[styles.textInput,{textAlign: hebrew? "right" : "left"}]}
    onChangeText={setExperience}
    placeholder={hebrew?" ניסיון עם כלבים:":"Experience with dogs:"}
  />
 </View>

            
                       
{/* תיאור עצמי  */}
<View style={styles.textInput_wrapper}>

<TextInput
    id='AboutYou'
    style={[styles.textInput,{textAlign: hebrew? "right" : "left"},{height:75}]}
    onChangeText={setAboutYou}
    placeholder={hebrew?" משהו נוסף שתרצה לספר לנו על עצמך:":"Anything else you would like to  tell us about yourself:"}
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

        
            <View style={{ paddingLeft: hebrew? 150 : 100 }}>
              <Pressable
                onPress={register}
                disabled={submitting}
                  style={[styles.button, { width: hebrew? 75 :85}, submitting && { opacity: 0.6 }]}
              >
                <Text style={styles.registerText}
                > {submitting ? (hebrew ? 'שולח...' : 'Sending...') : (hebrew ? "הירשמו" : "Register!")} </Text>
              </Pressable>
            </View>



           
            {/* חזרה להתחברות */}

            <View style={{ flexDirection:hebrew? "row-reverse":"row", alignSelf:'center' }}>
              <Text style={styles.login}> {hebrew?"כבר יש לך חשבון אצלנו?": " Already have an account? "}  </Text> 
              <Pressable onPress={moveToLoginPage} style={styles.loginButton}>
                <Text style={styles.login}> {hebrew?" התחברות לאזור האישי": "Login"}</Text>
              </Pressable>
            </View>
          
        </>
      </View>
      </ScrollView>

  );
};

function createRegistrationStyles(textScale) {
  const fs = buildScaledFontSizes(textScale);
  const sz = (n) => Math.round(n * textScale * 10) / 10;

  return StyleSheet.create({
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
  password: {
    marginTop: spacing.md,
      width: 200,
      fontSize: sz(12),
    textAlign: 'right',
      borderColor: 'black',
      borderWidth: 1,
      backgroundColor: colors.pinkIsh,
      paddingHorizontal: 10,
  marginLeft:30
  },
  messageText: {
    fontSize: sz(12),
    color: 'red',
    textAlign: 'right',
    flexWrap: 'nowrap',
  },
  login: {
    paddingTop: spacing.sm,
    paddingBottom:200,

    fontSize: sz(13),
    color: colors.white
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
  registerText: {
    color: "purple",
    fontSize: sz(17),
    textAlign: 'center' 
  },
  button: {
    marginTop: spacing.lg,
    width: 75,
    height: 35,
    paddingTop: 5,
      backgroundColor: colors.white
  },
 
 
});
}

export default Registration;
