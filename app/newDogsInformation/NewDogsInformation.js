import React, { useState, useEffect,useCallback } from 'react';
import {
  View, ScrollView, Image, Text, TextInput, StyleSheet, Dimensions,
  Pressable, Alert} from 'react-native';
import { useRouter } from 'expo-router';
import { useLocalSearchParams } from 'expo-router';
import { ServerIP } from "@/constants/Network";
import axios from 'axios';
import _ from 'lodash';

import { titles } from '../src/menu/headers';
import colors from '../src/utils/colors';
import defaultImage from '../../assets/images/poxi.jpeg';
import { useAuth } from '../src/context/AuthContext';
import SafePressable from '../../components/common/SafePressable';


const { width, height } = Dimensions.get('window');

const NewDogsInformation = () => {

  const { id } = useLocalSearchParams(); // קבלת הפרמטרים מניווט

  const {user, setUser} = useAuth()
  const [menuClicked, setMenuClicked] = useState(false);
  const router = useRouter();
  const [dog, setDog] = useState(undefined);
  const [isNavigate,setIsNavigate]=useState(false)


  useEffect(() => {
    const fetchDogs = async () => {
      if(!id) return
      try {
        const response = await axios.get(`http://${ServerIP}:5000/api/dog/dogs`)
        setDog(response.data.data.find(d => d._id === id))
      } catch (error) {
        console.error(error)
      }
    }
    fetchDogs()
  }, [id])

  const whenLikedClicked = async () => {
    try {
      const currentDogId = id;
      const response = await axios.post(`http://${ServerIP}:5000/api/dog/like/${dog._id}`);
      const newUser = response.data.newUser;
      setUser(prevUser => ({
        ...prevUser,
        likes: [...(user?.likes || []), ...(newUser?.likes || [])],
      }));
      setDog(undefined);
      router.navigate({pathname:'src/menu/MyLikedDogs'});
    } catch (e) {
      Alert.alert("Error liking dog")
    }
  };

  

  
  const whenMenuClicked = _.debounce(() => {
    setMenuClicked(!menuClicked);
  }, 1000);

  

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


  const moveToSendMessage = _.debounce(() => {
    router.push({pathname:"/newDogsInformation/SendMessage", params: {dogName: dog.name, ownerId:dog.owner}})
  }, 1000);

  const whenMessegeClicked = _.debounce(() => {
    moveToSendMessage();
  }, 1000);


  const handleMenuItemPress = (title) => {
    if (title === "יש לי כלב/ה למסור") {
      whenMenuClicked();
      router.navigate('applicationForm/ApplicationFormPage');
    }
    else if (title === "כלבים שסימנתי בלייק") {
      whenMenuClicked();
    router.navigate('src/menu/MyLikedDogs');
    }
    else if (title === "אודות") {
    whenMenuClicked();
    router.navigate('src/menu/AboutPage');
  }
    
    else if (title === "הפרופיל שלי") {
  whenMenuClicked();
  router.navigate('src/menu/myProfile/MyProfile');
} 
      
    else if (title === "צ'אט") {
      whenMenuClicked();
    router.navigate('src/menu/ChatHistory');
    } 
      
    else if (title === "טיפים לאימוץ כלבים") {
      whenMenuClicked();
    router.navigate('src/menu/TipsForAdoption');
    } 
    else if (title === "צור קשר"||title === "אני בעל/ת עמותה" ) {
      whenMenuClicked();
    router.navigate('src/menu/ContactUs');
    } 
    else {
      Alert.alert(`בחרת את הכותרת: ${title}`);
    }
  };

  return (
    <ScrollView style={styles.container}>

      <View style={styles.header}>
        <Pressable onPress={whenMenuClicked} style={styles.menuIconContainer}>
          <Image
            source={require('../../assets/images/menuLineIcon.jpg')}
            style={styles.menuIcon}
          />
        </Pressable>
       
      </View>

      {dog && (
        <View style={styles.card}>
          <Image source={{uri: dog.image}} style={styles.image}onError={console.log} />
          <Text style={styles.imageName}>❤️ {dog.name} ❤️</Text>
          <Text style={styles.imageDescribe}>{dog.description}</Text>

          <View style={styles.tagsContainer}>
            <Text style={styles.tagsContainerText}>גיל:   {dog.age} </Text>
            {dog.puppy === "true" ? (
              <Text style={{ fontSize: 16, paddingTop: 10 }}>חודשים</Text>
            ) : (
              <Text style={{ fontSize: 16, paddingTop: 10 }}>שנים</Text>
            )}

          </View>
          <View style={styles.tagsContainer}>

            {dog.male ? (
              <Text style={styles.tagsContainerText}>מין:  זכר</Text>
            ) : (
              <Text style={styles.tagsContainerText}>מין:  נקבה </Text>
            )}
          </View>

          <View style={styles.tagsContainer}>
            {dog.indoor ? (
              <Text style={styles.tagsContainerText}>{dog.male ? "✔ מתאים לדירה" : "✔ מתאימה לדירה"} </Text>
            ) : (
              <Text style={styles.tagsContainerText}>{dog.male ? "✔ מתאים לבית עם גינה" : "✔ מתאימה לבית עם גינה"}  </Text>
            )}
            {dog.trained ? (
              <Text style={styles.tagsContainerText}> {dog.male ? "✔ מאולף" : "✔ מאולפת"}</Text>
            ) : (
              <Text style={styles.tagsContainerText}>{dog.male ? "✔ לא מאולף" : "✔ לא מאולפת"}</Text>
            )}
          </View>

          <View style={styles.tagsContainer}>
            {dog.vaccinated ? (
              <Text style={styles.tagsContainerText}>{dog.male ? "✔ מחוסן" : "✔ מחוסנת"}</Text>
            ) : (
              <Text style={styles.tagsContainerText}>{dog.male ? "✔ לא מחוסן" : "✔ לא מחוסנת"} </Text>
            )}
            {dog.pottyTrained ? (
              <Text style={styles.tagsContainerText}>{dog.male ? "✔ מחונך לצרכים בחוץ" : "✔ מחונכת לצרכים בחוץ"}</Text>
            ) : (
              <Text style={styles.tagsContainerText}> {dog.male ? "✔ לא מחונך לצרכים בחוץ" : "✔ לא מחונכת לצרכים בחוץ"}</Text>
            )}
          </View>
          

          <View style={styles.tagsContainer}>
            {dog.hypoallergenic ? (
              <Text style={styles.tagsContainerText}>{dog.male ? "✔ היפואלרגני" : "✔  היפואלרגנית"}</Text>
            ) : (
              <Text style={styles.tagsContainerText}>{dog.male ? "✔ לא היפואלרגני/ לא ידוע" : "✔ לא היפואלרגנית/ לא ידוע"} </Text>
            )}
           
          </View>


          <View style={styles.tagsContainer}>
            {dog.sterilized ? (
              <Text style={styles.tagsContainerText}>{dog.male ? "✔מסורס" : "✔ מעוקרת  "}</Text>
            ) : (
              <Text style={styles.tagsContainerText}>{dog.male ? "✔  לא מסורס " : "✔  לא מעוקרת "}</Text>
            )}
            {dog.size === "large" ? (
              <Text style={styles.tagsContainerText}>{dog.male ? "✔ גדול " : "✔ גדולה  "}</Text>
            ) : dog.size === "medium" ? (
              <Text style={styles.tagsContainerText}>{dog.male ? "✔ בינוני " : "✔ בינונית "}</Text>
            ) : (
              <Text style={styles.tagsContainerText}>{dog.male ? "✔ קטן  " : "✔ קטנה  "}</Text>
            )}
          </View>
          <View style={{ alignSelf: 'center' }}>

            <Text style={styles.tagsContainerText}>מיקום בארץ: {dog.location}</Text>
            <Text style={styles.tagsContainerText}>גזע: {dog.breed}</Text>
            <Text style={styles.tagsContainerText}>שם איש קשר: {dog.contactName}</Text>
            <Text style={styles.tagsContainerText}>מספר טלפון של איש קשר: {dog.contactTel}</Text>

          </View>
          <Pressable
          onPress={() => router.push({pathname: "/newDogsInformation/UserProfile", params: {userId: dog.owner}})} >
          <Text style={styles.tagsContainerText}> בקר בפרופיל של הבעלים   </Text>
        </Pressable>

          <View style={{ flexDirection: 'row' }}>

          < Pressable
          onPress={returnToMainPage}  disabled={isNavigate}>
          <Text style={styles.X} > X  </Text>
        </Pressable>

            <Pressable onPress={whenMessegeClicked}>
              <Image
                source={require('../../assets/images/messegeIkon.png')}
                style={styles.messegeIcon}
              />
            </Pressable>


            <Pressable
              style={styles.likeButton}
              onPress={whenLikedClicked}
            >
              <Text style={{ fontSize: 25 }}> ❤️ </Text>
            </Pressable>



          </View>
        </View>
      )}


      {menuClicked && (
        <View style={styles.menu}>
          <Pressable onPress={whenMenuClicked} style={styles.xstayle}>
            <Text style={styles.xStyleText}>X</Text>
          </Pressable>
          {titles.map((title, index) => (
            <Pressable key={index} onPress={() => handleMenuItemPress(title)}>
              <Text style={styles.menuText}>- {title}</Text>
            </Pressable>
          ))}
        </View>
      )}


    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.purpleIsh,
  },
  header: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 40,
    paddingHorizontal: 6,
    zIndex: 6,
  },
  menuIconContainer: {
    width: 40,
    height: 40,
  },
  menuIcon: {
    width: 40,
    height: 40,
  },

  menu: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: width / 2,
    height: height,
    backgroundColor: 'white',
    padding: 10,
    elevation: 7,
    zIndex: 7,
  },
  xstayle: {
    marginTop: 40,
    marginLeft: 10,

  },
  xStyleText: {
    fontSize: 20,
    color: colors.purpleIsh

  },
  menuText: {
    marginTop: 20,
    fontSize: 16,
    paddingTop: 20,
    textAlign: 'right'
  },

  card: {
    padding: 10,
    margin: 10,
    borderRadius: 5,
    elevation: 2,
  },
  image: {
    width: '100%',
    height: 300,
    borderRadius: 10,
    marginBottom: 8,
  },
  imageName: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    padding: 10
  },
  imageDescribe: {
    fontSize: 16,
    textAlign: 'center',
    margin: 10,
  },
  tagsContainer: {
    flexDirection: 'row-reverse',
    justifyContent: 'center',
    marginBottom: 20,
  },
  tagsContainerText: {
    fontSize: 16,
    marginRight: 10,
    textAlign: 'center',
    padding: 10
  },
  messegeIcon: {
    width: 35,
    height: 35,
    marginLeft: 15,
    marginTop: 30
  },
  X: {
    fontSize: 28,
    textAlign: 'center',
    color: colors.darkPurple,
    paddingTop: 25,
    paddingLeft:100
  },

  likeButton: {
    paddingVertical: 10,
    marginBottom: 90,
    margin: 20
  }
},
);

export default NewDogsInformation;


