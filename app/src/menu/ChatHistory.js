import {
  View, Image, Text, TextInput, StyleSheet, Dimensions, Pressable,
  Alert, TouchableOpacity, ScrollView, ImageBackground
} from 'react-native';
import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'expo-router';
import { useAuth } from '@/src/context/AuthContext';
import SafePressable from '../../../components/common/SafePressable';

import colors from '@/src/utils/colors';

import axios from 'axios';
import { getApiBaseUrl } from "@/constants/Network"

export default function ChatHistory() {
  const { width, height } = Dimensions.get('window');
  const {user, logout,token} = useAuth()
  const router = useRouter();
  const [messages, setMessages] = useState([]);
  const [messagesCopy,setMessagesCopy] = useState([])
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

//Getting messege info from data base:
useEffect(() => {
  const fetchMessage = async () => {
    try {
      const response = await axios.get(`${getApiBaseUrl()}/api/users/messages`)
      const list = Array.isArray(response.data?.data) ? response.data.data : []
      setMessages(list)
      setMessagesCopy(list)
  } catch (error) {
    console.error(error)
    }
  }
  fetchMessage()
}, [])
  

  

  
  return (
    <ScrollView>

       < Pressable
                onPress={returnToMainPage}  disabled={isNavigate}>
                <Text style={styles.X} > X חזור </Text>
              </Pressable>
      
      <Text style={styles.header}>הודעות:</Text>

        {messages.length > 0 ? (
          messages.map((message, index) => (
            <View key={message._id || index} style={styles.message}>
              <Text style={styles.tagsContainerText}>❤️מאת: {message.sender?.firstName ?? '—'} ❤️</Text>
              <Text style={styles.tagsContainerText}>תוכן: {message.content}</Text>
              <Text style={styles.tagsContainerText}>תאריך: {new Date(message.date ?? new Date().getTime()).toLocaleDateString()}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.emptyMessages}>אין כרגע הודעות. כשתתקב הודעה — היא תופיע כאן.</Text>
        )}
    </ScrollView>
  )
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.purpleIsh,
  },

  X: {
    fontSize: 14,
    textAlign: 'left',
    color: colors.darkPurple,
    paddingTop: 70,
    paddingLeft: 40,
    zIndex: 6,

  },

  tagsContainerText: {
    fontSize: 16,
    color: "black",
    textAlign:'right',
    padding: 5,

  },
  message:{
    fontSize: 18,
    textAlign:'right',
  borderColor: "black",
  borderWidth: 2,
  color: "black",
  marginTop: 40,
  backgroundColor: colors.lightBlue,
  padding: 5
},

  header: {
    fontSize: 20,
    textAlign:'right',
    color: "black",
    marginTop: 40,
    fontWeight:'bold',
    padding: 5
  },
  emptyMessages: {
    fontSize: 18,
    color: '#444',
    textAlign: 'center',
    padding: 24,
    marginTop: 20,
  }
})