//AffiliatedOrganizations

import {
    View, Image, Text, TextInput, StyleSheet, StatusBar, Platform,
    Pressable, Alert, TouchableOpacity, ScrollView, ImageBackground} from 'react-native';import React, { useState, useEffect, useCallback } from 'react';
import { useRouter,router } from 'expo-router';
import colors from '../../src/utils/colors';

import SafePressable from '../../../components/common/SafePressable';

export default function AffiliatedOrganizations() {

      const router = useRouter();
    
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
         
     
        
      }, [isNavigate])
    
    
  return (
    <View style={styles.container}>
         
          
            < Pressable
                    onPress={returnToMainPage}  disabled={isNavigate}>
                    <Text style={styles.X} > X חזור </Text>
          </Pressable>
          


          <Text style={styles.name}>בקרוב!!</Text>
    </View>
  )
}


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

  name: {
    fontSize: 22,
    color: "black",
    paddingTop:60,
    padding: 40,
    alignSelf:'center'

  },
  
  
  
 
 
})