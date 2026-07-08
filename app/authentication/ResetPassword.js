import React, { useMemo, useState } from 'react';
import {
  Text, View, TextInput, StyleSheet, StatusBar, Platform, Pressable, Alert, Image,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import axios from 'axios';

import { colors } from '@/src/utils/colors';
import { buildScaledFontSizes, spacing, radii } from '@/src/utils/sizes';
import { useTypography } from '@/src/context/TypographyContext';
import { getApiBaseUrl } from '@/constants/Network';
import { getPasswordResetErrorMessage } from '@/src/utils/apiError';
import eyeIconImage from '../../assets/images/eye.png';

export default function ResetPassword() {
  const params = useLocalSearchParams();
  const initialEmail = Array.isArray(params.email) ? params.email[0] : params.email || '';

  const [hebrew] = useState(true);
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();
  const { textScale } = useTypography();
  const styles = useMemo(() => createStyles(textScale), [textScale]);

  const handleCodeChange = (text) => {
    setCode(text.replace(/[^0-9]/g, '').slice(0, 6));
  };

  const handleSubmit = async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail.includes('@')) {
      Alert.alert(hebrew ? 'אימייל לא תקין' : 'Invalid email', hebrew ? 'נא להזין אימייל.' : 'Enter your email.');
      return;
    }
    if (code.length !== 6) {
      Alert.alert(hebrew ? 'קוד לא תקין' : 'Invalid code', hebrew ? 'הקוד חייב להיות בן 6 ספרות.' : 'Code must be 6 digits.');
      return;
    }
    if (password.length < 7 || password.length > 30) {
      Alert.alert(
        hebrew ? 'סיסמה לא תקינה' : 'Invalid password',
        hebrew ? 'הסיסמה חייבת להיות בין 7 ל-30 תווים.' : 'Password must be 7–30 characters.'
      );
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert(hebrew ? 'סיסמאות לא תואמות' : 'Passwords do not match', hebrew ? 'נא לאשר את אותה סיסמה פעמיים.' : 'Please confirm the same password.');
      return;
    }

    try {
      setSubmitting(true);
      await axios.post(
        `${getApiBaseUrl()}/api/users/reset-password`,
        { email: trimmedEmail, code, password },
        { timeout: 60000 }
      );
      Alert.alert(
        hebrew ? 'הסיסמה עודכנה' : 'Password updated',
        hebrew ? 'אפשר להתחבר עם הסיסמה החדשה.' : 'You can now sign in with your new password.',
        [{ text: hebrew ? 'מעבר לכניסה' : 'Go to login', onPress: () => router.replace('/authentication/Login') }]
      );
    } catch (error) {
      Alert.alert(
        hebrew ? 'לא הצלחנו לאפס' : 'Reset failed',
        getPasswordResetErrorMessage(error, hebrew)
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resendCode = async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail.includes('@')) {
      Alert.alert(hebrew ? 'אימייל לא תקין' : 'Invalid email', hebrew ? 'נא להזין אימייל.' : 'Enter your email.');
      return;
    }
    try {
      setSubmitting(true);
      await axios.post(
        `${getApiBaseUrl()}/api/users/forgot-password`,
        { email: trimmedEmail },
        { timeout: 60000 }
      );
      Alert.alert(
        hebrew ? 'נשלח שוב' : 'Sent again',
        hebrew ? 'אם המייל רשום, נשלח קוד חדש.' : 'If registered, a new code was sent.'
      );
    } catch (error) {
      Alert.alert(hebrew ? 'שגיאה' : 'Error', getPasswordResetErrorMessage(error, hebrew));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <Pressable onPress={() => router.back()} style={styles.backBtn}>
        <Text style={styles.backText}>{hebrew ? '← חזרה' : '← Back'}</Text>
      </Pressable>

      <Text style={styles.title}>{hebrew ? 'איפוס סיסמה' : 'Reset password'}</Text>
      <Text style={styles.subtitle}>
        {hebrew ? 'הזינו את הקוד שנשלח לאימייל ובחרו סיסמה חדשה.' : 'Enter the code from your email and choose a new password.'}
      </Text>

      <TextInput
        style={[styles.textInput, { textAlign: hebrew ? 'right' : 'left' }]}
        value={email}
        onChangeText={setEmail}
        placeholder={hebrew ? 'אימייל:' : 'Email:'}
        placeholderTextColor={colors.inputPlaceholder}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <TextInput
        style={[styles.textInput, { textAlign: hebrew ? 'right' : 'left' }]}
        value={code}
        onChangeText={handleCodeChange}
        placeholder={hebrew ? 'קוד (6 ספרות):' : 'Code (6 digits):'}
        placeholderTextColor={colors.inputPlaceholder}
        keyboardType="number-pad"
        maxLength={6}
      />

      <View style={styles.passwordFieldWrap}>
        <TextInput
          style={[styles.textInput, styles.passwordInput, { textAlign: hebrew ? 'right' : 'left' }]}
          value={password}
          onChangeText={setPassword}
          placeholder={hebrew ? 'סיסמה חדשה:' : 'New password:'}
          placeholderTextColor={colors.inputPlaceholder}
          secureTextEntry={!showPassword}
        />
        <Pressable onPress={() => setShowPassword((v) => !v)} style={styles.eyeButton}>
          <Image source={eyeIconImage} style={styles.eyeIcon} />
        </Pressable>
      </View>

      <TextInput
        style={[styles.textInput, { textAlign: hebrew ? 'right' : 'left' }]}
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        placeholder={hebrew ? 'אימות סיסמה:' : 'Confirm password:'}
        placeholderTextColor={colors.inputPlaceholder}
        secureTextEntry={!showPassword}
      />

      <Pressable
        onPress={handleSubmit}
        disabled={submitting}
        style={[styles.button, submitting && { opacity: 0.65 }]}
      >
        <Text style={styles.buttonText}>
          {submitting ? (hebrew ? 'שומר…' : 'Saving…') : (hebrew ? 'עדכון סיסמה' : 'Update password')}
        </Text>
      </Pressable>

      <Pressable onPress={resendCode} disabled={submitting} style={styles.linkBtn}>
        <Text style={styles.linkText}>{hebrew ? 'שלחו לי קוד חדש' : 'Send a new code'}</Text>
      </Pressable>
    </View>
  );
}

function createStyles(textScale) {
  const fs = buildScaledFontSizes(textScale);
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.purpleIsh,
      paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
      paddingHorizontal: spacing.lg,
      alignItems: 'center',
    },
    backBtn: {
      alignSelf: 'flex-start',
      paddingTop: spacing.lg,
      paddingBottom: spacing.md,
    },
    backText: {
      color: colors.darkPurple,
      fontSize: fs.md,
      fontWeight: '600',
    },
    title: {
      fontSize: fs.xxl,
      marginBottom: spacing.sm,
      textAlign: 'center',
      color: colors.text,
    },
    subtitle: {
      fontSize: fs.md,
      textAlign: 'center',
      color: colors.textMuted,
      marginBottom: spacing.lg,
      lineHeight: 22,
      maxWidth: 320,
    },
    textInput: {
      backgroundColor: colors.surfaceMuted,
      borderColor: colors.darkPurple,
      borderWidth: 1,
      borderRadius: radii.lg,
      width: 320,
      height: 48,
      paddingHorizontal: 16,
      marginBottom: spacing.md,
      color: colors.text,
    },
    passwordFieldWrap: {
      width: 320,
      position: 'relative',
      marginBottom: spacing.md,
    },
    passwordInput: {
      marginBottom: 0,
      paddingLeft: 42,
    },
    eyeButton: {
      position: 'absolute',
      left: 4,
      top: 0,
      height: 48,
      justifyContent: 'center',
      width: 36,
    },
    eyeIcon: {
      width: 26,
      height: 26,
    },
    button: {
      marginTop: spacing.sm,
      width: '80%',
      maxWidth: 280,
      height: 48,
      backgroundColor: colors.darkPurple,
      justifyContent: 'center',
      alignItems: 'center',
      borderRadius: radii.pill,
    },
    buttonText: {
      color: colors.white,
      fontSize: fs.lg,
      fontWeight: '600',
    },
    linkBtn: {
      marginTop: spacing.lg,
      padding: spacing.sm,
    },
    linkText: {
      color: colors.darkPurple,
      fontSize: fs.md,
      textDecorationLine: 'underline',
      fontWeight: '600',
    },
  });
}
