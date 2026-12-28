import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { StyleSheet, Text, TextInput } from '@/src/i18n/ui';
import { Alert } from '@/src/utils/crossPlatformAlert';
import { useRouter } from 'expo-router';
import axios from 'axios';

import colors from '@/src/utils/colors';
import { radii } from '@/src/utils/sizes';
import { getApiBaseUrl } from '@/constants/Network';
import { useAuth } from '@/src/context/AuthContext';

const STATUSES = ['open', 'reviewed', 'resolved'];

export default function ModerationReportsPage() {
  const router = useRouter();
  const { token } = useAuth();
  const [isNavigate, setIsNavigate] = useState(false);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);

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

  const fetchReports = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setAccessDenied(false);
      const response = await axios.get(`${getApiBaseUrl()}/api/users/reports`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const list = Array.isArray(response.data?.data) ? response.data.data : [];
      setReports(list.map((item) => ({ ...item, draftNotes: item.adminNotes || '' })));
    } catch (error) {
      if (error?.response?.status === 403) {
        setAccessDenied(true);
      } else {
        console.error(error);
        Alert.alert('לא הצלחנו לטעון דיווחים', error?.response?.data?.error || 'נסו שוב מאוחר יותר');
      }
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const updateDraftNotes = (reportId, value) => {
    setReports((current) =>
      current.map((report) =>
        String(report._id) === String(reportId) ? { ...report, draftNotes: value } : report
      )
    );
  };

  const updateReport = async (reportId, status) => {
    if (!token) return;
    const report = reports.find((item) => String(item._id) === String(reportId));

    try {
      const response = await axios.patch(
        `${getApiBaseUrl()}/api/users/reports/${reportId}`,
        {
          status,
          adminNotes: report?.draftNotes || '',
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const updated = response.data?.data;
      setReports((current) =>
        current.map((item) =>
          String(item._id) === String(reportId)
            ? { ...updated, draftNotes: updated?.adminNotes || '' }
            : item
        )
      );
      Alert.alert('הדיווח עודכן');
    } catch (error) {
      console.error(error);
      Alert.alert('לא הצלחנו לעדכן את הדיווח', error?.response?.data?.error || 'נסו שוב מאוחר יותר');
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Pressable onPress={returnToSettings} disabled={isNavigate}>
        <Text style={styles.back}>X חזור</Text>
      </Pressable>

      <Text style={styles.title}>מרכז דיווחים</Text>
      <Text style={styles.subtitle}>
        מסך זה מיועד למנהלים בלבד. ניתן לסקור דיווחים, לשנות סטטוס ולהוסיף הערות טיפול.
      </Text>

      {loading ? <Text style={styles.emptyText}>טוען דיווחים...</Text> : null}
      {!loading && accessDenied ? (
        <Text style={styles.emptyText}>
          לחשבון הזה אין הרשאת מנהל לדוחות.{'\n'}
          וודאו שהאימייל מופיע ב־ADMIN_EMAILS בשרת (מקומי או Render).
        </Text>
      ) : null}
      {!loading && !accessDenied && reports.length === 0 ? (
        <Text style={styles.emptyText}>אין כרגע דיווחים.</Text>
      ) : null}

      {!loading && !accessDenied
        ? reports.map((report) => (
            <View key={report._id} style={styles.card}>
              <Text style={styles.label}>סיבה: {report.reason}</Text>
              <Text style={styles.text}>
                מדווח/ת: {report.reporter?.firstName || 'לא ידוע'} {report.reporter?.lastName || ''}
              </Text>
              {report.targetUser ? (
                <Text style={styles.text}>
                  משתמש מדווח: {report.targetUser?.firstName || 'לא ידוע'} {report.targetUser?.lastName || ''}
                </Text>
              ) : null}
              {report.message?.content ? (
                <Text style={styles.text}>תוכן הודעה: {report.message.content}</Text>
              ) : null}
              {report.details ? <Text style={styles.text}>פרטים: {report.details}</Text> : null}
              <Text style={styles.text}>סטטוס נוכחי: {report.status}</Text>
              {report.reviewedBy ? (
                <Text style={styles.text}>
                  טופל על ידי: {report.reviewedBy?.firstName || ''} {report.reviewedBy?.lastName || ''}
                </Text>
              ) : null}

              <TextInput
                value={report.draftNotes || ''}
                onChangeText={(value) => updateDraftNotes(report._id, value)}
                placeholder="הערות מנהל"
                style={styles.input}
                multiline
              />

              <View style={styles.row}>
                {STATUSES.map((status) => (
                  <Pressable
                    key={status}
                    onPress={() => updateReport(report._id, status)}
                    style={[
                      styles.statusButton,
                      report.status === status && styles.statusButtonActive,
                    ]}
                  >
                    <Text style={styles.statusButtonText}>{status}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ))
        : null}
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
    padding: 14,
    marginBottom: 12,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'right',
    writingDirection: 'rtl',
    color: colors.text,
    marginBottom: 6,
  },
  text: {
    fontSize: 14,
    textAlign: 'right',
    writingDirection: 'rtl',
    color: colors.text,
    marginBottom: 4,
    lineHeight: 20,
  },
  input: {
    marginTop: 10,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceMuted,
    minHeight: 70,
    textAlign: 'right',
    writingDirection: 'rtl',
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: colors.text,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    gap: 8,
  },
  statusButton: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: radii.pill,
    paddingVertical: 10,
  },
  statusButtonActive: {
    backgroundColor: colors.pinkIsh,
    borderColor: colors.darkPurple,
  },
  statusButtonText: {
    textAlign: 'center',
    color: colors.darkPurple,
    fontSize: 13,
    fontWeight: '600',
  },
});
