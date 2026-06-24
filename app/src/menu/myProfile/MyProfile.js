import {
  View, Image, Text, TextInput, StyleSheet, StatusBar, Platform,
  Pressable, Alert, TouchableOpacity, ScrollView, ImageBackground} from 'react-native';
import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';

import { useAuth } from '@/src/context/AuthContext'
import ProfileImage from '../../../../assets/images/ProfileImage.jpg'; 
import { getApiBaseUrl } from '../../../../constants/Network';
import { uploadImage } from '@/firebase/uploadImage';
import colors from '@/src/utils/colors';
export default function MyProfile() {
  const {user,setUser, logout,token} = useAuth()
  const router = useRouter();
  const [image, setImage] = useState(null);
  const [pickedImage,setPickedImage] = useState(false)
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
      setImage(user.image)
      setPickedImage(false)
    }
  },[user])


  const updateData = async () => {
    const fields = {  } // New Fields you want to update
    if (emailInput) {
      fields.email = emailInput
    }
    if (firstNameInput) {
      fields.firstName = firstNameInput
    }
    if (lastNameInput) {
      fields.lastName = lastNameInput
    }

    if (describeMeInput) {
      fields.aboutYou = describeMeInput
    }
    if (pickedImage && image) { // upload image only when user picked a new one now
        // המרת התמונה ל-blob בעזרת fetch
        const response = await fetch(image);
        const blob = await response.blob();
        const imageUrl = await uploadImage(blob, `userImage/${user._id}`)
        fields.image = imageUrl
    }
    try {
      const response = await axios.put(`${getApiBaseUrl()}/api/users/updateDetails`, fields)
      const userAfterUpdate = response.data.data
      setUser(userAfterUpdate)
      Alert.alert("הפרטים עודכנו בהצלחה")
    } catch (e) {
      Alert.alert(e.message)
    }
  }
  

  

    const whenProfileImage = async () => {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 1,
      });
  
      if (!result.canceled) {
        setImage(result.assets[0].uri);
        setPickedImage(true)
      }
    };
  

    const myPublishedDogs = () => {
      router.navigate('src/menu/myProfile/PublishedDogs');
  }
  

  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
       < Pressable
          onPress={returnToMainPage}  disabled={isNavigate}>
          <Text style={styles.X} > X חזור </Text>
        </Pressable>
          
          <Pressable onPress={whenProfileImage} style={styles.profileImage}>
          <Image
            source={image ? { uri: image } : ProfileImage}
            style={styles.profileImage}
          />
      </Pressable>


      
      <Text style={styles.name}>{"שלום, " + user?.firstName + " !"}</Text>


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
          <Text style={styles.menuHeader} >  כלבים שפרסמתי  </Text>
          </Pressable>

      

          <Pressable
      onPress={() => router.navigate('src/menu/DislikedDogsHistory')}
      >
          <Text style={styles.menuHeader} >הסטורית כלבים שלא אהבתי  </Text>
          </Pressable>

      
      <Pressable
       onPress={()=>updateData()}>
          <Text style={styles.saveDataStyle} >שמור שינויים</Text>
          </Pressable> 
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

  profileImage: {
    paddingTop: 20,
    width: 200,
    height: 200,
    borderRadius:100,
    alignSelf:'center'
  },
  name: {
    fontSize: 22,
    color: "black",
    paddingTop:60,
    padding: 40,
    alignSelf:'stretch',
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  image: {
    width: 200,
    height: 200,
    borderRadius: 8,
    alignSelf: 'center',
    marginBottom: 16,
  },

  menuHeader: {
    fontSize: 18,
    borderColor: "black",
    borderWidth:2,
    color: "black",
    marginTop:40,
    backgroundColor:colors.lightBlue,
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
    borderRadius: 15,
    alignSelf: 'flex-end',
    borderColor: "black",
    borderWidth:2,
    marginTop: 40,
    marginBottom:40,
    backgroundColor:colors.lightBlue,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  textInput: {
    borderColor: colors.text,
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
    fontSize: 16,
    backgroundColor: 'white',

  },
  changeFildsTextInput: {
    borderColor: colors.text,
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginTop:12,
    fontSize: 16,
    backgroundColor: 'white',
    textAlign: 'right',
    textAlignVertical: 'top',
    writingDirection: 'rtl',
    width: '100%',
    alignSelf: 'stretch',
  },
})