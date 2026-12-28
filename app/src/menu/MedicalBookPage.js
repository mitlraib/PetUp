import React, { useCallback, useEffect, useState } from 'react';
import { View, Pressable, ScrollView, Image, ActivityIndicator } from 'react-native';
import { StyleSheet, Text, TextInput } from '@/src/i18n/ui';
import { Alert } from '@/src/utils/crossPlatformAlert';
import { useRouter, useLocalSearchParams } from 'expo-router';
import axios from 'axios';
import * as ImagePicker from 'expo-image-picker';

import colors from '@/src/utils/colors';
import { radii } from '@/src/utils/sizes';
import { getApiBaseUrl } from '@/constants/Network';
import { uploadImageUri, displayImageUri } from '@/src/utils/uploadServerImage';
import { parseDateInput, formatDisplayDate } from '@/src/utils/parseDateInput';

const DOC_CATEGORIES = [
  { id: 'vaccination', label: 'חיסון' },
  { id: 'test', label: 'בדיקה' },
  { id: 'prescription', label: 'מרשם' },
  { id: 'other', label: 'אחר' },
];

export default function MedicalBookPage() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const dogId = Array.isArray(params.dogId) ? params.dogId[0] : params.dogId;

  const [dog, setDog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [vacName, setVacName] = useState('');
  const [vacDate, setVacDate] = useState('');
  const [vacNotes, setVacNotes] = useState('');
  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] = useState('other');

  const loadDog = useCallback(async () => {
    if (!dogId) return;
    try {
      setLoading(true);
      const response = await axios.get(`${getApiBaseUrl()}/api/pet/my-dogs`);
      const list = Array.isArray(response.data?.data) ? response.data.data : [];
      const found = list.find((d) => String(d._id) === String(dogId));
      setDog(found || null);
    } catch (e) {
      Alert.alert('שגיאה', 'לא הצלחנו לטעון את ספר הרפואה');
    } finally {
      setLoading(false);
    }
  }, [dogId]);

  useEffect(() => {
    loadDog();
  }, [loadDog]);

  const addVaccination = async () => {
    if (!vacName.trim() || !vacDate.trim()) {
      Alert.alert('חסר מידע', 'נא למלא שם חיסון ותאריך.');
      return;
    }
    const parsedDate = parseDateInput(vacDate);
    if (!parsedDate) {
      Alert.alert('תאריך לא תקין', 'נא להזין תאריך בפורמט DD/MM/YYYY או YYYY-MM-DD.');
      return;
    }
    try {
      const response = await axios.post(`${getApiBaseUrl()}/api/pet/dog/${dogId}/vaccination`, {
        name: vacName.trim(),
        date: parsedDate.toISOString(),
        notes: vacNotes.trim(),
      });
      setDog(response.data.data);
      setVacName('');
      setVacDate('');
      setVacNotes('');
    } catch (e) {
      Alert.alert('שגיאה', e?.response?.data?.error || 'לא הצלחנו להוסיף חיסון');
    }
  };

  const addDocument = async () => {
    if (!docTitle.trim()) {
      Alert.alert('חסר כותרת', 'נא לתת שם למסמך.');
      return;
    }
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('אין הרשאה', 'יש לאשר גישה לגלריה.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.85,
    });
    if (result.canceled) return;

    try {
      const fileUrl = await uploadImageUri(result.assets[0].uri, `medical-${Date.now()}.jpg`);
      const response = await axios.post(`${getApiBaseUrl()}/api/pet/dog/${dogId}/document`, {
        title: docTitle.trim(),
        fileUrl,
        category: docCategory,
      });
      setDog(response.data.data);
      setDocTitle('');
    } catch (e) {
      Alert.alert('שגיאה', e?.message || 'לא הצלחנו להעלות מסמך');
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.darkPurple} />
      </View>
    );
  }

  if (!dog) {
    return (
      <View style={styles.center}>
        <Text>לא נמצא פרופיל כלב.</Text>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.link}>חזרה</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Pressable onPress={() => router.back()}>
        <Text style={styles.back}>X חזור</Text>
      </Pressable>

      <Text style={styles.title}>ספר רפואה — {dog.name}</Text>

      <Text style={styles.sectionTitle}>פנקס חיסונים דיגיטלי</Text>
      {(dog.vaccinations || []).map((vac) => (
        <View key={vac._id} style={styles.card}>
          <Text style={styles.cardTitle}>{vac.name}</Text>
          <Text style={styles.cardText}>תאריך: {formatDisplayDate(vac.date)}</Text>
          {vac.notes ? <Text style={styles.cardText}>{vac.notes}</Text> : null}
        </View>
      ))}

      <TextInput style={styles.input} placeholder="שם החיסון" value={vacName} onChangeText={setVacName} textAlign="right" />
      <TextInput style={styles.input} placeholder="תאריך (DD/MM/YYYY)" value={vacDate} onChangeText={setVacDate} textAlign="right" keyboardType="numbers-and-punctuation" />
      <TextInput style={styles.input} placeholder="הערות" value={vacNotes} onChangeText={setVacNotes} textAlign="right" />
      <Pressable onPress={addVaccination} style={styles.btn}>
        <Text style={styles.btnText}>הוספת חיסון</Text>
      </Pressable>

      <Text style={styles.sectionTitle}>מסמכים רפואיים (תמונות)</Text>
      {(dog.documents || []).map((doc) => (
        <View key={doc._id} style={styles.card}>
          <Text style={styles.cardTitle}>{doc.title}</Text>
          <Text style={styles.cardText}>
            {DOC_CATEGORIES.find((c) => c.id === doc.category)?.label || 'אחר'}
          </Text>
          <Image source={{ uri: displayImageUri(doc.fileUrl) }} style={styles.docImage} />
        </View>
      ))}

      <TextInput style={styles.input} placeholder="כותרת המסמך" value={docTitle} onChangeText={setDocTitle} textAlign="right" />
      <View style={styles.row}>
        {DOC_CATEGORIES.map((cat) => (
          <Pressable
            key={cat.id}
            onPress={() => setDocCategory(cat.id)}
            style={[styles.chip, docCategory === cat.id && styles.chipActive]}
          >
            <Text style={styles.chipText}>{cat.label}</Text>
          </Pressable>
        ))}
      </View>
      <Pressable onPress={addDocument} style={styles.btn}>
        <Text style={styles.btnText}>העלאת תמונת מסמך</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.purpleIsh },
  content: { padding: 16, paddingBottom: 40 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.purpleIsh },
  back: { fontSize: 14, textAlign: 'right', color: colors.darkPurple, paddingTop: 60 },
  title: { fontSize: 22, fontWeight: 'bold', textAlign: 'right', marginVertical: 12, color: colors.text },
  sectionTitle: { fontSize: 18, fontWeight: '600', textAlign: 'right', marginTop: 16, marginBottom: 8, color: colors.text },
  card: { backgroundColor: colors.surface, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.cardBorder, padding: 12, marginBottom: 8 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', textAlign: 'right', color: colors.text },
  cardText: { fontSize: 14, textAlign: 'right', marginTop: 4, color: colors.textMuted },
  docImage: { width: '100%', height: 180, borderRadius: radii.md, marginTop: 8 },
  input: { backgroundColor: colors.surfaceMuted, borderWidth: 1, borderColor: colors.cardBorder, borderRadius: radii.lg, padding: 12, marginBottom: 8, fontSize: 16, color: colors.text },
  btn: { backgroundColor: colors.darkPurple, borderRadius: radii.pill, padding: 12, marginBottom: 8 },
  btnText: { textAlign: 'center', fontWeight: '600', color: colors.white },
  row: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  chip: { padding: 8, backgroundColor: colors.surface, borderRadius: radii.pill, borderWidth: 1, borderColor: colors.cardBorder },
  chipActive: { backgroundColor: colors.pinkIsh, borderColor: colors.darkPurple },
  chipText: { fontSize: 13, color: colors.text },
  link: { color: colors.darkPurple, marginTop: 12 },
});
