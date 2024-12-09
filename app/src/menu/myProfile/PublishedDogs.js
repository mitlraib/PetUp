import { View, Text, StyleSheet,Pressable,FlatList ,Platform,StatusBar,Alert } from 'react-native'
import React from 'react'
import { colors } from '../../utils/colors';
import { useRouter } from 'expo-router';

export default function PublishedDogs() {
    const router = useRouter();

    const publishedDogsList = [
        { id: '1', title: 'dog 1' },
        { id: '2', title: 'dog 2' },
    ];
    

    const returnToMyProfile = () => {
        router.navigate('src/menu/myProfile/MyProfile');
      }
    
     const renderPublishedDogs = ({ item }) => (
        <View style={styles.publishedDogs}>
         <Pressable
           style={styles.publishedDog}
         onPress={() => Alert.alert("Item Pressed", `You pressed: ${item.title}`)}
             >
                 <Text>{item.title}</Text></Pressable>
        </View>
      );
  return (
      <View style={styles.container}>
          
          <Pressable
          onPress={() =>{returnToMyProfile()}} >
          <Text style={styles.X}> X חזור </Text>
          </Pressable>
          

          <Text style={styles.text}>כלבים שפירסמתי: </Text>
          
          <FlatList
            style={styles.publishedDogs}
      data={publishedDogsList} // הנתונים להצגה
      renderItem={renderPublishedDogs} // מה להציג עבור כל פריט
      keyExtractor={item => item.id} // מפתח ייחודי לכל פריט
    />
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
    text: {
        color: "black",
        fontSize: 22,
        textAlign:'right',
        paddingRight: 40,
paddingBottom:40
    },
    publishedDogs: {
        color: 'black',
        fontSize:20,
        marginLeft: 10,
        paddingTop: 6
    
      },
      publishedDog: {
        backgroundColor: '#A472AB',
        padding: 5,
        marginRight: 40,
        marginVertical: 8,
        marginHorizontal: 16,
      },
})