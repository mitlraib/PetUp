import {
  View,
  Image,
  Pressable,
  StatusBar,
  Platform,
  TouchableOpacity,
  ScrollView,
  ImageBackground,
} from 'react-native';
import { StyleSheet, Text, TextInput } from '@/src/i18n/ui';
import { Alert } from '@/src/utils/crossPlatformAlert';
import React, { useState, useEffect } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth } from '@/src/context/AuthContext';
import colors from '@/src/utils/colors';
import { radii } from '@/src/utils/sizes';
import ProfileImage from '../../assets/images/logo.png'; 
import axios from 'axios';
import { getApiBaseUrl, resolveApiAssetUrl } from '../../constants/Network'

function displayProfileImage(rawUrl) {
  if (!rawUrl || String(rawUrl).trim() === '') return null;
  if (String(rawUrl).includes('pngegg.com') || String(rawUrl).includes('user-avatars')) {
    return null;
  }
  if (rawUrl.startsWith('file://') || rawUrl.startsWith('content://')) return rawUrl;
  return resolveApiAssetUrl(rawUrl) || rawUrl;
}

export default function UserProfile() {
  const { userId } = useLocalSearchParams()
  const [userOther,setUserOther] = useState()
  const router = useRouter();

  const returnToMainPaige = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/swipepage/SwipePage');
  }
 
  useEffect(() => {
    if (userId) {
      const fetchUser = async () => {
        try {
          const response = await axios.get(`${getApiBaseUrl()}/api/users/user/${userId}`)
          const u = response.data.data
          setUserOther(u)
        } catch (E) {
          console.log(E)
          Alert.alert("Could not retrieve user information.")
        }
      }
      fetchUser()
    }
    else {
      console.log("Userid not defined")
    }
  },[userId])
  
  


  return (
    <View>
          
          <Pressable
          onPress={returnToMainPaige} >
          <Text style={styles.X}> X חזור </Text>
      </Pressable>
      

      <Text style={styles.title}>
        {userOther?.firstName ? userOther.firstName : 'טוען…'}
      </Text>
      {(() => {
        const otherImage = displayProfileImage(userOther?.image);
        return (
          <Image
            source={otherImage ? { uri: otherImage } : ProfileImage}
            style={[styles.profileImage, !otherImage && styles.profileImageLogo]}
            resizeMode={otherImage ? 'cover' : 'contain'}
          />
        );
      })()}

          <Text style={styles.menuHeader} >{' ניסיון עם כלבים: '}{userOther?.experience}</Text>

     
          <Text style={styles.menuHeader} >{' משהו עליי : '}{userOther?.aboutYou}</Text>
          
      
    </View>
  )
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.purpleIsh,
    paddingTop: 15,
    marginTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  X: {
    fontSize: 14,
    textAlign: 'left',
    color: colors.darkPurple,
      paddingTop: 70,
    paddingLeft: 40,
    zIndex: 6,
  
  },
  profileImage: {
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
  profileImageLogo: {
    padding: 28,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: colors.darkPurple,
    paddingTop: 24,
    paddingBottom: 16,
    textAlign: 'center',
    alignSelf: 'center',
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
    marginHorizontal: 16,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: 14,
    textAlign: 'right',
  }
})