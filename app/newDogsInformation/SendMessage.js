import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { View, ScrollView, Image, Text,Button, TextInput, StyleSheet, Dimensions, Pressable, Alert } from 'react-native';
import { useAuth } from "../src/context/AuthContext";
import axios from "axios";
import { useRouter } from 'expo-router';
import { ServerIP } from "@/constants/Network";
import colors from '../src/utils/colors';

export default function SendMessage() {


    const { ownerId, dogName } = useLocalSearchParams()
    const [message,setMessage] = useState("")    
    const { user } = useAuth()
    const router = useRouter();


    const returnToDetailsPage = () => {
        router.navigate('newDogsInformation/NewDogsInformation');
      }

    const sendMessage = async () => {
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
            const response = await axios.post(`http://${ServerIP}:5000/api/users/message`, body)
            Alert.alert("message sent")
          } catch (error) {
            console.error(error)
        }
        
    }


    return <View style={styles.container}>

<Pressable onPress={returnToDetailsPage}  >
                <Text style={styles.X}> X חזור לפרטי הכלב ללא שליחת ההודעה </Text>
           </Pressable>
        {/*         <Text style={styles.header}>Send message to {dogName}'s owner:</Text> */}
        <Text style={styles.header}>    שליחת הודעה אל הבעלים של {dogName}:</Text>
        <TextInput placeholder="כתוב כאן את ההודעה..." onChangeText={setMessage} style={styles.textInput} />
        {/* <TextInput placeholder="Enter message" onChangeText={setMessage} style={styles.textInput} /> */}
            <Pressable onPress={sendMessage} style={styles.sendButton} >
                <Text style={styles.sendButton}>שלח</Text>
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
        fontSize:22,
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 40,
        paddingHorizontal: 6,
        zIndex: 1,
    },
    textInput: {
        fontSize:16,
        padding: 20,
        margin: 40,
        borderColor: "black",
        borderWidth:2,
        paddingHorizontal: 6,
        zIndex: 1,
    },
    sendButton: {
        width: 100,
        height: 40,
        fontSize: 18,
        backgroundColor: colors.pinkIsh,
        alignContent: 'center',
        textAlign:'center',
        alignSelf: 'center',
         borderColor: colors.darkBlue,
        borderWidth:1,
       borderRadius:20,
        zIndex: 1,
    },
    X: {
        fontSize: 14,
        textAlign: 'left',
        color: colors.darkPurple,
        paddingTop: 10
      },
})