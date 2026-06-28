import {
  View, Image, Text, TextInput, StyleSheet, Pressable, StatusBar, Platform,
  Alert, TouchableOpacity, ScrollView, ImageBackground} from 'react-native';
import React, { useState, useEffect } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth } from '@/src/context/AuthContext';
import colors from '@/src/utils/colors';
import ProfileImage from '../../assets/images/ProfileImage.jpg'; 
import axios from 'axios';
import { getApiBaseUrl } from '../../constants/Network'

export default function UserProfile() {
  const { userId } = useLocalSearchParams()
  const [userOther,setUserOther] = useState()
  const router = useRouter();

  const returnToMainPaige = () => {
    router.navigate('swipepage/SwipePage');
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
      <Image
            source={userOther ? { uri: userOther.image } : ProfileImage}
            style={styles.profileImage}
          />

          <Text style={styles.menuHeader} >{" ניסיון עם כלבים: " + userOther?.experience + "  "}</Text>

     
          <Text style={styles.menuHeader} > {"  משהו עליי : " + userOther?.aboutYou + "  "} </Text>
          
      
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
    paddingTop: 50,
    width: 200,
    height: 200,
    borderRadius:100,
    alignSelf:'center'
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
    padding: 5
  }
})