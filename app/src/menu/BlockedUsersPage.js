import React, { useCallback, useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, View } from 'react-native';
import { StyleSheet, Text } from '@/src/i18n/ui';
import { Alert } from '@/src/utils/crossPlatformAlert';
import { useRouter } from 'expo-router';
import axios from 'axios';

import colors from '@/src/utils/colors';
import { radii } from '@/src/utils/sizes';
import { getApiBaseUrl } from '@/constants/Network';
import { useAuth } from '@/src/context/AuthContext';

export default function BlockedUsersPage() {
  const router = useRouter();
  const { token, setUser } = useAuth();
  const [isNavigate, setIsNavigate] = useState(false);
  const [blockedUsers, setBlockedUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const returnToSettings = useCallback(() => {
    if (isNavigate) return;
    try {
      setIsNavigate(true);
      router.replace('/src/menu/SettingsPage');
    } catch (error) {
      console.log(error);
    } finally {
      setTimeout(() => setIsNavigate(false), 500);
    }
  }, [isNavigate, router]);

  const fetchBlockedUsers = useCallback(async () => {
    if (!token) {
      setBlockedUsers([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const response = await axios.get(`${getApiBaseUrl()}/api/users/blocked-users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setBlockedUsers(Array.isArray(response.data?.data) ? response.data.data : []);
    } catch (error) {
      console.error(error);
      Alert.alert('לא הצלחנו לטעון את המשתמשים החסומים');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchBlockedUsers();
  }, [fetchBlockedUsers]);

  const unblockUser = async (userId) => {
    if (!token) return;

    try {
      const response = await axios.delete(`${getApiBaseUrl()}/api/users/block/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(response.data?.data);
      setBlockedUsers((current) => current.filter((item) => String(item._id) !== String(userId)));
      Alert.alert('החסימה הוסרה', 'אפשר שוב לראות וליצור קשר עם המשתמש.');
    } catch (error) {
      console.error(error);
      Alert.alert('לא הצלחנו להסיר את החסימה', error?.response?.data?.error || 'נסו שוב מאוחר יותר');
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Pressable onPress={returnToSettings} disabled={isNavigate}>
        <Text style={styles.back}>X חזור</Text>
      </Pressable>

      <Text style={styles.title}>משתמשים חסומים</Text>
      <Text style={styles.subtitle}>
        כאן אפשר לראות את כל המשתמשים שחסמת ולהסיר חסימה במידת הצורך.
      </Text>

      {loading ? <Text style={styles.emptyText}>טוען...</Text> : null}

      {!loading && blockedUsers.length === 0 ? (
        <Text style={styles.emptyText}>לא חסמת עדיין אף משתמש.</Text>
      ) : null}

      {blockedUsers.map((blockedUser) => (
        <View key={blockedUser._id} style={styles.card}>
          {blockedUser.image ? <Image source={{ uri: blockedUser.image }} style={styles.avatar} /> : null}
          <View style={styles.textWrap}>
            <Text style={styles.name}>
              {blockedUser.firstName} {blockedUser.lastName}
            </Text>
            <Text style={styles.email}>{blockedUser.email}</Text>
          </View>
          <Pressable onPress={() => unblockUser(blockedUser._id)} style={styles.unblockButton}>
            <Text style={styles.unblockText}>הסרת חסימה</Text>
          </Pressable>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.purpleIsh,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  back: {
    fontSize: 14,
    textAlign: 'right',
    color: colors.darkPurple,
    paddingTop: 70,
    width: '100%',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'right',
    writingDirection: 'rtl',
    color: colors.text,
    marginTop: 10,
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'right',
    writingDirection: 'rtl',
    color: colors.textMuted,
    marginTop: 8,
    marginBottom: 18,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
    color: colors.textMuted,
    marginTop: 24,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    padding: 12,
    marginBottom: 12,
    flexDirection: 'row-reverse',
    alignItems: 'center',
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    marginLeft: 10,
  },
  textWrap: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'right',
    writingDirection: 'rtl',
    color: colors.text,
  },
  email: {
    fontSize: 13,
    textAlign: 'right',
    color: colors.textMuted,
    marginTop: 4,
  },
  unblockButton: {
    backgroundColor: colors.darkPurple,
    borderRadius: radii.pill,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginRight: 8,
  },
  unblockText: {
    color: colors.white,
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '600',
  },
});
