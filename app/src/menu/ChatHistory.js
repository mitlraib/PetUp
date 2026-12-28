import { View, Image, Dimensions, Pressable, TouchableOpacity, ScrollView, ImageBackground } from 'react-native';
import { StyleSheet, Text, TextInput } from '@/src/i18n/ui';
import { Alert } from '@/src/utils/crossPlatformAlert';
import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'expo-router';
import { useAuth } from '@/src/context/AuthContext';
import SafePressable from '../../../components/common/SafePressable';

import colors from '@/src/utils/colors';
import { radii } from '@/src/utils/sizes';

import axios from 'axios';
import { getApiBaseUrl } from "@/constants/Network"

export default function ChatHistory() {
  const { width, height } = Dimensions.get('window');
  const {user, logout,token, setUser} = useAuth()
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
      if (!token) {
        setMessages([])
        setMessagesCopy([])
        return
      }
      const response = await axios.get(`${getApiBaseUrl()}/api/users/messages`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const list = Array.isArray(response.data?.data) ? response.data.data : []
      setMessages(list)
      setMessagesCopy(list)
  } catch (error) {
    console.error(error)
    }
  }
  fetchMessage()
}, [token])

const reportMessage = async (message) => {
  if (!token) {
    Alert.alert('צריך להתחבר כדי לדווח')
    return
  }

  try {
    await axios.post(`${getApiBaseUrl()}/api/users/report-message`, {
      messageId: message._id,
      reason: 'Inappropriate chat message',
      details: message.content,
    }, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
    Alert.alert('הדיווח נשלח', 'נבדוק את ההודעה בהקדם.')
  } catch (error) {
    console.error(error)
    Alert.alert('לא הצלחנו לשלוח דיווח', error?.response?.data?.error || 'נסו שוב מאוחר יותר')
  }
}

const blockUser = async (senderId) => {
  if (!token || !senderId) {
    Alert.alert('לא ניתן לחסום משתמש זה')
    return
  }

  try {
    const response = await axios.post(`${getApiBaseUrl()}/api/users/block/${senderId}`, {}, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
    setMessages((current) =>
      current.filter((message) => String(message.sender?._id) !== String(senderId))
    )
    setMessagesCopy((current) =>
      current.filter((message) => String(message.sender?._id) !== String(senderId))
    )
    if (response.data?.data) {
      // Keep the local auth state in sync so blocked users stay hidden in related screens.
      setUser(response.data.data)
    }
    Alert.alert('המשתמש נחסם', 'לא יוצגו יותר הודעות מהמשתמש הזה.')
  } catch (error) {
    console.error(error)
    Alert.alert('לא הצלחנו לחסום את המשתמש', error?.response?.data?.error || 'נסו שוב מאוחר יותר')
  }
}
  

  

  
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>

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
              {!!message.sender?._id && String(message.sender._id) !== String(user?._id) && (
                <View style={styles.actionRow}>
                  <TouchableOpacity onPress={() => reportMessage(message)} style={styles.actionButton}>
                    <Text style={styles.actionButtonText}>דווחי</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => blockUser(message.sender._id)} style={styles.actionButton}>
                    <Text style={styles.actionButtonText}>חסימה</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ))
        ) : (
          <Text style={styles.emptyMessages}>אין כרגע הודעות</Text>
        )}
    </ScrollView>
  )
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.purpleIsh,
  },
  content: {
    paddingBottom: 40,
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
    color: colors.text,
    textAlign:'right',
    padding: 5,

  },
  message:{
    fontSize: 18,
    textAlign:'right',
  borderColor: colors.cardBorder,
  borderWidth: 1,
  borderRadius: radii.lg,
  color: colors.text,
  marginTop: 40,
  marginHorizontal: 16,
  backgroundColor: colors.surface,
  padding: 14
},
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  actionButton: {
    borderColor: colors.darkPurple,
    borderWidth: 1,
    borderRadius: radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: colors.surface,
  },
  actionButtonText: {
    color: colors.darkPurple,
    fontSize: 14,
    fontWeight: '600',
  },

  header: {
    fontSize: 20,
    textAlign:'right',
    color: colors.text,
    marginTop: 40,
    fontWeight:'bold',
    padding: 5
  },
  emptyMessages: {
    fontSize: 18,
    color: colors.textMuted,
    textAlign: 'center',
    padding: 24,
    marginTop: 20,
  }
})