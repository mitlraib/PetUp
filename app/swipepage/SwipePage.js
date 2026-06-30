// SwipePage.js

//1.Imports:
// 1.1. React imports:

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  View, Image, Text, TextInput, TouchableOpacity, StyleSheet, StatusBar, Platform,
  Dimensions, Pressable, Alert, ScrollView} from 'react-native';
import { useRouter } from  'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import Swiper from 'react-native-deck-swiper';  // Import the Tinder-like swiper
import {useAuth} from '@/src/context/AuthContext'
import Icon from 'react-native-vector-icons/Entypo';


// 1.1. Local imports:
import { titles } from '@/src/menu/headers';
import colors from '@/src/utils/colors';
import { buildScaledFontSizes, spacing } from '@/src/utils/sizes';
import { useTypography } from '@/src/context/TypographyContext';
import arrowImage from '../../assets/images/upArrow.png'; 
import menuLineIconImage from '../../assets/images/menuLineIcon.jpg'; 
import searchIconImage from '../../assets/images/searchIcon.png'; 
import { useDogs } from '@/src/context/DogContext';
import { resolveApiAssetUrl } from '@/constants/Network';
import DogPhotoWithOrgLogo from '@/src/components/DogPhotoWithOrgLogo';
import {
  formatDogAge,
  formatDogBreed,
  formatDogSex,
} from '@/src/utils/dogDisplay';

//Functions:
const { width, height } = Dimensions.get('window');

function FilterChipRow({ label, options, styles }) {
  return (
    <View style={styles.filterRow}>
      <Text style={styles.filterRowLabel}>{label}</Text>
      <View style={styles.filterChipsRow}>
        {options.map((opt) => (
          <Pressable
            key={opt.id}
            style={[styles.filterChip, opt.active && styles.filterChipActive]}
            onPress={opt.onPress}
          >
            <Text style={[styles.filterChipText, opt.active && styles.filterChipTextActive]}>
              {opt.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function toggleExclusivePair(setA, setB, nextA) {
  setA(nextA);
  if (nextA) setB(false);
}

function getDogId(dog) {
  return String(dog?._id || dog);
}

function isDogRated(dog, user) {
  const id = getDogId(dog);
  const liked = (user?.likes || []).some((item) => getDogId(item) === id);
  const disliked = (user?.dislikes || []).some((item) => getDogId(item) === id);
  return liked || disliked;
}

const SwipePage = () => {
  const { textScale } = useTypography();
  const styles = useMemo(() => createSwipePageStyles(textScale), [textScale]);

//States:
  const [menuClicked, setMenuClicked] = useState(false);
  const [filterArrowIsPressed, setfilterArrowIsPressed] = useState(false);

  const [filerMaleChecked, setFilerMaleChecked] = useState(false);
  const [filerFemaleChecked, setFilerFemaleChecked] = useState(false);

  const [filerIndoorChecked, setFilerIndoorChecked] = useState(false);
  const [filerGardenChecked, setFilerGardenChecked] = useState(false);

  const [filerTrainedChecked, setFilerTrainedChecked] = useState(false);
  const [filerUnTrainedChecked, setFilerUnTrainedChecked] = useState(false);

  const [filerVaccinatedChecked, setFilerVaccinatedChecked] = useState(false);
  const [filerNotVaccinatedChecked, setFilerNotVaccinatedChecked] = useState(false);

  const [filerSterilizedChecked, setFilerSterilizedChecked] = useState(false);
  const [filerUnSterilizedChecked, setFilerUnSterilizedChecked] = useState(false);

  const [filerPottyTrainedChecked, setFilerPottyTrainedChecked] = useState(false);
  const [filerNotPottyTrainedChecked, setFilerNotPottyTrainedChecked] = useState(false);

  const [filerHypoallergenicChecked, setFilerHypoallergenicChecked] = useState(false);
  const [filerNotHypoallergenicChecked, setFilerNotHypoallergenicChecked] = useState(false);

  const [filerOrgChecked, setFilerOrgChecked] = useState(false);
  const [filerPrivateChecked, setFilerPrivateChecked] = useState(false);


  // const [largeChecked, setLargeChecked] = useState(false);
  // const [mediumChecked, setMediumChecked] = useState(false);
  // const [smallChecked, setSmallChecked] = useState(false);

  // const [size, setSize] = useState('');




  const router = useRouter();
  const {dogs} = useDogs()
 // const [dogsCopy,setDogsCopy] = useState([])
  const [searchQuery,setSearchQuery] = useState("")
  const [failedImageIds, setFailedImageIds] = useState({})

  const { user, setUser, logout, token } = useAuth();
  const [isNavigate,setIsNavigate]=useState(false)
  const [deckFinished, setDeckFinished] = useState(false);
  const [swiperKey, setSwiperKey] = useState(0);
  const [cardIndex, setCardIndex] = useState(0);
  const resumeFromDetailsRef = useRef(null);

 


  //Getting dog info from data base:
  /*
  useEffect(() => {
    setDogsCopy(dogs)
}, [dogs])
*/

  const handleImagePress = useCallback((dogId, tappedIndex) => {
    if (isNavigate || !dogId) return;
    setIsNavigate(true);
    resumeFromDetailsRef.current = {
      dogId: String(dogId),
      cardIndex: tappedIndex ?? cardIndex,
    };
    router.push({ pathname: '/newDogsInformation/NewDogsInformation', params: { id: String(dogId) } });
    setTimeout(() => setIsNavigate(false), 600);
  }, [router, isNavigate, cardIndex]);


  
  
  //FilterArrowIsPressed function:
  const toggleFilterPanel = useCallback(() => {
    setfilterArrowIsPressed((prev) => !prev);
  }, []);

  const clearAllFilters = useCallback(() => {
    setFilerMaleChecked(false);
    setFilerFemaleChecked(false);
    setFilerIndoorChecked(false);
    setFilerGardenChecked(false);
    setFilerTrainedChecked(false);
    setFilerUnTrainedChecked(false);
    setFilerVaccinatedChecked(false);
    setFilerNotVaccinatedChecked(false);
    setFilerPottyTrainedChecked(false);
    setFilerNotPottyTrainedChecked(false);
    setFilerHypoallergenicChecked(false);
    setFilerNotHypoallergenicChecked(false);
    setFilerSterilizedChecked(false);
    setFilerUnSterilizedChecked(false);
    setFilerOrgChecked(false);
    setFilerPrivateChecked(false);
  }, []);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filerMaleChecked || filerFemaleChecked) count += 1;
    if (filerIndoorChecked || filerGardenChecked) count += 1;
    if (filerTrainedChecked || filerUnTrainedChecked) count += 1;
    if (filerVaccinatedChecked || filerNotVaccinatedChecked) count += 1;
    if (filerPottyTrainedChecked || filerNotPottyTrainedChecked) count += 1;
    if (filerHypoallergenicChecked || filerNotHypoallergenicChecked) count += 1;
    if (filerSterilizedChecked || filerUnSterilizedChecked) count += 1;
    if (filerOrgChecked || filerPrivateChecked) count += 1;
    return count;
  }, [
    filerMaleChecked, filerFemaleChecked, filerIndoorChecked, filerGardenChecked,
    filerTrainedChecked, filerUnTrainedChecked, filerVaccinatedChecked, filerNotVaccinatedChecked,
    filerPottyTrainedChecked, filerNotPottyTrainedChecked, filerHypoallergenicChecked,
    filerNotHypoallergenicChecked, filerSterilizedChecked, filerUnSterilizedChecked,
    filerOrgChecked, filerPrivateChecked,
  ]);


//setMenuClicked:
  const whenMenuClicked = () => {
    setMenuClicked((prev) => !prev);
  };


//Menu:
const handleMenuItemPress = (title) => {
  // סגירת התפריט לפני הניוווט
  setMenuClicked(false);

  if (title === "יש לי כלב/ה למסור") {
    router.navigate('applicationForm/ApplicationFormPage');
  }
  else if (title === "כלבים שסומנו בלייק") {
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
    
    else if (title === "עמותות / אתרים " ) {
    whenMenuClicked();
  router.navigate('src/menu/AffiliatedOrganizations');
  }
    else if (title === "הגדרות") {
      whenMenuClicked();
      router.navigate('src/menu/SettingsPage');
    }
      
    else if (title === "התנתק") {
      whenMenuClicked();
      whenLogOutClicked();
    } 
      
    else {
      Alert.alert(`בחרת את הכותרת: ${title}`);
    }
  };


//Check if dog exist
  const renderCard = (dog) => {
    if (!dog) {
      return <Text>Dog data is not available.</Text>;
    }
    console.log(dog)

    return (
      <View style={styles.card}>
        
        {dog.image && isNaN(parseInt(dog.image)) && !failedImageIds[dog._id] ? (
            <DogPhotoWithOrgLogo
              dog={dog}
              imageUri={resolveApiAssetUrl(dog.image)}
              containerStyle={styles.image}
              resizeMode="contain"
              logoSize={44}
              onError={() => {
                const fixed = resolveApiAssetUrl(dog.image)
                console.log('[Dog image failed]', fixed)
                setFailedImageIds(prev => ({ ...prev, [dog._id]: true }))
              }}
            />
        ) : null}
        {(!dog.image || failedImageIds[dog._id]) && (
          <View style={[styles.image, styles.imageFallback]}>
            <Text style={styles.imageFallbackText}>אין תמונה זמינה</Text>
          </View>
        )}

        <Text
          style={[
            styles.imageName,
            {
              fontSize:
                Math.round((dog.name.length > 10 ? 23 : 30) * textScale * 10) / 10,
            },
          ]}
        >🐾 {dog.name} 🐾</Text>

        {(() => {
          const ageText = formatDogAge(dog);
          const sexText = formatDogSex(dog);
          const breedText = formatDogBreed(dog);
          return (
            <>
              {ageText ? (
                <View style={styles.tagsContainer}>
                  <Text style={styles.tagsContainerText}>גיל: {ageText}</Text>
                </View>
              ) : null}

              {sexText ? (
                <Text style={styles.tagsContainerText}>מין: {sexText}</Text>
              ) : null}

              <Text style={styles.tagsContainerText}>מיקום בארץ: {dog.location}</Text>
              {breedText ? (
                <Text style={styles.tagsContainerText}>גזע: {breedText}</Text>
              ) : null}
            </>
          );
        })()}
      
      </View>
    );
  };


  

  const dogsShown = useMemo(() => {
    let dogsFiltered = dogs
    if (filerMaleChecked) {
      dogsFiltered = dogsFiltered.filter(d => d.male)
    }
    if ( filerFemaleChecked ) {
      dogsFiltered =  dogsFiltered.filter(d => !d.male)
    }
    if (filerGardenChecked) {
      dogsFiltered =  dogsFiltered.filter(d => !d.indoor)
    }
    if (filerIndoorChecked) {
      dogsFiltered =  dogsFiltered.filter(d => d.indoor)
    }

    if (filerUnTrainedChecked) {
      dogsFiltered =  dogsFiltered.filter(d => !d.trained)
    }
    if (filerTrainedChecked) {
      dogsFiltered =  dogsFiltered.filter(d => d.trained)
    }

    if (filerNotVaccinatedChecked) {
      dogsFiltered =  dogsFiltered.filter(d => !d.vaccinated)
    }
    if (filerVaccinatedChecked) {
      dogsFiltered =  dogsFiltered.filter(d => d.vaccinated)
    }

    if (filerNotPottyTrainedChecked) {
      dogsFiltered =  dogsFiltered.filter(d => !d.pottyTrained)
    }
    if (filerPottyTrainedChecked) {
      dogsFiltered =  dogsFiltered.filter(d => d.pottyTrained)
    }

    if (filerNotHypoallergenicChecked) {
      dogsFiltered =  dogsFiltered.filter(d => !d.hypoallergenic)
    }
    if (filerHypoallergenicChecked) {
      dogsFiltered =  dogsFiltered.filter(d => d.hypoallergenic)
    }

    if (filerSterilizedChecked) {
      dogsFiltered =  dogsFiltered.filter(d => d.sterilized)
    }
    if (filerUnSterilizedChecked) {
      dogsFiltered =  dogsFiltered.filter(d => !d.sterilized)
    }
    if (filerOrgChecked) {
      dogsFiltered = dogsFiltered.filter(d => d.isOrganization)
    }
    if (filerPrivateChecked) {
      dogsFiltered = dogsFiltered.filter(d => !d.isOrganization)
    }
    if (searchQuery) {
      dogsFiltered = dogsFiltered.filter(d => d.name.toLowerCase().includes(searchQuery))
    }
    dogsFiltered = dogsFiltered.filter((dog) => !isDogRated(dog, user))
    console.log('Filtered dogs:', dogsFiltered);

    return dogsFiltered
  }, [dogs, user, searchQuery, filerMaleChecked, filerFemaleChecked, filerIndoorChecked, filerGardenChecked, filerTrainedChecked,
    filerUnTrainedChecked, filerVaccinatedChecked, filerNotVaccinatedChecked, filerPottyTrainedChecked,
  filerNotPottyTrainedChecked,filerSterilizedChecked,filerUnSterilizedChecked, filerHypoallergenicChecked, filerNotHypoallergenicChecked,
  filerOrgChecked, filerPrivateChecked])

  const handleCardTap = useCallback((tappedIndex) => {
    const dog = dogsShown[tappedIndex];
    if (dog?._id) {
      handleImagePress(dog._id, tappedIndex);
    }
  }, [dogsShown, handleImagePress]);

  const handleSwiped = useCallback((swipedIndex) => {
    setCardIndex(swipedIndex + 1);
  }, []);

  useFocusEffect(
    useCallback(() => {
      const resume = resumeFromDetailsRef.current;
      if (!resume) return;
      resumeFromDetailsRef.current = null;

      const idx = dogsShown.findIndex((d) => getDogId(d) === resume.dogId);
      const nextIndex =
        idx >= 0
          ? idx
          : Math.min(resume.cardIndex, Math.max(0, dogsShown.length - 1));

      setDeckFinished(false);
      setCardIndex(nextIndex);
      setSwiperKey((key) => key + 1);
    }, [dogsShown]),
  );
  

  //logout:
  useEffect(() => {
    if (user === null) {
      router.replace('/authentication/Login');
    }
  }, [user, router]);


  const whenLogOutClicked = () => {
    Alert.alert(
      'התנתקות',
      'בטוח שברצונך להתנתק מהחשבון?',
      [
        { text: 'ביטול', style: 'cancel' },
        {
          text: 'התנתק',
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/authentication/Login');
          },
        },
      ]
    );
  };
  

  const restartUnratedDeck = useCallback(() => {
    if (dogsShown.length === 0) {
      Alert.alert(
        'אין כלבים חדשים',
        'כבר דורגו כל הכלבים הזמינים. בקרוב יתווספו מודעות נוספות.'
      );
      return;
    }
    setDeckFinished(false);
    setCardIndex(0);
    setSwiperKey((key) => key + 1);
  }, [dogsShown.length]);

  const onDeckFinished = useCallback(() => {
    setDeckFinished(true);
  }, []);


  //Display:
  return (
    <View style={styles.container}>
      <View style={styles.header}>

        {/* Menu: */}
        <Pressable
          onPress={whenMenuClicked}
          style={styles.menuIconContainer}>
         
          <Image
            source={menuLineIconImage}
            style={styles.menuIcon}
          />

        </Pressable>

        {/* Search: */}
        <View style={styles.searchContainer}>
          <Pressable
            style={styles.filterIconBtn}
            onPress={toggleFilterPanel}
            accessibilityRole="button"
            accessibilityLabel="סינון"
          >
            <Icon name="funnel" size={22} color={colors.darkPurple} />
            {activeFilterCount > 0 ? (
              <View style={styles.filterIconBadge}>
                <Text style={styles.filterIconBadgeText}>{activeFilterCount}</Text>
              </View>
            ) : null}
          </Pressable>
          <TextInput
            style={styles.searchStyle}
            onChangeText={setSearchQuery}
            placeholder="חיפוש לפי שם..."
            placeholderTextColor={colors.inputPlaceholder}
          />
          <Image
            source={searchIconImage}
            style={styles.searchIcon}
          />
        </View>
      </View>

      {filterArrowIsPressed ? (
      <View style={styles.filterCard}>
        <View style={styles.filterCardHeader}>
          <Text style={styles.filterHeaderTitle}>סינון</Text>
          <Pressable onPress={toggleFilterPanel} hitSlop={10} style={styles.filterCloseBtn}>
            <Icon name="cross" size={22} color={colors.darkPurple} />
          </Pressable>
        </View>

          <ScrollView
            style={styles.filterCardBody}
            nestedScrollEnabled
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <FilterChipRow
              styles={styles}
              label="מין"
              options={[
                {
                  id: 'male',
                  label: 'זכר',
                  active: filerMaleChecked,
                  onPress: () => toggleExclusivePair(setFilerMaleChecked, setFilerFemaleChecked, !filerMaleChecked),
                },
                {
                  id: 'female',
                  label: 'נקבה',
                  active: filerFemaleChecked,
                  onPress: () => toggleExclusivePair(setFilerFemaleChecked, setFilerMaleChecked, !filerFemaleChecked),
                },
              ]}
            />
            <FilterChipRow
              styles={styles}
              label="סביבת מגורים"
              options={[
                {
                  id: 'indoor',
                  label: 'דירה',
                  active: filerIndoorChecked,
                  onPress: () => toggleExclusivePair(setFilerIndoorChecked, setFilerGardenChecked, !filerIndoorChecked),
                },
                {
                  id: 'garden',
                  label: 'בית עם חצר',
                  active: filerGardenChecked,
                  onPress: () => toggleExclusivePair(setFilerGardenChecked, setFilerIndoorChecked, !filerGardenChecked),
                },
              ]}
            />
            <FilterChipRow
              styles={styles}
              label="אילוף"
              options={[
                {
                  id: 'trained',
                  label: 'מאולף',
                  active: filerTrainedChecked,
                  onPress: () => toggleExclusivePair(setFilerTrainedChecked, setFilerUnTrainedChecked, !filerTrainedChecked),
                },
                {
                  id: 'untrained',
                  label: 'לא מאולף',
                  active: filerUnTrainedChecked,
                  onPress: () => toggleExclusivePair(setFilerUnTrainedChecked, setFilerTrainedChecked, !filerUnTrainedChecked),
                },
              ]}
            />
            <FilterChipRow
              styles={styles}
              label="חיסונים"
              options={[
                {
                  id: 'vaccinated',
                  label: 'מחוסן',
                  active: filerVaccinatedChecked,
                  onPress: () => toggleExclusivePair(setFilerVaccinatedChecked, setFilerNotVaccinatedChecked, !filerVaccinatedChecked),
                },
                {
                  id: 'not-vaccinated',
                  label: 'לא מחוסן',
                  active: filerNotVaccinatedChecked,
                  onPress: () => toggleExclusivePair(setFilerNotVaccinatedChecked, setFilerVaccinatedChecked, !filerNotVaccinatedChecked),
                },
              ]}
            />
            <FilterChipRow
              styles={styles}
              label="צרכים"
              options={[
                {
                  id: 'potty',
                  label: 'מחונך בחוץ',
                  active: filerPottyTrainedChecked,
                  onPress: () => toggleExclusivePair(setFilerPottyTrainedChecked, setFilerNotPottyTrainedChecked, !filerPottyTrainedChecked),
                },
                {
                  id: 'not-potty',
                  label: 'לא מחונך',
                  active: filerNotPottyTrainedChecked,
                  onPress: () => toggleExclusivePair(setFilerNotPottyTrainedChecked, setFilerPottyTrainedChecked, !filerNotPottyTrainedChecked),
                },
              ]}
            />
            <FilterChipRow
              styles={styles}
              label="אלרגיות"
              options={[
                {
                  id: 'hypo',
                  label: 'היפואלרגני',
                  active: filerHypoallergenicChecked,
                  onPress: () => toggleExclusivePair(setFilerHypoallergenicChecked, setFilerNotHypoallergenicChecked, !filerHypoallergenicChecked),
                },
                {
                  id: 'not-hypo',
                  label: 'לא היפואלרגני',
                  active: filerNotHypoallergenicChecked,
                  onPress: () => toggleExclusivePair(setFilerNotHypoallergenicChecked, setFilerHypoallergenicChecked, !filerNotHypoallergenicChecked),
                },
              ]}
            />
            <FilterChipRow
              styles={styles}
              label="סירוס / עיקור"
              options={[
                {
                  id: 'sterilized',
                  label: 'כן',
                  active: filerSterilizedChecked,
                  onPress: () => toggleExclusivePair(setFilerSterilizedChecked, setFilerUnSterilizedChecked, !filerSterilizedChecked),
                },
                {
                  id: 'not-sterilized',
                  label: 'לא',
                  active: filerUnSterilizedChecked,
                  onPress: () => toggleExclusivePair(setFilerUnSterilizedChecked, setFilerSterilizedChecked, !filerUnSterilizedChecked),
                },
              ]}
            />
            <FilterChipRow
              styles={styles}
              label="מקור המודעה"
              options={[
                {
                  id: 'org',
                  label: 'עמותה',
                  active: filerOrgChecked,
                  onPress: () => toggleExclusivePair(setFilerOrgChecked, setFilerPrivateChecked, !filerOrgChecked),
                },
                {
                  id: 'private',
                  label: 'פרטי',
                  active: filerPrivateChecked,
                  onPress: () => toggleExclusivePair(setFilerPrivateChecked, setFilerOrgChecked, !filerPrivateChecked),
                },
              ]}
            />

            <View style={styles.filterActions}>
              <Pressable style={styles.filterClearBtn} onPress={clearAllFilters}>
                <Text style={styles.filterClearBtnText}>נקה הכל</Text>
              </Pressable>
              <Pressable style={styles.filterApplyBtn} onPress={toggleFilterPanel}>
                <Text style={styles.filterApplyBtnText}>החל סינון</Text>
              </Pressable>
            </View>
          </ScrollView>
      </View>
      ) : null}

{/* swipe card: */}
      {!deckFinished && dogsShown.length > 0 ? (
      <Swiper
        key={swiperKey}
        cards={dogsShown}
        cardIndex={cardIndex}
        renderCard={(dog) => renderCard(dog)}
        onTapCard={handleCardTap}
        onTapCardDeadZone={12}
        onSwiped={handleSwiped}
        onSwipedAll={onDeckFinished}
        backgroundColor={colors.purpleIsh}
      />
      ) : null}

      {(deckFinished || dogsShown.length === 0) && (
        <View style={styles.endScreen}>
          <Text style={styles.endTitle}>
            {dogsShown.length === 0
              ? 'אין כרגע כלבים שלא דורגו 🐕'
              : 'סיימת לדפדף בכל הכלבים 🙈'}
          </Text>
          <Text style={styles.endSubtitle}>
            {dogsShown.length === 0
              ? 'כשיתווספו מודעות חדשות — הן יופיעו כאן.'
              : 'אפשר לדפדף שוב רק על כלבים שלא סומנו בלייק או דיסלייק.'}
          </Text>
          {dogsShown.length > 0 ? (
            <Pressable onPress={restartUnratedDeck} style={styles.restartButton}>
              <Text style={styles.restartButtonText}>דפדוף מחדש על כלבים שלא דורגו</Text>
            </Pressable>
          ) : null}
        </View>
      )}



{/* Menu: */}
      {menuClicked && (
        <View style={styles.menu}>
          <Pressable onPress={whenMenuClicked}>
            <Text style={styles.xStyleText}>X</Text>
          </Pressable>
          {titles.map((title, index) => (
            <Pressable key={index} onPress={() => handleMenuItemPress(title)}>
              <Text style={styles.menuText}>- {title}</Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
};

function createSwipePageStyles(textScale) {
  const fs = buildScaledFontSizes(textScale);
  const sz = (n) => Math.round(n * textScale * 10) / 10;

  return StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.purpleIsh,
    marginTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,

  },
  header: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
     marginTop: 2*(spacing.lg),
    paddingHorizontal: 6,
    zIndex: 6, // Make sure the header is above other components
  },
  menuIconContainer: {
     width: spacing.cubeSize,
     height: spacing.cubeSize,
  },
  menuIcon: {
     width: spacing.cubeSize,
     height: spacing.cubeSize,
  },
  searchContainer: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    marginTop: spacing.sm,
    marginLeft: spacing.lg,
    flex: 1,
    maxWidth: 280,
  },
  searchStyle: {
    flex: 1,
    height: spacing.xxl,
    backgroundColor: colors.white,
    borderRadius: 20,
    paddingHorizontal: spacing.sm,
    paddingBottom: 6,
    paddingTop: 6,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  searchIcon: {
    width: spacing.xl,
    height: spacing.xl,
    marginLeft: 6,
  },
  filterIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 6,
    position: 'relative',
  },
  filterIconBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    backgroundColor: colors.darkPurple,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterIconBadgeText: {
    color: colors.white,
    fontSize: sz(10),
    fontWeight: '700',
  },
  filterCard: {
    alignSelf: 'center',
    width: width - 24,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
    backgroundColor: colors.pinkIsh,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.orgBadgeBorder,
    overflow: 'hidden',
    zIndex: 5,
  },
  filterCardHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(53, 6, 62, 0.12)',
  },
  filterCloseBtn: {
    padding: 4,
  },
  filterHeaderTitle: {
    fontSize: sz(18),
    fontWeight: '700',
    color: colors.darkPurple,
    writingDirection: 'rtl',
  },
  filterCardBody: {
    maxHeight: 300,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
  },
  filterRow: {
    marginTop: spacing.sm,
  },
  filterRowLabel: {
    fontSize: sz(14),
    fontWeight: '600',
    color: colors.darkBlue,
    textAlign: 'right',
    writingDirection: 'rtl',
    marginBottom: 6,
  },
  filterChipsRow: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: colors.darkBlue,
    backgroundColor: colors.white,
  },
  filterChipActive: {
    backgroundColor: colors.darkPurple,
    borderColor: colors.darkPurple,
  },
  filterChipText: {
    fontSize: sz(13),
    color: colors.darkBlue,
    writingDirection: 'rtl',
  },
  filterChipTextActive: {
    color: colors.white,
    fontWeight: '600',
  },
  filterActions: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: 'rgba(53, 6, 62, 0.12)',
  },
  filterClearBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.darkBlue,
    alignItems: 'center',
    backgroundColor: colors.white,
  },
  filterClearBtnText: {
    fontSize: sz(15),
    color: colors.darkBlue,
    fontWeight: '600',
  },
  filterApplyBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: colors.darkPurple,
  },
  filterApplyBtnText: {
    fontSize: sz(15),
    color: colors.white,
    fontWeight: '700',
  },
  menu: {
    position: 'absolute',
    right: 0,
    width: width / 2,
    height: height,
    backgroundColor: 'white',
    padding: spacing.sm,
    paddingTop:50,
    elevation: 5, // Add shadow for Android
    shadowColor: '#000', // Add shadow for iOS
    zIndex: 7, // Ensure the menu is on top of everything
  },
 
  xStyleText: {
    color: "purple",
    fontSize: sz(22),
    marginLeft:10
  },
  menuText: {
    fontSize: sz(18),
    marginVertical: 5,
    paddingTop: 20,
    textAlign: 'right'
  },
  card: {
    width: 350,
    height:540,
    backgroundColor: colors.white,
    borderRadius: spacing.sm,
    padding: spacing.sm,
    marginTop:60,
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '70%',
    borderRadius: 5,
  },
  imageName: {
    marginTop:-50,
    fontWeight: 'bold',
    marginVertical: 5,
  },
  imageDescribe: {
    fontSize: sz(100),
    marginVertical: 5,
  },
  tagsContainer: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  tagsContainerText: {
    fontSize: sz(18),
    color: colors.textColor,
    margin: 5,
  },
  arrowButton: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    width: 30,
    height: 30,
  },
  imageButton: {
    width: 400,
    height:600,
  },
  imageFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ECECEC',
  },
  imageFallbackText: {
    color: '#666',
    fontSize: sz(16),
  },
  arrowIcon: {
    width: '100%',
    height: '100%',
  },
  endScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginTop: 20,
  },
  endTitle: {
    fontSize: sz(20),
    fontWeight: 'bold',
    textAlign: 'center',
    color: colors.darkPurple,
    marginBottom: 12,
  },
  endSubtitle: {
    fontSize: sz(16),
    textAlign: 'center',
    color: '#333',
    lineHeight: 22,
    marginBottom: 24,
  },
  restartButton: {
    backgroundColor: colors.pinkIsh,
    borderColor: colors.darkBlue,
    borderWidth: 1,
    borderRadius: 20,
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  restartButtonText: {
    fontSize: sz(16),
    color: colors.darkBlue,
    textAlign: 'center',
    fontWeight: '600',
  },
 
});
}

export default SwipePage;

