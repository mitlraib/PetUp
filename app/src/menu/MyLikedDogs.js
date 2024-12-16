import {
  View, Image, Text, TextInput, StyleSheet, Dimensions, Pressable, Alert,
  TouchableOpacity, ScrollView, ImageBackground} from 'react-native';
import React, { useState, useEffect,useCallback } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import colors from '../utils/colors';
import { ServerIP } from "@/constants/Network";
import axios from 'axios';
import { v4 } from 'uuid';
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


        {(user && user.likes && user.likes.length) ? (
          <View>
            <Text style={styles.name}>{"שלום, " + user?.firstName + " !"}</Text>
            <Text style={styles.name}>{"הנה כל הכלבים שסימנת בלייק : "}</Text>
            {React.Children.toArray(user.likes.map(liked =>
              <Pressable onPress={() => whenDogClicked(liked._id)}>
              <Text style={styles.menuHeader}>{liked?.name + " 💗"}</Text>
            </Pressable>))}
          </View>
        ) : (
            
            <View>
              <Text style={styles.noDogs}>לא אהבת אף כלב...</Text>
              </View>
        )}
      </View>
    </ScrollView>
  )
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
marginBottom:100
  },
  name: {
    fontSize: 22,
    color: "black",
    paddingTop:100,
    padding: 40,
    alignSelf:'center'

  },
  noDogs: {
    fontSize: 22,
    color: "black",
    paddingTop:100,
    padding: 40,
    alignSelf:'center'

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
    borderColor: "black",
    borderWidth:2,
    color: "black",
    marginTop:40,
    backgroundColor:colors.pinkIsh,
    padding: 5
  }
})