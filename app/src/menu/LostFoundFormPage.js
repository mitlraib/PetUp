import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View,
  Pressable,
  ScrollView,
  Image,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  Dimensions,
} from 'react-native';
import { StyleSheet, Text, TextInput } from '@/src/i18n/ui';
import { Alert } from '@/src/utils/crossPlatformAlert';
import { useRouter, useLocalSearchParams } from 'expo-router';
import axios from 'axios';
import * as ImagePicker from 'expo-image-picker';

import colors from '@/src/utils/colors';
import { radii } from '@/src/utils/sizes';
import { getApiBaseUrl } from '@/constants/Network';
import { uploadImageUri } from '@/src/utils/uploadServerImage';
import { useAuth } from '@/src/context/AuthContext';
import { getApiErrorMessage } from '@/src/utils/apiError';
import { getPhoneValidationError } from '@/src/utils/phoneValidation';

const SIZE_OPTIONS = [
  { id: 'small', label: 'קטן' },
  { id: 'medium', label: 'בינוני' },
  { id: 'large', label: 'גדול' },
];

export default function LostFoundFormPage() {
  const router = useRouter();
  const { token, user } = useAuth();
  const params = useLocalSearchParams();
  const type = Array.isArray(params.type) ? params.type[0] : params.type;

  const [dogName, setDogName] = useState('');
  const [breed, setBreed] = useState('');
  const [size, setSize] = useState('medium');
  const [age, setAge] = useState('');
  const [ageUnit, setAgeUnit] = useState('years');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactTel, setContactTel] = useState('');
  const [contactTelError, setContactTelError] = useState('');
  const [imageUri, setImageUri] = useState(null);
  const [saving, setSaving] = useState(false);
  const scrollRef = useRef(null);
  const scrollYRef = useRef(0);
  const keyboardHeightRef = useRef(0);
  const locationRef = useRef(null);
  const descriptionRef = useRef(null);
  const contactNameRef = useRef(null);
  const contactTelRef = useRef(null);

  const isLost = type === 'lost';

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSub = Keyboard.addListener(showEvent, (e) => {
      keyboardHeightRef.current = e.endCoordinates.height;
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      keyboardHeightRef.current = 0;
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const scrollInputIntoView = useCallback((inputRef) => {
    const scrollField = () => {
      inputRef.current?.measureInWindow((_x, windowY, _w, height) => {
        const keyboardHeight = keyboardHeightRef.current || (Platform.OS === 'ios' ? 320 : 280);
        const windowHeight = Dimensions.get('window').height;
        const inputBottom = windowY + height;
        const visibleBottom = windowHeight - keyboardHeight;
        const overlap = inputBottom - visibleBottom + 24;
        if (overlap > 0) {
          scrollRef.current?.scrollTo({
            y: scrollYRef.current + overlap,
            animated: true,
          });
        }
      });
    };

    setTimeout(scrollField, Platform.OS === 'ios' ? 80 : 120);
    setTimeout(scrollField, Platform.OS === 'ios' ? 320 : 280);
  }, []);

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('אין הרשאה', 'יש לאשר גישה לגלריה.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.85,
    });
    if (!result.canceled) setImageUri(result.assets[0].uri);
  };

  const submit = async () => {
    if (!user || !token) {
      Alert.alert('יש להתחבר', 'כדי לפרסם מודעה יש להתחבר לחשבון.');
      return;
    }
    if (!dogName.trim() || !location.trim() || !contactName.trim() || !contactTel.trim()) {
      Alert.alert('חסר מידע', 'נא למלא שם כלב, מיקום ופרטי קשר.');
      return;
    }
    const phoneError = getPhoneValidationError(contactTel);
    if (phoneError) {
      setContactTelError(phoneError);
      Alert.alert('מספר טלפון לא תקין', phoneError);
      return;
    }
    try {
      setSaving(true);
      const payload = {
        type: isLost ? 'lost' : 'found',
        dogName: dogName.trim(),
        breed: breed.trim(),
        size,
        age: age ? Number(age) : undefined,
        ageUnit,
        location: location.trim(),
        description: description.trim(),
        contactName: contactName.trim(),
        contactTel: contactTel.trim(),
      };
      if (imageUri) {
        payload.image = await uploadImageUri(imageUri, `lost-found-${Date.now()}.jpg`);
      }
      const response = await axios.post(`${getApiBaseUrl()}/api/lost-found`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const post = response.data?.data;
      if (!post?._id) {
        throw new Error('השרת לא החזיר מודעה חדשה');
      }
      Alert.alert('פורסם', 'המודעה עלתה בהצלחה.');
      router.replace({
        pathname: '/src/menu/LostFoundPosterPage',
        params: { postId: String(post._id) },
      });
    } catch (e) {
      Alert.alert('שגיאה', getApiErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
    >
      <ScrollView
        ref={scrollRef}
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
        onScroll={(e) => {
          scrollYRef.current = e.nativeEvent.contentOffset.y;
        }}
        scrollEventThrottle={16}
      >
        <Pressable onPress={() => router.back()}>
          <Text style={styles.back}>X חזור</Text>
        </Pressable>

        <Text style={styles.title}>{isLost ? 'פרסום כלב אבוד' : 'פרסום כלב שנמצא'}</Text>

        <Pressable onPress={pickImage} style={styles.imageBtn}>
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.image} />
          ) : (
            <Text style={styles.imageBtnText}>הוספת תמונה</Text>
          )}
        </Pressable>

        <TextInput style={styles.input} placeholder="שם הכלב" value={dogName} onChangeText={setDogName} textAlign="right" />
        <TextInput style={styles.input} placeholder="גזע" value={breed} onChangeText={setBreed} textAlign="right" />
        <View style={styles.row}>
          {SIZE_OPTIONS.map((opt) => (
            <Pressable key={opt.id} onPress={() => setSize(opt.id)} style={[styles.chip, size === opt.id && styles.chipActive]}>
              <Text>{opt.label}</Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.row}>
          <TextInput style={[styles.input, { flex: 1 }]} placeholder="גיל" value={age} onChangeText={setAge} keyboardType="numeric" textAlign="right" />
          <Pressable onPress={() => setAgeUnit('months')} style={[styles.chip, ageUnit === 'months' && styles.chipActive]}>
            <Text>חודשים</Text>
          </Pressable>
          <Pressable onPress={() => setAgeUnit('years')} style={[styles.chip, ageUnit === 'years' && styles.chipActive]}>
            <Text>שנים</Text>
          </Pressable>
        </View>
        <TextInput
          ref={locationRef}
          style={styles.input}
          placeholder="מיקום (עיר / שכונה)"
          value={location}
          onChangeText={setLocation}
          onFocus={() => scrollInputIntoView(locationRef)}
          textAlign="right"
        />
        <TextInput
          ref={descriptionRef}
          style={[styles.input, styles.area]}
          placeholder="תיאור (צבע, סימנים מיוחדים...)"
          value={description}
          onChangeText={setDescription}
          onFocus={() => scrollInputIntoView(descriptionRef)}
          multiline
          textAlignVertical="top"
          textAlign="right"
        />
        <TextInput
          ref={contactNameRef}
          style={styles.input}
          placeholder="שם איש קשר"
          value={contactName}
          onChangeText={setContactName}
          onFocus={() => scrollInputIntoView(contactNameRef)}
          textAlign="right"
        />
        <TextInput
          ref={contactTelRef}
          style={[styles.input, contactTelError ? styles.inputError : null]}
          placeholder={'טלפון ‏(9–13 ספרות)‏'}
          value={contactTel}
          onChangeText={(text) => {
            setContactTel(text);
            if (contactTelError) setContactTelError('');
          }}
          onFocus={() => scrollInputIntoView(contactTelRef)}
          keyboardType="phone-pad"
          textAlign="right"
          maxLength={16}
        />
        {contactTelError ? <Text style={styles.errorText}>{contactTelError}</Text> : null}

        <Pressable onPress={submit} style={styles.submitBtn} disabled={saving}>
          <Text style={styles.submitText}>{saving ? 'מפרסם...' : 'פרסום מודעה'}</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, backgroundColor: colors.purpleIsh },
  content: { padding: 16, paddingBottom: 320 },
  back: { fontSize: 14, textAlign: 'right', color: colors.darkPurple, paddingTop: 60 },
  title: { fontSize: 22, fontWeight: 'bold', textAlign: 'right', marginVertical: 12, color: colors.text },
  imageBtn: { alignSelf: 'center', marginBottom: 16, width: '100%', height: 180, backgroundColor: colors.surface, borderRadius: radii.lg, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: colors.cardBorder },
  image: { width: '100%', height: 180, borderRadius: radii.lg },
  imageBtnText: { color: colors.darkPurple },
  input: { backgroundColor: colors.surfaceMuted, borderWidth: 1, borderColor: colors.darkPurple, borderRadius: radii.lg, padding: 12, marginBottom: 10, fontSize: 16, color: colors.text },
  inputError: { borderColor: '#c62828' },
  errorText: { color: '#c62828', textAlign: 'right', marginTop: -6, marginBottom: 10, fontSize: 14 },
  area: { minHeight: 80 },
  row: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  chip: { paddingVertical: 10, paddingHorizontal: 14, backgroundColor: colors.surface, borderRadius: radii.pill, borderWidth: 1, borderColor: colors.cardBorder },
  chipActive: { backgroundColor: colors.pinkIsh, borderColor: colors.darkPurple },
  submitBtn: { backgroundColor: colors.darkPurple, borderRadius: radii.pill, padding: 14, marginTop: 8 },
  submitText: { textAlign: 'center', fontSize: 16, fontWeight: '600', color: colors.white },
});
