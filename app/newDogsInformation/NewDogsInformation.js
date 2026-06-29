import React, { useState, useEffect,useCallback } from 'react';
import {
  View, ScrollView, Image, Text, TextInput, StyleSheet, Dimensions,
  Pressable, Alert, Linking} from 'react-native';
import { useRouter } from 'expo-router';
import { useLocalSearchParams } from 'expo-router';
import { getApiBaseUrl, resolveApiAssetUrl } from "@/constants/Network";
import axios from 'axios';
import _ from 'lodash';

import { titles } from '@/src/menu/headers';
import colors from '@/src/utils/colors';
import { useAuth } from '@/src/context/AuthContext';
import { useDogs } from '@/src/context/DogContext';
import {
  formatBoolField,
  formatDogAge,
  formatDogBreed,
  formatDogSex,
  formatDogSize,
  isOrganizationDog,
} from '@/src/utils/dogDisplay';

const { width, height } = Dimensions.get('window');

const renderTagRow = (...texts) => {
  const items = texts.filter(Boolean);
  if (!items.length) return null;
  return (
    <View style={styles.tagsContainer}>
      {items.map((text, index) => (
        <Text key={index} style={styles.tagsContainerText}>{text}</Text>
      ))}
    </View>
  );
};

const renderLabeledRow = (label, value) => {
  if (!value) return null;
  return (
    <View style={styles.tagsContainer}>
      <Text style={styles.tagsContainerText}>{label}: {value}</Text>
    </View>
  );
};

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
    if (router.canGoBack()) {
      router.back()
    } else {
      router.replace('/swipepage/SwipePage')
    }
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

      {dog && (() => {
        const ageText = formatDogAge(dog);
        const sexText = formatDogSex(dog);
        const breedText = formatDogBreed(dog);
        const sizeText = formatDogSize(dog, dog.male !== false);
        const isMale = dog.male !== false;

        return (
        <View style={styles.card}>
          <Image source={{ uri: resolveApiAssetUrl(dog.image) }} style={styles.image} onError={console.log} />
          <Text style={styles.imageName}>❤️ {dog.name} ❤️</Text>
          {isOrganizationDog(dog) ? (
            <View style={styles.orgBadge}>
              <Text style={styles.orgBadgeText}>מעמותה</Text>
            </View>
          ) : null}
          <Text style={styles.imageDescribe}>{dog.description}</Text>

          {renderLabeledRow('גיל', ageText)}
          {renderLabeledRow('מין', sexText)}

          {renderTagRow(
            formatBoolField(
              dog.indoor,
              isMale ? '✔ מתאים לדירה' : '✔ מתאימה לדירה',
              isMale ? '✔ מתאים לבית עם גינה' : '✔ מתאימה לבית עם גינה'
            ),
            formatBoolField(
              dog.trained,
              isMale ? '✔ מאולף' : '✔ מאולפת',
              isMale ? '✔ לא מאולף' : '✔ לא מאולפת'
            )
          )}

          {renderTagRow(
            formatBoolField(
              dog.vaccinated,
              isMale ? '✔ מחוסן' : '✔ מחוסנת',
              isMale ? '✔ לא מחוסן' : '✔ לא מחוסנת'
            ),
            formatBoolField(
              dog.pottyTrained,
              isMale ? '✔ מחונך לצרכים בחוץ' : '✔ מחונכת לצרכים בחוץ',
              isMale ? '✔ לא מחונך לצרכים בחוץ' : '✔ לא מחונכת לצרכים בחוץ'
            )
          )}

          {renderTagRow(
            formatBoolField(
              dog.hypoallergenic,
              isMale ? '✔ היפואלרגני' : '✔ היפואלרגנית',
              isMale ? '✔ לא היפואלרגני' : '✔ לא היפואלרגנית'
            )
          )}

          {renderTagRow(
            formatBoolField(
              dog.sterilized,
              isMale ? '✔ מסורס' : '✔ מעוקרת',
              isMale ? '✔ לא מסורס' : '✔ לא מעוקרת'
            ),
            sizeText ? `✔ ${sizeText}` : null
          )}
          <View style={{ alignSelf: 'center' }}>

            <Text style={styles.tagsContainerText}>מיקום בארץ: {dog.location}</Text>
            {breedText ? (
              <Text style={styles.tagsContainerText}>גזע: {breedText}</Text>
            ) : null}
            <Text style={styles.tagsContainerText}>
              {isOrganizationDog(dog) ? 'שם העמותה' : 'שם איש קשר'}: {dog.contactName}
            </Text>
            <Text style={styles.tagsContainerText}>מספר טלפון של איש קשר: {dog.contactTel}</Text>

          </View>
          {isOrganizationDog(dog) && dog.organizationWebsite ? (
            <Pressable onPress={async () => {
              const url = dog.organizationWebsite.trim();
              const normalized = url.startsWith('http') ? url : `https://${url}`;
              await Linking.openURL(normalized);
            }}>
              <Text style={styles.linkText}>בקרו באתר העמותה</Text>
            </Pressable>
          ) : dog.owner ? (
          <Pressable
          onPress={() => router.push({pathname: "/newDogsInformation/UserProfile", params: {userId: dog.owner}})} >
          <Text style={styles.linkText}> בקר בפרופיל של הבעלים   </Text>
        </Pressable>
          ) : null}

          <View style={styles.actionsRow}>

          <Pressable onPress={whenDislikeClicked} disabled={isNavigate} style={styles.actionButton}>
          <Text style={[styles.X, isDisliked && styles.activeDislike]}>X</Text>
        </Pressable>

            <Pressable onPress={whenMessegeClicked} style={styles.actionButton}>
              <Image
                source={require('../../assets/images/messegeIkon.png')}
                style={styles.messegeIcon}
              />
            </Pressable>


            <Pressable
              style={[styles.actionButton, styles.likeButton]}
              onPress={whenLikedClicked}
            >
              <Text style={styles.likeIcon}>{isLiked ? '❤️' : '🤍'}</Text>
            </Pressable>



          </View>
        </View>
        );
      })()}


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
  orgBadge: {
    alignSelf: 'center',
    backgroundColor: colors.orgBadgeBg,
    borderWidth: 1.5,
    borderColor: colors.orgBadgeBorder,
    paddingHorizontal: 11,
    paddingVertical: 4,
    borderRadius: 10,
    marginBottom: 6,
  },
  orgBadgeText: {
    color: colors.orgBadgeText,
    fontSize: 12,
    fontWeight: '600',
  },
  linkText: {
    fontSize: 16,
    marginRight: 10,
    textAlign: 'center',
    padding: 10,
    color: colors.darkPurple,
    textDecorationLine: 'underline',
    fontWeight: '600',
  },
  messegeIcon: {
    width: 35,
    height: 35,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    width: '100%',
    marginTop: 20,
    marginBottom: 48,
    gap: 36,
  },
  actionButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 52,
    minHeight: 52,
  },
  X: {
    fontSize: 28,
    textAlign: 'center',
    color: colors.darkPurple,
  },
  activeDislike: {
    color: '#c62828',
    fontWeight: 'bold',
  },
  likeButton: {
    margin: 0,
    padding: 0,
  },
  likeIcon: {
    fontSize: 28,
    textAlign: 'center',
  },
},
);

export default NewDogsInformation;


