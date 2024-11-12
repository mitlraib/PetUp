import { useState } from "react";
import { View, ScrollView, Image, Text,Button, TextInput, StyleSheet, Dimensions, Pressable, Alert } from 'react-native';
import { useAuth } from '../../src/context/AuthContext';
import axios from "axios";
import { useRouter } from 'expo-router';
import { ServerIP } from "@/constants/Network";
import { useLocalSearchParams } from "expo-router";

import colors from '../utils/colors';

export default function ContactUs() {


    const [message,setMessage] = useState("")    
    const { user } = useAuth()
    const router = useRouter();


    const returnToHomePage = () => {
        router.navigate('swipepage/SwipePage');
      }



    return <View style={styles.container}>

<Pressable onPress={returnToHomePage}  >
                <Text style={styles.X}> X חזור לדף הבית ללא שליחת ההודעה </Text>
           </Pressable>
        {/*         <Text style={styles.header}>Send message to {dogName}'s owner:</Text> */}
        <Text style={styles.header}>  צור קשר :</Text>
        <TextInput placeholder="כתוב כאן את ההודעה..." onChangeText={setMessage} style={styles.textInput} />
        {/* <TextInput placeholder="Enter message" onChangeText={setMessage} style={styles.textInput} /> */}
            <Pressable  style={styles.sendButton} >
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