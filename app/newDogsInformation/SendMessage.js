import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { View, ScrollView, Image, Button, Dimensions, Pressable } from 'react-native';
import { StyleSheet, Text, TextInput } from '@/src/i18n/ui';
import { Alert } from '@/src/utils/crossPlatformAlert';
import { useAuth } from "@/src/context/AuthContext";
import axios from "axios";
import { useRouter } from 'expo-router';
import { getApiBaseUrl } from "@/constants/Network";
import colors from '@/src/utils/colors';
import { radii } from '@/src/utils/sizes';

export default function SendMessage() {


    const { ownerId, dogName } = useLocalSearchParams()
    const [message,setMessage] = useState("")    
    const { user, token, setUser } = useAuth()
    const router = useRouter();


    const returnToDetailsPage = () => {
        if (router.canGoBack()) {
            router.back()
            return
        }
        router.replace('/swipepage/SwipePage')
      }

    const sendMessage = async () => {
        if (!user?._id || !token) {
            Alert.alert("צריך להתחבר כדי לשלוח הודעה")
            return
        }

        const sender = user._id
        const recepient = ownerId
        const content = message
        if (!content) {
            Alert.alert("No message entered")
            return
        }
        const body = {
            sender,
            recepient,
            content
        }
        try {
            await axios.post(`${getApiBaseUrl()}/api/users/message`, body, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            })
            setMessage("")
            Alert.alert("ההודעה נשלחה", "ההודעה נשלחה לבעלי הכלב.")
          } catch (error) {
            console.error(error)
            Alert.alert("שליחת ההודעה נכשלה", error?.response?.data?.error || "נסו שוב מאוחר יותר")
        }
        
    }

    const reportUser = async () => {
        if (!ownerId || !token) {
            Alert.alert("צריך להתחבר כדי לדווח")
            return
        }

        try {
            await axios.post(`${getApiBaseUrl()}/api/users/report-user`, {
                targetUser: ownerId,
                reason: "Inappropriate behavior",
                details: `Reported from conversation about ${dogName || "dog"}`
            }, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            })
            Alert.alert("הדיווח נשלח", "נבדוק את הדיווח בהקדם.")
        } catch (error) {
            console.error(error)
            Alert.alert("לא הצלחנו לשלוח דיווח", error?.response?.data?.error || "נסו שוב מאוחר יותר")
        }
    }

    const blockUser = async () => {
        if (!ownerId || !token) {
            Alert.alert("צריך להתחבר כדי לחסום משתמש")
            return
        }

        try {
            const response = await axios.post(`${getApiBaseUrl()}/api/users/block/${ownerId}`, {}, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            })
            setUser(response.data?.data)
            Alert.alert("המשתמש נחסם", "לא יהיה ניתן לשלוח הודעות ביניכם.")
            router.replace('/swipepage/SwipePage')
        } catch (error) {
            console.error(error)
            Alert.alert("לא הצלחנו לחסום את המשתמש", error?.response?.data?.error || "נסו שוב מאוחר יותר")
        }
    }


    return <View style={styles.container}>

<Pressable onPress={returnToDetailsPage}  >
                <Text style={styles.X}> X חזור לפרטי הכלב ללא שליחת ההודעה </Text>
           </Pressable>
        {/*         <Text style={styles.header}>Send message to {dogName}'s owner:</Text> */}
        <Text style={styles.header}>    שליחת הודעה אל הבעלים של {dogName}:</Text>
        <TextInput
          placeholder="כתבו כאן את ההודעה..."
          placeholderTextColor={colors.inputPlaceholder}
          onChangeText={setMessage}
          value={message}
          style={styles.textInput}
          multiline
        />
        {/* <TextInput placeholder="Enter message" onChangeText={setMessage} style={styles.textInput} /> */}
            <Pressable onPress={sendMessage} style={styles.sendButton} >
                <Text style={styles.sendButtonText}>שלח</Text>
           </Pressable>
           <Pressable onPress={reportUser} style={styles.secondaryButton}>
                <Text style={styles.secondaryButtonText}>דווחי על המשתמש</Text>
           </Pressable>
           <Pressable onPress={blockUser} style={styles.secondaryButton}>
                <Text style={styles.secondaryButtonText}>חסימת משתמש</Text>
           </Pressable>
        </View>
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop:60,
        backgroundColor: colors.purpleIsh,
    },
    header: {
        fontSize: 22,
        textAlign: 'right',
        color: colors.darkPurple,
        marginTop: 40,
        paddingHorizontal: 16,
        fontWeight: '600',
        zIndex: 1,
    },
    textInput: {
        fontSize: 16,
        padding: 20,
        margin: 40,
        borderColor: colors.darkPurple,
        borderWidth: 1,
        borderRadius: radii.lg,
        backgroundColor: colors.surfaceMuted,
        color: colors.text,
        textAlign: 'right',
        minHeight: 120,
        zIndex: 1,
    },
    sendButton: {
        width: 140,
        height: 48,
        backgroundColor: colors.darkPurple,
        justifyContent: 'center',
        alignSelf: 'center',
        borderRadius: radii.pill,
        marginBottom: 12,
        zIndex: 1,
    },
    sendButtonText: {
        fontSize: 18,
        textAlign:'center',
        color: colors.white,
        fontWeight: '600',
    },
    secondaryButton: {
        minWidth: 180,
        minHeight: 44,
        justifyContent: 'center',
        alignSelf: 'center',
        borderColor: colors.darkPurple,
        borderWidth: 1,
        borderRadius: radii.pill,
        backgroundColor: colors.surface,
        marginBottom: 12,
        paddingHorizontal: 16,
    },
    secondaryButtonText: {
        fontSize: 16,
        textAlign: 'center',
        color: colors.darkPurple,
        paddingVertical: 8,
        fontWeight: '600',
    },
    X: {
        fontSize: 14,
        textAlign: 'left',
        color: colors.darkPurple,
        paddingTop: 10
      },
})