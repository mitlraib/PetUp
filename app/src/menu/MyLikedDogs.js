import {
  View,
  Image,
  Dimensions,
  Pressable,
  Alert,
  TouchableOpacity,
  ScrollView,
  ImageBackground,
} from 'react-native';
import { StyleSheet, Text, TextInput } from '@/src/i18n/ui';
import { t } from '@/src/i18n';
import React, { useState, useEffect,useCallback } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { useRouter } from 'expo-router';
import { useAuth } from '@/src/context/AuthContext';
import colors from '@/src/utils/colors';
import { radii } from '@/src/utils/sizes';
import SafePressable from '../../../components/common/SafePressable';



export default function MyLikedDogs() {

  const {user, logout,token} = useAuth()
  const router = useRouter();
    const [isNavigate,setIsNavigate]=useState(false)
  

   const returnToMainPaige = useCallback( () => {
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
  
  
 

  const whenDogClicked = (id) => {
    router.navigate({ pathname: 'newDogsInformation/NewDogsInformation', params: { id } });
  };

  const likedDogs = (user?.likes || [])
    .map((liked) => {
      if (liked && typeof liked === 'object') return liked
      return { _id: String(liked), name: 'כלב' }
    })
    .filter((liked) => liked?._id)

  useEffect(() => {
    if (!user) {
      router.navigate('authentication/Login');
    }
  },[user])

  
  return (
    <ScrollView>
      <View style={styles.container}>  
        <View style={styles.buttonXStyle}>
      < Pressable
               onPress={returnToMainPaige}  disabled={isNavigate}>
               <Text style={styles.X} > X חזור </Text>
             </Pressable>
        </View>


        {(likedDogs.length > 0) ? (
          <View>
            <Text style={styles.name}>{t('שלום, {name} !', { name: user?.firstName || '' })}</Text>
            <Text style={styles.name}>{"הנה כל הכלבים שסומנו בלייק : "}</Text>
            {React.Children.toArray(likedDogs.map(liked =>
              <Pressable key={liked._id} onPress={() => whenDogClicked(liked._id)}>
              <Text style={styles.menuHeader}>{liked?.name + " 💗"}</Text>
            </Pressable>))}
          </View>
        ) : (
            
            <View>
              <Text style={styles.noDogs}>אין עדיין לייקים...</Text>
              </View>
        )}
      </View>
    </ScrollView>
  )
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginBottom: 100,
    backgroundColor: colors.purpleIsh,
  },
  name: {
    fontSize: 22,
    color: colors.text,
    paddingTop:100,
    padding: 40,
    alignSelf:'center',
    textAlign: 'center',
    width: '100%',
    writingDirection: 'rtl',
  },
  noDogs: {
    fontSize: 22,
    color: colors.text,
    paddingTop:100,
    padding: 40,
    alignSelf:'center',
    textAlign: 'center',
    width: '100%',
    writingDirection: 'rtl',
  },
  X: {
    fontSize: 14,
    textAlign: 'left',
    color: colors.darkPurple,
      paddingTop: 70,
    paddingLeft: 40,
    zIndex: 6,
  
  },
  buttonXStyle: {
    fontSize: 14,
    color: colors.darkPurple,
      paddingTop: 70,
    paddingLeft: 40,
    zIndex: 6,
  
  },

  menuHeader: {
    fontSize: 18,
    borderColor: colors.cardBorder,
    borderWidth: 1,
    color: colors.text,
    marginTop:40,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: 14,
    textAlign: 'center',
    alignSelf: 'center',
    width: '90%',
    writingDirection: 'rtl',
  }
})