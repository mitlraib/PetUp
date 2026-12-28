import {
  View,
  Image,
  StatusBar,
  Platform,
  Pressable,
  TouchableOpacity,
  ScrollView,
  ImageBackground,
} from 'react-native';
import { StyleSheet, Text, TextInput } from '@/src/i18n/ui';
import { t } from '@/src/i18n';
import { Alert } from '@/src/utils/crossPlatformAlert';
import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';

import { useAuth } from '@/src/context/AuthContext'
import ProfileImage from '../../../../assets/images/logo.png'; 
import { getApiBaseUrl, resolveApiAssetUrl } from '@/constants/Network';
import colors from '@/src/utils/colors';
import ProfileImageCropModal from '@/src/components/ProfileImageCropModal';
import { radii } from '@/src/utils/sizes';

function profileImageUri(rawUrl) {
  if (!rawUrl || String(rawUrl).trim() === '') return null;
  // Ignore legacy remote placeholder avatar — treat as "no photo"
  if (String(rawUrl).includes('pngegg.com') || String(rawUrl).includes('user-avatars')) {
    return null;
  }
  if (rawUrl.startsWith('file://') || rawUrl.startsWith('content://')) return rawUrl;
  return resolveApiAssetUrl(rawUrl) || rawUrl;
}

export default function MyProfile() {
  const {user,setUser, logout,token} = useAuth()
  const router = useRouter();
  const [image, setImage] = useState(null);
  const [pickedImage,setPickedImage] = useState(false)
  const [savingImage, setSavingImage] = useState(false);
  const [updateFirstNameClicked, setUpdateFirstNameClicked] = useState(false);
  const [updateLastNameClicked, setUpdateLastNameClicked] = useState(false);
  const [updateEmailClicked, setUpdateEmailClicked] = useState(false);
  const [updateDescribeMeClicked, setUpdatereDescribeMeClicked] = useState(false);
  const [firstNameInput, setFirstNameInput] = useState('');
  const [lastNameInput, setLastNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [describeMeInput, setDescribeMeInput] = useState('');
  const [detailsClicked, setDetailsClicked] = useState(false);
  const [isNavigate,setIsNavigate]=useState(false)
  const [cropModalVisible, setCropModalVisible] = useState(false);
  const [pendingCropUri, setPendingCropUri] = useState(null);
  const [pendingCropSize, setPendingCropSize] = useState({ width: 0, height: 0 });


  const returnToMainPage = useCallback( () => {
    if (isNavigate) return
    try {
      setIsNavigate(true)
      router.replace('/swipepage/SwipePage');
      router.push({
        pathname: '/swipepage/SwipePage',
        params: {
          reset:true
        }
      })
    } catch (error) {
      console.log(error)
    } finally {
      setTimeout(() => {
        setIsNavigate(false)
      },500)
    }
     
 
    
  },[isNavigate])


  useEffect(() => {
    if (!user) {
      router.navigate('authentication/Login');
    } else {
      setImage(profileImageUri(user.image));
      setPickedImage(false);
    }
  },[user])

  const hasCustomProfileImage = Boolean(image);


  const uploadProfileImage = async (localUri) => {
    const formData = new FormData();
    const fileName = localUri.split('/').pop() || `profile-${user._id}.jpg`;
    const ext = fileName.includes('.') ? fileName.split('.').pop().toLowerCase() : 'jpg';
    const mimeType = ext === 'png' ? 'image/png' : 'image/jpeg';
    formData.append('file', {
      uri: localUri,
      name: fileName,
      type: mimeType,
    });

    const uploadRes = await axios.post(`${getApiBaseUrl()}/api/upload`, formData, {
      timeout: 30000,
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    const imageUrl = resolveApiAssetUrl(uploadRes?.data?.data);
    if (!imageUrl) {
      throw new Error('העלאת התמונה נכשלה');
    }
    return imageUrl;
  };

  const saveProfileImage = async (localUri) => {
    try {
      setSavingImage(true);
      const imageUrl = await uploadProfileImage(localUri);
      const response = await axios.put(`${getApiBaseUrl()}/api/users/updateDetails`, { image: imageUrl });
      if (response.data?.error || !response.data?.data) {
        throw new Error(response.data?.error || 'שמירת התמונה נכשלה');
      }
      setUser(response.data.data);
      setImage(profileImageUri(imageUrl));
      setPickedImage(false);
    } catch (e) {
      Alert.alert('שגיאה', e?.message || 'לא הצלחנו לשמור את התמונה');
    } finally {
      setSavingImage(false);
    }
  };

  const removeProfileImage = () => {
    if (savingImage || !image) return;

    Alert.alert(
      'הסרת תמונת פרופיל',
      'להסיר את התמונה ולחזור לברירת המחדל?',
      [
        { text: 'ביטול', style: 'cancel' },
        {
          text: 'הסר',
          style: 'destructive',
          onPress: async () => {
            try {
              setSavingImage(true);
              const response = await axios.put(
                `${getApiBaseUrl()}/api/users/updateDetails`,
                { image: '' }
              );
              if (response.data?.error || !response.data?.data) {
                throw new Error(response.data?.error || 'הסרת התמונה נכשלה');
              }
              setUser({ ...response.data.data, image: '' });
              setImage(null);
              setPickedImage(false);
            } catch (e) {
              Alert.alert('שגיאה', e?.message || 'לא הצלחנו להסיר את התמונה');
            } finally {
              setSavingImage(false);
            }
          },
        },
      ]
    );
  };

  const updateData = async () => {
    const fields = {};
    if (emailInput) {
      fields.email = emailInput;
    }
    if (firstNameInput) {
      fields.firstName = firstNameInput;
    }
    if (lastNameInput) {
      fields.lastName = lastNameInput;
    }

    if (describeMeInput) {
      fields.aboutYou = describeMeInput;
    }
    if (pickedImage && image) {
      try {
        fields.image = await uploadProfileImage(image);
      } catch (e) {
        Alert.alert('שגיאה', e?.message || 'העלאת התמונה נכשלה');
        return;
      }
    }
    if (Object.keys(fields).length === 0) {
      Alert.alert('אין שינויים לשמירה');
      return;
    }
    try {
      const response = await axios.put(`${getApiBaseUrl()}/api/users/updateDetails`, fields);
      if (response.data?.error || !response.data?.data) {
        throw new Error(response.data?.error || 'עדכון הפרטים נכשל');
      }
      const userAfterUpdate = response.data.data;
      setUser(userAfterUpdate);
      setImage(profileImageUri(userAfterUpdate.image));
      setPickedImage(false);
      setFirstNameInput('');
      setLastNameInput('');
      setEmailInput('');
      setDescribeMeInput('');
      Alert.alert('הפרטים עודכנו בהצלחה');
    } catch (e) {
      Alert.alert('שגיאה', e?.message || 'לא הצלחנו לשמור');
    }
  };
  

  

    const whenProfileImage = async () => {
      if (savingImage) return;

      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('אין הרשאה', 'יש לאשר גישה לגלריה כדי לבחור תמונה.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 1,
      });

      if (!result.canceled) {
        const asset = result.assets[0];
        setPendingCropUri(asset.uri);
        setPendingCropSize({
          width: asset.width ?? 0,
          height: asset.height ?? 0,
        });
        setCropModalVisible(true);
      }
    };

    const handleCropCancel = () => {
      setCropModalVisible(false);
      setPendingCropUri(null);
      setPendingCropSize({ width: 0, height: 0 });
    };

    const handleCropComplete = async (uri) => {
      setCropModalVisible(false);
      setPendingCropUri(null);
      setPendingCropSize({ width: 0, height: 0 });
      setImage(uri);
      setPickedImage(true);
      await saveProfileImage(uri);
    };
  

    const myPublishedDogs = () => {
      router.push('/src/menu/myProfile/PublishedDogs');
  }
  

  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
       < Pressable
          onPress={returnToMainPage}  disabled={isNavigate}>
          <Text style={styles.X} > X חזור </Text>
        </Pressable>
          
          <Pressable onPress={whenProfileImage} style={styles.profileImageWrap} disabled={savingImage}>
          <Image
            source={image ? { uri: image } : ProfileImage}
            style={[styles.profileImage, !image && styles.profileImageLogo]}
            resizeMode={image ? 'cover' : 'contain'}
          />
      </Pressable>
          {savingImage ? (
            <Text style={styles.savingImageText}>שומר תמונה...</Text>
          ) : null}
          {hasCustomProfileImage && !savingImage ? (
            <Pressable onPress={removeProfileImage} style={styles.removePhotoBtn} hitSlop={8}>
              <Text style={styles.removePhotoText}>הסר תמונה / חזרה לברירת מחדל</Text>
            </Pressable>
          ) : null}


      
      <Text style={styles.name}>{t('שלום, {name} !', { name: user?.firstName || '' })}</Text>


      <Pressable onPress={() =>setDetailsClicked(!detailsClicked) } >
          <Text style={styles.menuHeader} >הפרטים שלי  </Text>
          </Pressable>
         
      {detailsClicked && (
        <Text style={styles.changeFildsTextInput}>
          שם פרטי: {user.firstName} {"\n"}
          שם משפחה: {user.lastName}{"\n"}
          מייל : {user.email}{"\n"}
          כמה מילים עליי : {user.aboutYou}{"\n"}
        </Text>
      )}
      
      <Pressable onPress={() =>setUpdateFirstNameClicked(!updateFirstNameClicked) } >
          <Text style={styles.menuHeader} >אני רוצה לשנות את השם הפרטי שלי  </Text>
          </Pressable>


          

{updateFirstNameClicked && (
    <TextInput
      style={styles.changeFildsTextInput}
      onChangeText={setFirstNameInput}
      placeholder="שם פרטי חדש:"
      value={firstNameInput}
    />
  )}


<Pressable onPress={() =>setUpdateLastNameClicked(!updateLastNameClicked) } >
          <Text style={styles.menuHeader} >אני רוצה לשנות את שם המשפחה שלי  </Text>
          </Pressable>

          {updateLastNameClicked && (
    <TextInput
      style={styles.changeFildsTextInput}
      onChangeText={setLastNameInput}
      placeholder="שם פרטי חדש:"
      value={lastNameInput}
    />
  )}



      <Pressable
      onPress={()=>setUpdateEmailClicked(!updateEmailClicked) }  >
          <Text style={styles.menuHeader} >אני רוצה לשנות את כתובת המייל שלי </Text>
          </Pressable>
      

          {updateEmailClicked && (
    <TextInput
      style={styles.changeFildsTextInput}
      onChangeText={setEmailInput}
      placeholder="מייל חדש:"
      value={emailInput}
    />
  )}

          <Pressable
      onPress={()=>setUpdatereDescribeMeClicked(!updateDescribeMeClicked) } >
          <Text style={styles.menuHeader} >תאר אותי מחדש </Text>
          </Pressable>

      
          {updateDescribeMeClicked && (
    <TextInput
      style={styles.changeFildsTextInput}
      onChangeText={setDescribeMeInput}
      placeholder="תיאור חדש:"
      value={describeMeInput}
    />
  )}

          <Pressable
      onPress={() =>{myPublishedDogs()} }
      >
          <Text style={styles.menuHeader} >  המודעות שפורסמו  </Text>
          </Pressable>

      

          <Pressable
      onPress={() => router.navigate('src/menu/DislikedDogsHistory')}
      >
          <Text style={styles.menuHeader} >היסטוריית כלבים שסומנו ב-X  </Text>
          </Pressable>

      
      <Pressable
       onPress={()=>updateData()}>
          <Text style={styles.saveDataStyle} >שמור שינויים</Text>
          </Pressable>

      <ProfileImageCropModal
        visible={cropModalVisible}
        imageUri={pendingCropUri}
        imageWidth={pendingCropSize.width}
        imageHeight={pendingCropSize.height}
        onCancel={handleCropCancel}
        onComplete={handleCropComplete}
      />
    </ScrollView>
  )
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.purpleIsh,
    paddingTop: 15,
    marginTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
    alignItems: 'stretch',
  },

  X: {
  fontSize: 14,
  textAlign: 'right',
  color: colors.darkPurple,
    paddingTop: 70,
  paddingRight: 8,
  zIndex: 6,
  width: '100%',
},

  profileImageWrap: {
    marginTop: 20,
    width: 200,
    height: 200,
    borderRadius: 100,
    alignSelf: 'center',
    overflow: 'hidden',
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1.5,
    borderColor: colors.cardBorder,
  },
  profileImage: {
    width: '100%',
    height: '100%',
  },
  profileImageLogo: {
    padding: 28,
  },
  savingImageText: {
    textAlign: 'center',
    marginTop: 8,
    fontSize: 14,
    color: colors.darkPurple,
  },
  removePhotoBtn: {
    alignSelf: 'center',
    marginTop: 10,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  removePhotoText: {
    textAlign: 'center',
    fontSize: 14,
    color: colors.darkPurple,
    textDecorationLine: 'underline',
    writingDirection: 'rtl',
  },
  name: {
    fontSize: 22,
    color: colors.text,
    paddingTop:60,
    padding: 40,
    alignSelf:'stretch',
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  image: {
    width: 200,
    height: 200,
    borderRadius: radii.md,
    alignSelf: 'center',
    marginBottom: 16,
  },

  menuHeader: {
    fontSize: 18,
    borderColor: colors.cardBorder,
    borderWidth: 1,
    color: colors.text,
    marginTop:40,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    paddingVertical: 10,
    paddingHorizontal: 12,
    textAlign: 'right',
    writingDirection: 'rtl',
    width: '100%',
    alignSelf: 'stretch',
  },
  saveDataStyle: {
    fontSize: 18,
    textAlign: 'center',
    minWidth: 140,
    borderRadius: radii.pill,
    alignSelf: 'flex-end',
    marginTop: 40,
    marginBottom:40,
    backgroundColor: colors.darkPurple,
    color: colors.white,
    paddingVertical: 12,
    paddingHorizontal: 20,
    fontWeight: '600',
    overflow: 'hidden',
  },
  textInput: {
    borderColor: colors.darkPurple,
    borderWidth: 1,
    borderRadius: radii.lg,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
    backgroundColor: colors.surfaceMuted,

  },
  changeFildsTextInput: {
    borderColor: colors.darkPurple,
    borderWidth: 1,
    borderRadius: radii.lg,
    padding: 12,
    marginTop:12,
    fontSize: 16,
    backgroundColor: colors.surfaceMuted,
    textAlign: 'right',
    textAlignVertical: 'top',
    writingDirection: 'rtl',
    width: '100%',
    alignSelf: 'stretch',
  },
})