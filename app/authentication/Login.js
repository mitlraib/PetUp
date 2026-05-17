import React, { useEffect, useMemo, useState } from 'react';
import { Text, View, TextInput, StyleSheet,StatusBar,Platform, Image, Pressable, Alert } from 'react-native';
import { useRouter } from 'expo-router';

import { colors } from '@/src/utils/colors';
import { buildScaledFontSizes, spacing } from '@/src/utils/sizes';
import { useTypography } from '@/src/context/TypographyContext';
import { getApiErrorMessage } from '@/src/utils/apiError';

import eyeIconImage from '../../assets/images/eye.png';
import englishIconImage from '../../assets/images/americanFlag.jpg';
import { useAuth } from '@/src/context/AuthContext';



export const Login = () => {
  const { textScale } = useTypography();
  const styles = useMemo(() => createLoginStyles(textScale), [textScale]);
  const textInputFontSize = useMemo(
    () => Math.round(16 * textScale * 10) / 10,
    [textScale],
  );

  const [english, setEnglish] = useState(false);
  const [hebrew, setHebrew] = useState(true);

  const [mail, setMail] = useState('');
  const [password, setPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter()
  const { login, user } = useAuth()


  useEffect(() => {
    if (user) {
      router.replace('/swipepage/SwipePage')
    }
  },[user])

  const handleLogin = async () => {
    const email = mail.trim()
    if (!email || !password) {
      Alert.alert(
        hebrew ? 'חסר מידע' : 'Missing information',
        hebrew ? 'נא למלא אימייל וסיסמה.' : 'Please enter email and password.'
      )
      return
    }
    try {
      setSubmitting(true)
      const result = await login(email, password)
      if (!result.ok) {
        Alert.alert(
          hebrew ? 'התחברות נכשלה' : 'Login failed',
          getApiErrorMessage(result.error, hebrew)
        )
        return
      }
      Alert.alert(
        hebrew ? 'התחברת בהצלחה' : 'Logged in successfully',
        hebrew ? 'מעבירים אותך לאפליקציה…' : 'Taking you to the app…',
        [{ text: hebrew ? 'אישור' : 'OK' }]
      )
    } catch (error) {
      Alert.alert(
        hebrew ? 'התחברות נכשלה' : 'Login failed',
        getApiErrorMessage(error, hebrew)
      )
    } finally {
      setSubmitting(false)
    }
  };

  const toggleShowPassword = () => {
    setShowPassword(!showPassword);
  };


  
  const moveToRegistration = () => {
    router.navigate('/authentication/Registration')
    };


  const englishPress = () => {
    setEnglish(true);
    setHebrew(false);
  };

  const hebrewPress = () => {
    setHebrew(true);
    setEnglish(false);
  };

  return (
    <View style={styles.container}>

   

        <View style={styles.innerContainer}>

          <View style={{ flexDirection: 'row-reverse', alignSelf: 'flex-end', paddingRight: 15 }}>
            <Text onPress={hebrewPress}>עב </Text>
            <Text>  |</Text>
            <Pressable onPress={englishPress}>
              <Image source={englishIconImage} style={{ width: 20, height: 20 }}/>
            </Pressable>
          </View>

          <Text style={styles.welcomeText}> {hebrew ? "כניסה לאיזור האישי:" : "Login:"}</Text>


          {/* Mail */}
          <TextInput
            style={[
              styles.textInput,
              { textAlign: hebrew ? 'right' : 'left', fontSize: textInputFontSize },
            ]}
            onChangeText={setMail}
            placeholder={hebrew ? ":אימייל" : "mail:"}
            value={mail}
          />
          

          {/* Password: */}
          <View style={{ flexDirection: 'row', paddingLeft: 25 }}>
         <TextInput
              style={[
                styles.textInput,
                { textAlign: hebrew ? 'right' : 'left', fontSize: textInputFontSize },
              ]}
              onChangeText={setPassword}
              placeholder={hebrew ? ":סיסמה" : "password:"}
              secureTextEntry={!showPassword}
              value={password}
            />
            
            <Pressable onPress={toggleShowPassword}>
              <Image source={eyeIconImage} style={styles.eyeIcon}/>
            </Pressable>
          </View>

          {/* Login button: */}

          <Pressable
            onPress={handleLogin}
            disabled={submitting}
            style={[styles.button, submitting && { opacity: 0.65 }]}
          >
            <Text style={styles.buttonText}>
              {submitting ? (hebrew ? 'מתחברת…' : 'Signing in…') : (hebrew ? 'התחבר' : 'Login')}
            </Text>
          </Pressable>

          
         {/* Register button: */}
          <View style={{flexDirection: hebrew? "row-reverse":"row", marginTop: spacing.lg, alignItems: 'center'}}>
            <Text style={styles.register}>{hebrew ? "לא רשומים עדיין לאפליקציה?" : "don't have an account yet?"}</Text>
            <Pressable onPress={moveToRegistration} style={styles.registerButton}>
              <Text style={styles.registerButtonText}> {hebrew ? "הירשמו!" : "Register here!"}</Text>
            </Pressable>
          </View>
        </View>
 
    </View>
  );
};

function createLoginStyles(textScale) {
  const fs = buildScaledFontSizes(textScale);
  const sz = (n) => Math.round(n * textScale * 10) / 10;

  return StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: spacing.lg,
    marginTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
    backgroundColor: colors.purpleIsh
  },
  innerContainer: {
    flex: 1,
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: spacing.lg,
  },
  textInput: {
    marginTop: spacing.lg,
    marginBottom: spacing.md,
    backgroundColor: colors.pinkIsh,
    borderColor: colors.darkBlue,
    width: 320,
    height: 40,
    paddingHorizontal: 10,
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  eyeIcon: {
    width: 30,
    height: 30,
    marginTop: 25

  },
  button: {
    marginTop: spacing.md,
    width: '80%',
    height: 45,
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 5,
  },
  buttonText: {
    color: colors.purple,
    fontSize: sz(22),
  },
  
  register: {
    fontSize: fs.md,
    color: colors.white,
  },
  registerButton: {
    marginLeft: 10,
  },
  registerButtonText: {
    color: colors.white,
    fontSize: sz(14),
  },
  welcomeText: {
    fontSize: fs.xxl,
    marginBottom: spacing.lg,
    paddingTop: spacing.lg
  },
});
}

export default Login;
