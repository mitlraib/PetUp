import React, { useState, useEffect,useCallback } from 'react';
import {
  View, ScrollView, Image, Text, TextInput, StyleSheet, Dimensions,
  Pressable, Alert} from 'react-native';
import { useRouter } from 'expo-router';
import { useLocalSearchParams } from 'expo-router';
import { getApiBaseUrl, resolveApiAssetUrl } from "@/constants/Network";
import axios from 'axios';
import _ from 'lodash';

import { titles } from '@/src/menu/headers';
import colors from '@/src/utils/colors';
import { useAuth } from '@/src/context/AuthContext';
import { useDogs } from '@/src/context/DogContext';

const { width, height } = Dimensions.get('window');

const NewDogsInformation = () => {

  const params = useLocalSearchParams();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  const {user, setUser} = useAuth()
  const { dogs } = useDogs()
  const [menuClicked, setMenuClicked] = useState(false);
  const router = useRouter();
  const [dog, setDog] = useState(undefined);
  const [isNavigate,setIsNavigate]=useState(false)


  /** מיידי: כלב שכבר נטען ל־DogContext (מסך דפדוף) — בלי המתנה לרשת */
  useEffect(() => {
    if (!id) return
    const dogId = String(id)
    const fromCache = dogs.find((d) => String(d._id) === dogId)
    if (fromCache) {
      setDog(fromCache)
    }
  }, [id, dogs])

  /** רקע: רענון מהשרת לפי id (לא תלוי בזהות המערך dogs) */
  useEffect(() => {
    if (!id) return
    const dogId = String(id)
    let cancelled = false
    const fetchDog = async () => {
      try {
        const response = await axios.get(`${getApiBaseUrl()}/api/dog/dogs`)
        const found = (response.data?.data || []).find((d) => String(d._id) === dogId)
        if (!cancelled && found) {
          setDog(found)
        }
      } catch (error) {
        console.error(error)
      }
    }
    fetchDog()
    return () => { cancelled = true }
  }, [id])

  const getCurrentDogId = useCallback(() => String(dog?._id || id), [dog, id]);

  const isDogInUserList = useCallback((list) => {
    const dogId = getCurrentDogId();
    return (list || []).some((item) => String(item?._id || item) === dogId);
  }, [getCurrentDogId]);

  const isLiked = isDogInUserList(user?.likes);
  const isDisliked = isDogInUserList(user?.dislikes);

  const whenLikedClicked = async () => {
    const dogId = getCurrentDogId();
    if (!dogId) return;

    try {
      const endpoint = isLiked
        ? `${getApiBaseUrl()}/api/dog/unlike/${dogId}`
        : `${getApiBaseUrl()}/api/dog/like/${dogId}`;
      const response = await axios.post(endpoint);
      const newUser = response?.data?.data?.newUser;
      if (newUser) {
        setUser(newUser);
      }
      Alert.alert(
        isLiked ? 'הוסר מהלייקים' : 'נוסף ללייקים',
        isLiked ? 'הכלב הוסר מרשימת הלייקים.' : 'הכלב נוסף לרשימת הלייקים.'
      );
    } catch (e) {
      Alert.alert('שגיאה', 'לא הצלחנו לעדכן את הלייק.');
    }
  };

  const whenDislikeClicked = async () => {
    const dogId = getCurrentDogId();
    if (!dogId) return;

    try {
      const endpoint = isDisliked
        ? `${getApiBaseUrl()}/api/dog/undislike/${dogId}`
        : `${getApiBaseUrl()}/api/dog/dislike/${dogId}`;
      const response = await axios.post(endpoint);
      const newUser = response?.data?.data?.newUser;
      if (newUser) {
        setUser(newUser);
      }
      Alert.alert(
        isDisliked ? 'הוסר מהדיסלייקים' : 'נוסף לדיסלייקים',
        isDisliked ? 'הכלב הוסר מרשימת הדיסלייקים.' : 'הכלב נוסף לרשימת הדיסלייקים.'
      );
    } catch (e) {
      Alert.alert('שגיאה', 'לא הצלחנו לעדכן את הדירוג.');
    }
  };

  const whenMenuClicked = () => {
    setMenuClicked((prev) => !prev);
  };

  

  const moveToSendMessage = useCallback(() => {
    if (!dog) return
    router.push({pathname:"/newDogsInformation/SendMessage", params: {dogName: dog.name, ownerId:dog.owner}})
  }, [dog, router]);

  const whenMessegeClicked = moveToSendMessage;


  const handleMenuItemPress = (title) => {
    if (title === "יש לי כלב/ה למסור") {
      whenMenuClicked();
      router.navigate('applicationForm/ApplicationFormPage');
    }
    else if (title === "כלבים שסומנו בלייק") {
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
    else if (title === "חשוב לדעת לפני אימוץ") {
      whenMenuClicked();
      router.navigate('src/menu/BeforeAdoptionPage');
    }
    else if (title === "הכלב שלי") {
      whenMenuClicked();
      router.navigate('src/menu/MyDogProfilePage');
    }
    else if (title === "אזור ידע") {
      whenMenuClicked();
      router.navigate('src/menu/KnowledgeHubPage');
    }
    else if (title === "כלב אבוד / נמצא") {
      whenMenuClicked();
      router.navigate('src/menu/LostFoundListPage');
    }
    else if (title === "צור קשר"||title === "אני בעל/ת עמותה" ) {
      whenMenuClicked();
    router.navigate('src/menu/ContactUs');
    } 
    else {
      Alert.alert(`בחרת את הכותרת: ${title}`);
    }
  };

  const goBackToSwipe = useCallback(() => {
    if (isNavigate) return
    setIsNavigate(true)
    router.replace('/swipepage/SwipePage')
    setTimeout(() => setIsNavigate(false), 400)
  }, [isNavigate, router])

  return (
    <ScrollView style={styles.container}>

      <View style={styles.header}>
        <Pressable onPress={goBackToSwipe} disabled={isNavigate} style={styles.backToSwipeBtn}>
          <Text style={styles.backToSwipeText}>← חזרה לדפדוף</Text>
        </Pressable>
        <Pressable onPress={whenMenuClicked} style={styles.menuIconContainer}>
          <Image
            source={require('../../assets/images/menuLineIcon.jpg')}
            style={styles.menuIcon}
          />
        </Pressable>
       
      </View>

      {!dog && id ? (
        <Text style={styles.loadingText}>טוען פרטים…</Text>
      ) : null}

      {dog && (
        <View style={styles.card}>
          <Image source={{ uri: resolveApiAssetUrl(dog.image) }} style={styles.image} onError={console.log} />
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

          <Pressable onPress={whenDislikeClicked} disabled={isNavigate}>
          <Text style={[styles.X, isDisliked && styles.activeDislike]}>X</Text>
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
              <Text style={{ fontSize: 25 }}>{isLiked ? '❤️' : '🤍'}</Text>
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
  backToSwipeBtn: {
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  backToSwipeText: {
    fontSize: 16,
    color: colors.darkPurple,
    fontWeight: '600',
  },
  loadingText: {
    textAlign: 'center',
    marginTop: 24,
    fontSize: 16,
    color: '#444',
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
  activeDislike: {
    color: '#c62828',
    fontWeight: 'bold',
  },

  likeButton: {
    paddingVertical: 10,
    marginBottom: 90,
    margin: 20
  }
},
);

export default NewDogsInformation;


