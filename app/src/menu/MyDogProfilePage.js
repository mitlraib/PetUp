import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Image,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import axios from 'axios';
import * as ImagePicker from 'expo-image-picker';

import colors from '@/src/utils/colors';
import { getApiBaseUrl } from '@/constants/Network';
import { uploadImageUri, displayImageUri } from '@/src/utils/uploadServerImage';
import { parseDateInput, formatDisplayDate } from '@/src/utils/parseDateInput';
import ProfileImage from '../../../assets/images/ProfileImage.jpg';

const SIZE_OPTIONS = [
  { id: 'small', label: 'קטן' },
  { id: 'medium', label: 'בינוני' },
  { id: 'large', label: 'גדול' },
];

export default function MyDogProfilePage() {
  const router = useRouter();
  const [isNavigate, setIsNavigate] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dogs, setDogs] = useState([]);
  const [selectedId, setSelectedId] = useState(null);

  const [name, setName] = useState('');
  const [breed, setBreed] = useState('');
  const [weight, setWeight] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [age, setAge] = useState('');
  const [ageUnit, setAgeUnit] = useState('years');
  const [size, setSize] = useState('medium');
  const [medicalInfo, setMedicalInfo] = useState('');
  const [imageUri, setImageUri] = useState(null);
  const [localImage, setLocalImage] = useState(null);

  const returnToMainPage = useCallback(() => {
    if (isNavigate) return;
    setIsNavigate(true);
    router.replace('/swipepage/SwipePage');
    setTimeout(() => setIsNavigate(false), 500);
  }, [isNavigate, router]);

  const loadDogs = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${getApiBaseUrl()}/api/pet/my-dogs`);
      const list = Array.isArray(response.data?.data) ? response.data.data : [];
      setDogs(list);
      if (list.length > 0) {
        setSelectedId((prev) => {
          const existing = prev && list.find((d) => String(d._id) === String(prev));
          const id = existing ? existing._id : list[0]._id;
          const dog = list.find((d) => String(d._id) === String(id));
          if (dog) {
            setName(dog.name || '');
            setBreed(dog.breed || '');
            setWeight(dog.weight != null ? String(dog.weight) : '');
            setBirthDate(dog.birthDate ? formatDisplayDate(dog.birthDate) : '');
            setAge(dog.age != null ? String(dog.age) : '');
            setAgeUnit(dog.ageUnit || 'years');
            setSize(dog.size || 'medium');
            setMedicalInfo(dog.medicalInfo || '');
            setImageUri(displayImageUri(dog.image));
            setLocalImage(null);
          }
          return id;
        });
      }
    } catch (e) {
      Alert.alert('שגיאה', 'לא הצלחנו לטעון את פרופיל הכלב');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDogs();
  }, [loadDogs]);

  const resetForm = () => {
    setSelectedId(null);
    setName('');
    setBreed('');
    setWeight('');
    setBirthDate('');
    setAge('');
    setAgeUnit('years');
    setSize('medium');
    setMedicalInfo('');
    setImageUri(null);
    setLocalImage(null);
  };

  const selectDog = (dog) => {
    setSelectedId(dog._id);
    setName(dog.name || '');
    setBreed(dog.breed || '');
    setWeight(dog.weight != null ? String(dog.weight) : '');
    setBirthDate(dog.birthDate ? formatDisplayDate(dog.birthDate) : '');
    setAge(dog.age != null ? String(dog.age) : '');
    setAgeUnit(dog.ageUnit || 'years');
    setSize(dog.size || 'medium');
    setMedicalInfo(dog.medicalInfo || '');
    setImageUri(displayImageUri(dog.image));
    setLocalImage(null);
  };

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('אין הרשאה', 'יש לאשר גישה לגלריה.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled) {
      setLocalImage(result.assets[0].uri);
      setImageUri(result.assets[0].uri);
    }
  };

  const saveDog = async () => {
    if (!name.trim()) {
      Alert.alert('חסר שם', 'נא למלא שם כלב.');
      return;
    }
    try {
      setSaving(true);
      const parsedBirthDate = birthDate.trim() ? parseDateInput(birthDate) : null;
      if (birthDate.trim() && !parsedBirthDate) {
        Alert.alert('תאריך לא תקין', 'נא להזין תאריך לידה בפורמט DD/MM/YYYY או YYYY-MM-DD.');
        return;
      }
      const payload = {
        name: name.trim(),
        breed: breed.trim(),
        weight: weight ? Number(weight) : undefined,
        birthDate: parsedBirthDate ? parsedBirthDate.toISOString() : undefined,
        age: age ? Number(age) : undefined,
        ageUnit,
        size,
        medicalInfo: medicalInfo.trim(),
      };
      if (localImage) {
        payload.image = await uploadImageUri(localImage, `dog-${Date.now()}.jpg`);
      }
      let response;
      if (selectedId) {
        response = await axios.put(`${getApiBaseUrl()}/api/pet/dog/${selectedId}`, payload);
      } else {
        response = await axios.post(`${getApiBaseUrl()}/api/pet/dog`, payload);
      }
      if (!response.data?.data) throw new Error('שמירה נכשלה');
      Alert.alert('נשמר', 'פרופיל הכלב עודכן.');
      await loadDogs();
      selectDog(response.data.data);
    } catch (e) {
      Alert.alert('שגיאה', e?.message || 'לא הצלחנו לשמור');
    } finally {
      setSaving(false);
    }
  };

  const openMedicalBook = () => {
    if (!selectedId) {
      Alert.alert('שמירה נדרשת', 'שמרו את פרופיל הכלב לפני מעבר לספר הרפואי.');
      return;
    }
    router.push({ pathname: '/src/menu/MedicalBookPage', params: { dogId: String(selectedId) } });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Pressable onPress={returnToMainPage} disabled={isNavigate}>
        <Text style={styles.back}>X חזור</Text>
      </Pressable>

      <Text style={styles.title}>פרופיל הכלב שלי</Text>
      <Text style={styles.subtitle}>כרטיס אישי עם פרטים בסיסיים ומידע רפואי.</Text>

      {loading ? <ActivityIndicator style={{ marginTop: 24 }} color={colors.darkPurple} /> : null}

      {dogs.length > 1 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dogTabs}>
          {dogs.map((dog) => (
            <Pressable
              key={dog._id}
              onPress={() => selectDog(dog)}
              style={[styles.dogTab, selectedId === dog._id && styles.dogTabActive]}
            >
              <Text style={styles.dogTabText}>{dog.name}</Text>
            </Pressable>
          ))}
          <Pressable onPress={resetForm} style={styles.dogTab}>
            <Text style={styles.dogTabText}>+ חדש</Text>
          </Pressable>
        </ScrollView>
      ) : null}

      <Pressable onPress={pickImage} style={styles.imageWrap}>
        <Image source={imageUri ? { uri: imageUri } : ProfileImage} style={styles.image} />
        <Text style={styles.imageHint}>לחצו לבחירת תמונה</Text>
      </Pressable>

      <TextInput style={styles.input} placeholder="שם הכלב" value={name} onChangeText={setName} textAlign="right" />
      <TextInput style={styles.input} placeholder="גזע" value={breed} onChangeText={setBreed} textAlign="right" />
      <TextInput style={styles.input} placeholder="משקל (ק״ג)" value={weight} onChangeText={setWeight} keyboardType="numeric" textAlign="right" />
      <TextInput style={styles.input} placeholder="תאריך לידה (DD/MM/YYYY)" value={birthDate} onChangeText={setBirthDate} textAlign="right" keyboardType="numbers-and-punctuation" />
      <View style={styles.row}>
        <TextInput style={[styles.input, { flex: 1 }]} placeholder="גיל" value={age} onChangeText={setAge} keyboardType="numeric" textAlign="right" />
        <Pressable onPress={() => setAgeUnit('months')} style={[styles.unitBtn, ageUnit === 'months' && styles.unitBtnActive]}>
          <Text>חודשים</Text>
        </Pressable>
        <Pressable onPress={() => setAgeUnit('years')} style={[styles.unitBtn, ageUnit === 'years' && styles.unitBtnActive]}>
          <Text>שנים</Text>
        </Pressable>
      </View>

      <Text style={styles.label}>גודל</Text>
      <View style={styles.row}>
        {SIZE_OPTIONS.map((opt) => (
          <Pressable key={opt.id} onPress={() => setSize(opt.id)} style={[styles.unitBtn, size === opt.id && styles.unitBtnActive]}>
            <Text>{opt.label}</Text>
          </Pressable>
        ))}
      </View>

      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="מידע רפואי בסיסי (אלרגיות, תרופות, מצבים כרוניים...)"
        value={medicalInfo}
        onChangeText={setMedicalInfo}
        multiline
        textAlignVertical="top"
        textAlign="right"
      />

      <Pressable onPress={saveDog} style={styles.primaryBtn} disabled={saving}>
        <Text style={styles.primaryBtnText}>{saving ? 'שומר...' : 'שמור פרופיל'}</Text>
      </Pressable>

      <Pressable onPress={openMedicalBook} style={styles.secondaryBtn}>
        <Text style={styles.secondaryBtnText}>ספר רפואה קטן</Text>
      </Pressable>

      {dogs.length <= 1 ? (
        <Pressable onPress={resetForm} style={styles.linkBtn}>
          <Text style={styles.linkBtnText}>הוספת כלב נוסף</Text>
        </Pressable>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.purpleIsh },
  content: { padding: 16, paddingBottom: 40 },
  back: { fontSize: 14, textAlign: 'right', color: colors.darkPurple, paddingTop: 60 },
  title: { fontSize: 22, fontWeight: 'bold', textAlign: 'right', marginTop: 12, color: '#111' },
  subtitle: { fontSize: 14, textAlign: 'right', color: '#333', marginBottom: 16, lineHeight: 20 },
  dogTabs: { marginBottom: 12 },
  dogTab: { padding: 10, marginLeft: 8, backgroundColor: '#fff', borderRadius: 10, borderWidth: 1, borderColor: '#ccc' },
  dogTabActive: { backgroundColor: colors.pinkIsh, borderColor: colors.darkPurple },
  dogTabText: { fontSize: 14 },
  imageWrap: { alignSelf: 'center', marginBottom: 16 },
  image: { width: 160, height: 160, borderRadius: 80 },
  imageHint: { textAlign: 'center', marginTop: 8, color: colors.darkPurple },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#bbb', borderRadius: 10, padding: 12, marginBottom: 10, fontSize: 16 },
  textArea: { minHeight: 90 },
  label: { textAlign: 'right', marginBottom: 8, fontWeight: '600' },
  row: { flexDirection: 'row-reverse', gap: 8, marginBottom: 10, alignItems: 'center' },
  unitBtn: { padding: 10, backgroundColor: '#fff', borderRadius: 8, borderWidth: 1, borderColor: '#ccc' },
  unitBtnActive: { backgroundColor: colors.pinkIsh, borderColor: colors.darkPurple },
  primaryBtn: { backgroundColor: colors.pinkIsh, borderRadius: 12, padding: 14, marginTop: 8, borderWidth: 1, borderColor: colors.darkPurple },
  primaryBtnText: { textAlign: 'center', fontSize: 16, fontWeight: '600', color: colors.darkBlue },
  secondaryBtn: { backgroundColor: '#fff', borderRadius: 12, padding: 14, marginTop: 10, borderWidth: 1, borderColor: colors.darkPurple },
  secondaryBtnText: { textAlign: 'center', fontSize: 16, color: colors.darkPurple },
  linkBtn: { marginTop: 16 },
  linkBtnText: { textAlign: 'center', color: colors.darkPurple, textDecorationLine: 'underline' },
});
