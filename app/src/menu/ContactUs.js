import { View, Text, TextInput, StyleSheet, Pressable, Alert, ActivityIndicator } from 'react-native';
import { useAuth } from '@/src/context/AuthContext';
import { useRouter } from 'expo-router';
import React, { useState, useCallback } from 'react';
import axios from 'axios';
import { getApiBaseUrl } from '@/constants/Network';
import colors from '@/src/utils/colors';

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
      {user ? (
        <Text style={styles.userHint}>
          {`שולח/ת: ${user.firstName} ${user.lastName} (${user.email})`}
        </Text>
      ) : null}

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
          <ActivityIndicator color={colors.darkBlue} />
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
  },
  userHint: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 12,
    paddingHorizontal: 20,
    color: '#333',
  },
  textInput: {
    fontSize: 16,
    padding: 20,
    margin: 40,
    borderColor: 'black',
    borderWidth: 2,
    minHeight: 140,
    zIndex: 1,
    backgroundColor: '#fff',
  },
  sendButton: {
    width: 120,
    height: 44,
    backgroundColor: colors.pinkIsh,
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    borderColor: colors.darkBlue,
    borderWidth: 1,
    borderRadius: 20,
    zIndex: 1,
  },
  sendButtonDisabled: {
    opacity: 0.7,
  },
  sendButtonText: {
    fontSize: 18,
    color: colors.darkBlue,
    textAlign: 'center',
  },
  X: {
    fontSize: 14,
    textAlign: 'left',
    color: colors.darkPurple,
    paddingTop: 10,
  },
});
