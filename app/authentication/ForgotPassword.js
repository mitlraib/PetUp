import React, { useMemo, useState } from 'react';
import { View, StatusBar, Platform, Pressable } from 'react-native';
import { StyleSheet, Text, TextInput } from '@/src/i18n/ui';
import { Alert } from '@/src/utils/crossPlatformAlert';
import { useRouter } from 'expo-router';
import axios from 'axios';

import { colors } from '@/src/utils/colors';
import { buildScaledFontSizes, spacing, radii } from '@/src/utils/sizes';
import { useTypography } from '@/src/context/TypographyContext';
import { getHostedApiBaseUrl } from '@/constants/Network';
import { getPasswordResetAlert } from '@/src/utils/apiError';
import { isHebrew } from '@/src/i18n';

export default function ForgotPassword() {
  const hebrew = isHebrew();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();
  const { textScale } = useTypography();
  const styles = useMemo(() => createStyles(textScale), [textScale]);

  const handleSubmit = async () => {
    const trimmed = email.trim();
    if (!trimmed.includes('@')) {
      Alert.alert(
        hebrew ? 'אימייל לא תקין' : 'Invalid email',
        hebrew ? 'נא להזין כתובת אימייל תקינה.' : 'Please enter a valid email address.'
      );
      return;
    }

    try {
      setSubmitting(true);
      await axios.post(
        `${getHostedApiBaseUrl()}/api/users/forgot-password`,
        { email: trimmed },
        // Render free tier cold-starts can exceed 20s before SMTP finishes.
        { timeout: 60000 }
      );
      Alert.alert(
        hebrew ? 'נשלח קוד לאימייל' : 'Code sent',
        hebrew
          ? 'אם האימייל זהה לזה שאיתו נרשמתם — נשלח אליו קוד בן 6 ספרות.\n\nבדקו גם בתיקיית ספאם / דואר זבל.\nאם לא מגיע — ודאו שהאימייל נכון או צרו קשר דרך "צור קשר".'
          : 'If this is your registration email, a 6-digit code was sent.\n\nCheck spam. If nothing arrives, verify the email or contact support.',
        [
          {
            text: hebrew ? 'המשך' : 'Continue',
            onPress: () =>
              router.push({
                pathname: '/authentication/ResetPassword',
                params: { email: trimmed },
              }),
          },
        ]
      );
    } catch (error) {
      const alert = getPasswordResetAlert(error, hebrew)
      Alert.alert(alert.title, alert.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <Pressable onPress={() => router.back()} style={styles.backBtn}>
        <Text style={styles.backText}>{hebrew ? '← חזרה' : '← Back'}</Text>
      </Pressable>

      <Text style={styles.title}>
        {hebrew ? 'שכחתי סיסמה' : 'Forgot password'}
      </Text>
      <Text style={styles.subtitle}>
        {hebrew
          ? 'הזינו את האימייל שאיתו נרשמתם. נשלח אליכם קוד לאיפוס הסיסמה.'
          : 'Enter the email you registered with. We will send a reset code.'}
      </Text>

      <TextInput
        style={[styles.textInput, { textAlign: hebrew ? 'right' : 'left' }]}
        value={email}
        onChangeText={setEmail}
        placeholder={hebrew ? 'אימייל:' : 'Email:'}
        placeholderTextColor={colors.inputPlaceholder}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />

      <Pressable
        onPress={handleSubmit}
        disabled={submitting}
        style={[styles.button, submitting && { opacity: 0.65 }]}
      >
        <Text style={styles.buttonText}>
          {submitting
            ? (hebrew ? 'שולח…' : 'Sending…')
            : (hebrew ? 'שליחת קוד' : 'Send code')}
        </Text>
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
      marginBottom: spacing.lg,
      color: colors.text,
    },
    button: {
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
  });
}
