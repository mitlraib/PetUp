import { View, Image, Text, TextInput, StyleSheet, Dimensions, Pressable, Alert, TouchableOpacity, ScrollView, ImageBackground, DevToolsSettingsManager } from 'react-native';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';

import colors from '../utils/colors';

import axios from 'axios';
import { ServerIP } from "@/constants/Network"

export default function ChatHistory() {
  const { width, height } = Dimensions.get('window');
  const {user, logout,token} = useAuth()
  const router = useRouter();
  const [messages, setMessages] = useState([]);
  const [messagesCopy,setMessagesCopy] = useState([])


  
  const returnToMainPaige = () => {
    router.navigate('swipepage/SwipePage');
  }

//Getting messege info from data base:
useEffect(() => {
  const fetchMessage = async () => {
    try {
      const response = await axios.get(`http://${ServerIP}:5000/api/users/messages`)
      setMessages(response.data.data)
      setMessagesCopy(response.data.data)
  } catch (error) {
    console.error(error)
    }
  }
  fetchMessage()
}, [])
  

  

  
  return (
    <View>
       <Pressable
          onPress={returnToMainPaige} >
          <Text style={styles.X}> X חזור </Text>
        </Pressable>
        {messages? (
          messages.map((message, index) => (
            <View key={index} style={styles.message}>
              <Text style={styles.imageName}>❤️מאת: {message.sender.firstName} ❤️</Text>
              <Text style={styles.tagsContainerText}>תוכן: {message.content}</Text>
              <Text style={styles.tagsContainerText}>date: {new Date(message.date ?? new Date().getTime()).toLocaleDateString()}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.noMessages}>אין לך הודעות</Text>
        )}
    </View>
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

  name: {
    fontSize: 22,
    color: "black",
    paddingTop: 60,
    padding: 40,
    alignSelf: 'center'

  },
  message:{
  fontSize: 18,
  borderColor: "black",
  borderWidth: 2,
  color: "black",
  marginTop: 40,
  backgroundColor: colors.lightBlue,
  padding: 5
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