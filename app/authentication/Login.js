import React, { useEffect, useMemo, useState } from 'react';
import { Text, View, TextInput, StyleSheet, StatusBar, Platform, Image, Pressable, KeyboardAvoidingView, ScrollView } from 'react-native';
import { Alert } from '@/src/utils/crossPlatformAlert';
import { useRouter } from 'expo-router';

import { Ionicons } from '@expo/vector-icons';

import { colors } from '@/src/utils/colors';
import { buildScaledFontSizes, spacing, radii } from '@/src/utils/sizes';
import { useTypography } from '@/src/context/TypographyContext';
import { getApiErrorMessage } from '@/src/utils/apiError';

import englishIconImage from '../../assets/images/americanFlag.jpg';
import { useAuth } from '@/src/context/AuthContext';
import SoundToggleButton from '@/src/components/SoundToggleButton';

const logoImage = require('../../assets/images/logo.png');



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
    <KeyboardAvoidingView
      style={styles.keyboardAvoid}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? (StatusBar.currentHeight || 0) + 8 : 0}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.innerContainer}>

          <View style={styles.topActions}>
            <SoundToggleButton />
            <View style={styles.langSwitcher}>
              <Text onPress={hebrewPress}>עב </Text>
              <Text>  |</Text>
              <Pressable onPress={englishPress}>
                <Image source={englishIconImage} style={styles.langIcon} />
              </Pressable>
            </View>
          </View>

          <Image source={logoImage} style={styles.logo} resizeMode="contain" />

          <Text style={styles.welcomeText}> {hebrew ? "כניסה לאיזור האישי:" : "Login:"}</Text>


          {/* Mail */}
          <TextInput
            style={[
              styles.textInput,
              {
                textAlign: hebrew ? 'right' : 'left',
                writingDirection: hebrew ? 'rtl' : 'ltr',
                fontSize: textInputFontSize,
              },
            ]}
            onChangeText={setMail}
            placeholder={hebrew ? 'אימייל:' : 'mail:'}
            placeholderTextColor={colors.inputPlaceholder}
            value={mail}
          />
          

          {/* Password: */}
          <View style={styles.passwordBlock}>
          <View style={styles.passwordFieldWrap}>
            <TextInput
              style={[
                styles.textInput,
                {
                  marginTop: 0,
                  marginBottom: 0,
                  // Password text stays LTR regardless of app language: RTL + secureTextEntry
                  // renders the masked dots glitchy/"stuck" on Android as you type.
                  // (Label/eye are still positioned per the app language, see padding below.)
                  textAlign: 'left',
                  writingDirection: 'ltr',
                  fontSize: textInputFontSize,
                  paddingLeft: hebrew ? 42 : 10,
                  paddingRight: hebrew ? 10 : 42,
                },
              ]}
              onChangeText={setPassword}
              placeholder={hebrew ? '' : 'password:'}
              placeholderTextColor={colors.inputPlaceholder}
              secureTextEntry={!showPassword}
              value={password}
            />

            {hebrew && !password ? (
              <Text
                pointerEvents="none"
                style={[styles.passwordPlaceholder, { fontSize: textInputFontSize }]}
              >
                סיסמה:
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

          <Pressable onPress={() => router.navigate('/authentication/ForgotPassword')} style={styles.forgotBtn}>
            <Text style={styles.forgotText}>
              {hebrew ? 'שכחתי סיסמה' : 'Forgot password?'}
            </Text>
          </Pressable>
          </View>

          {/* Login button: */}
          <Pressable
            onPress={handleLogin}
            disabled={submitting}
            style={[styles.button, submitting && { opacity: 0.65 }]}
          >
            <Text style={styles.buttonText}>
              {submitting ? (hebrew ? 'מתחבר…' : 'Signing in…') : (hebrew ? 'התחברות' : 'Login')}
            </Text>
          </Pressable>

          
         {/* Register button: */}
          <Text style={styles.registerFooter}>
            {hebrew ? (
              <>
                {'לא רשומים עדיין לאפליקציה? '}
                <Text onPress={moveToRegistration} style={styles.registerLink}>
                  הירשמו!
                </Text>
              </>
            ) : (
              <>
                {"don't have an account yet? "}
                <Text onPress={moveToRegistration} style={styles.registerLink}>
                  Register here!
                </Text>
              </>
            )}
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

function createLoginStyles(textScale) {
  const fs = buildScaledFontSizes(textScale);
  const sz = (n) => Math.round(n * textScale * 10) / 10;

  return StyleSheet.create({
  keyboardAvoid: {
    flex: 1,
    backgroundColor: colors.purpleIsh,
    marginTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: spacing.xl,
  },
  innerContainer: {
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  logo: {
    width: 110,
    height: 110,
    marginBottom: spacing.sm,
  },
  textInput: {
    marginTop: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.darkPurple,
    borderWidth: 1,
    borderRadius: radii.lg,
    width: 320,
    height: 48,
    paddingHorizontal: 16,
    color: colors.text,
  },
  passwordBlock: {
    width: 320,
    alignSelf: 'center',
  },
  passwordFieldWrap: {
    width: '100%',
    position: 'relative',
    marginTop: spacing.md,
    marginBottom: 0,
  },
  eyeButton: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    width: 40,
  },
  eyeButtonStart: {
    left: 12,
  },
  eyeButtonEnd: {
    right: 12,
  },
  passwordPlaceholder: {
    position: 'absolute',
    top: 0,
    left: 42,
    right: 16,
    height: 48,
    lineHeight: 48,
    textAlign: 'right',
    writingDirection: 'rtl',
    color: colors.inputPlaceholder,
  },
  button: {
    marginTop: spacing.md,
    width: '80%',
    height: 48,
    backgroundColor: colors.darkPurple,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: radii.pill,
  },
  buttonText: {
    color: colors.white,
    fontSize: sz(22),
    fontWeight: '600',
  },
  welcomeText: {
    fontSize: fs.xxl,
    marginBottom: spacing.md,
    color: colors.text,
  },
  topActions: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
    marginBottom: spacing.sm,
  },
  langSwitcher: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
  },
  langIcon: {
    width: 20,
    height: 20,
  },
  registerFooter: {
    marginTop: spacing.md,
    fontSize: fs.md,
    color: colors.textMuted,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  registerLink: {
    fontWeight: '600',
    textDecorationLine: 'underline',
    color: colors.darkPurple,
  },
  forgotBtn: {
    alignSelf: 'stretch',
    marginTop: 6,
    marginBottom: spacing.sm,
  },
  forgotText: {
    fontSize: fs.md,
    color: colors.darkPurple,
    textAlign: 'right',
    writingDirection: 'rtl',
    textDecorationLine: 'underline',
  },
});
}

export default Login;
