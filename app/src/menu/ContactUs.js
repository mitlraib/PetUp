import { View, Pressable, ActivityIndicator } from 'react-native';
import { StyleSheet, Text, TextInput } from '@/src/i18n/ui';
import { Alert } from '@/src/utils/crossPlatformAlert';
import { useAuth } from '@/src/context/AuthContext';
import { useRouter } from 'expo-router';
import React, { useState, useCallback } from 'react';
import axios from 'axios';
import { getApiBaseUrl } from '@/constants/Network';
import colors from '@/src/utils/colors';
import { radii } from '@/src/utils/sizes';

export default function ContactUs() {
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const { user, token } = useAuth();
  const router = useRouter();
  const [isNavigate, setIsNavigate] = useState(false);

  const returnToMainPage = useCallback(() => {
    if (isNavigate) return;
    try {
      setIsNavigate(true);
      router.replace('/swipepage/SwipePage');
      router.push({
        pathname: '/swipepage/SwipePage',
        params: { reset: true },
      });
    } catch (error) {
      console.log(error);
    } finally {
      setTimeout(() => setIsNavigate(false), 500);
    }
  }, [isNavigate, router]);

  const sendMessage = async () => {
    const trimmed = message.trim();
    if (trimmed.length < 3) {
      Alert.alert('נא למלא הודעה לפני השליחה.');
      return;
    }
    if (!user || !token) {
      Alert.alert('נדרשת התחברות', 'יש להתחבר כדי לשלוח פנייה.');
      return;
    }

    try {
      setSending(true);
      await axios.post(
        `${getApiBaseUrl()}/api/users/contact`,
        { message: trimmed },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage('');
      Alert.alert('נשלח בהצלחה', 'הפנייה נשלחה. נחזור אליכם בהקדם.');
    } catch (error) {
      const serverMessage = error?.response?.data?.error;
      const friendlyMessage =
        serverMessage === 'Unauthorized, token required' || serverMessage === 'Unauthorized'
          ? 'יש להתחבר מחדש ולנסות שוב.'
          : serverMessage || 'נסו שוב מאוחר יותר.';
      Alert.alert('לא הצלחנו לשלוח', friendlyMessage);
    } finally {
      setSending(false);
    }
  };

  return (
    <View style={styles.container}>
      <Pressable onPress={returnToMainPage} disabled={isNavigate}>
        <Text style={styles.X}>X חזור</Text>
      </Pressable>

      <Text style={styles.header}>צור קשר:</Text>

      <TextInput
        placeholder="כתבו כאן את ההודעה..."
        value={message}
        onChangeText={setMessage}
        style={styles.textInput}
        multiline
        textAlignVertical="top"
        editable={!sending}
      />

      <Pressable
        onPress={sendMessage}
        style={[styles.sendButton, sending && styles.sendButtonDisabled]}
        disabled={sending}
      >
        {sending ? (
          <ActivityIndicator color={colors.white} />
        ) : (
          <Text style={styles.sendButtonText}>שלח</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
    backgroundColor: colors.purpleIsh,
  },
  header: {
    fontSize: 22,
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 40,
    paddingHorizontal: 6,
    zIndex: 1,
    textAlign: 'center',
    color: colors.text,
  },
  textInput: {
    fontSize: 16,
    padding: 20,
    margin: 40,
    borderColor: colors.darkPurple,
    borderWidth: 1,
    minHeight: 140,
    zIndex: 1,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.lg,
    color: colors.text,
    textAlign: 'right',
  },
  sendButton: {
    width: 140,
    height: 48,
    backgroundColor: colors.darkPurple,
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: radii.pill,
    zIndex: 1,
  },
  sendButtonDisabled: {
    opacity: 0.7,
  },
  sendButtonText: {
    fontSize: 18,
    color: colors.white,
    textAlign: 'center',
    fontWeight: '600',
  },
  X: {
    fontSize: 14,
    textAlign: 'left',
    color: colors.darkPurple,
    paddingTop: 10,
  },
});
