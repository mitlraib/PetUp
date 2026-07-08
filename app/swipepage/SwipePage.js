// SwipePage.js

//1.Imports:
// 1.1. React imports:

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  View, Image, Text, TextInput, TouchableOpacity, StyleSheet, Platform,
  Dimensions, Pressable, Alert, ScrollView} from 'react-native';
import { useRouter } from  'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import Swiper from 'react-native-deck-swiper';  // Import the Tinder-like swiper
import {useAuth} from '@/src/context/AuthContext'
import Icon from 'react-native-vector-icons/Entypo';
import { MaterialCommunityIcons } from '@expo/vector-icons';


// 1.1. Local imports:
import { titles } from '@/src/menu/headers';
import colors from '@/src/utils/colors';
import { buildScaledFontSizes, spacing, radii } from '@/src/utils/sizes';
import { useTypography } from '@/src/context/TypographyContext';
import { getStoredString, storeString } from '@/src/utils/storage';
import { SWIPE_TUTORIAL_KEY } from '@/src/utils/onboarding';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import arrowImage from '../../assets/images/upArrow.png'; 
import { useDogs } from '@/src/context/DogContext';
import { resolveApiAssetUrl } from '@/constants/Network';
import DogPhotoWithOrgLogo from '@/src/components/DogPhotoWithOrgLogo';
import BoneInfoPanel from '@/src/components/BoneInfoPanel';
import NamePill from '@/src/components/NamePill';
import {
  formatDogAge,
  formatDogBreed,
  formatDogSex,
} from '@/src/utils/dogDisplay';

//Functions:
const { width, height } = Dimensions.get('window');
const CARD_WIDTH = width - 32;
const BONE_PANEL_WIDTH = Math.round(CARD_WIDTH * 0.74);
const CARD_HORIZONTAL_MARGIN = 16;
const CARD_HEIGHT = Math.min(540, Math.round(height * 0.58));
const HOME_FOOTER_HEIGHT = 88;
const HEADER_TOP_NUDGE = 4;
const SWIPER_HEADER_OFFSET = spacing.sm + spacing.cubeSize + spacing.sm + 4 + HEADER_TOP_NUDGE;
const TUTORIAL_BUBBLE_WIDTH = Math.min(width - 32, 320);
const TUTORIAL_BUBBLE_EST_HEIGHT = 148;
const TUTORIAL_ARROW_SIZE = 10;

const TUTORIAL_STEPS = [
  {
    id: 'menu',
    anchor: 'menu',
    placement: 'below',
    title: 'כאן התפריט',
    text: 'מכאן מגיעים ללייקים, הגדרות, פרופיל ועוד מסכים באפליקציה.',
  },
  {
    id: 'filter',
    anchor: 'search',
    placement: 'below',
    title: 'כאן הסינון',
    text: 'כאן מחפשים לפי שם ופותחים סינון לפי מין, אילוף, מקום מגורים ועוד.',
  },
  {
    id: 'card',
    anchor: 'card',
    placement: 'above',
    title: 'זה כרטיס הכלב',
    text: 'לחיצה על הכרטיס פותחת את כל הפרטים. שם אפשר לסמן ❤️ לייק או X.',
  },
  {
    id: 'swipe',
    anchor: 'card',
    placement: 'below',
    title: 'מעבר בין כלבים',
    text: 'כדי לראות כלב נוסף, מחליקים את הכרטיס לצד.',
  },
];

function getTutorialAnchorRect(rawRect, stepId) {
  if (stepId !== 'card' && stepId !== 'swipe') return rawRect;

  const cardHeight = Math.min(rawRect.height * 0.55, height * 0.52);
  return {
    ...rawRect,
    height: cardHeight,
  };
}

function computeTutorialBubbleLayout(anchor, placement) {
  if (!anchor?.width || !anchor?.height) return null;

  const gap = 8;
  const arrow = TUTORIAL_ARROW_SIZE;
  const centerX = anchor.x + anchor.width / 2;
  let top;
  let arrowDirection;

  if (placement === 'below') {
    top = anchor.y + anchor.height + gap + arrow;
    arrowDirection = 'up';
  } else {
    top = anchor.y - gap - arrow - TUTORIAL_BUBBLE_EST_HEIGHT;
    arrowDirection = 'down';
  }

  let left = centerX - TUTORIAL_BUBBLE_WIDTH / 2;
  left = Math.max(12, Math.min(left, width - TUTORIAL_BUBBLE_WIDTH - 12));

  const arrowLeft = Math.max(
    16,
    Math.min(centerX - left - arrow, TUTORIAL_BUBBLE_WIDTH - 32),
  );

  return {
    top: Math.max(12, top),
    left,
    width: TUTORIAL_BUBBLE_WIDTH,
    arrowDirection,
    arrowLeft,
    arrowTop: arrowDirection === 'up' ? -arrow : TUTORIAL_BUBBLE_EST_HEIGHT,
  };
}

function TutorialArrow({ direction, style }) {
  const arrow = TUTORIAL_ARROW_SIZE;
  const base = {
    width: 0,
    height: 0,
    position: 'absolute',
    borderStyle: 'solid',
    backgroundColor: 'transparent',
  };

  const variant =
    direction === 'up'
      ? {
          borderLeftWidth: arrow,
          borderRightWidth: arrow,
          borderBottomWidth: arrow,
          borderLeftColor: 'transparent',
          borderRightColor: 'transparent',
          borderBottomColor: colors.darkPurple,
        }
      : {
          borderLeftWidth: arrow,
          borderRightWidth: arrow,
          borderTopWidth: arrow,
          borderLeftColor: 'transparent',
          borderRightColor: 'transparent',
          borderTopColor: colors.darkPurple,
        };

  return <View style={[base, variant, style]} />;
}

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

function FilterScrollArea({ styles, children }) {
  const [metrics, setMetrics] = useState({ contentH: 0, layoutH: 0, scrollY: 0 });

  const canScroll = metrics.contentH > metrics.layoutH + 4;
  const scrollRange = Math.max(1, metrics.contentH - metrics.layoutH);
  const thumbRatio = metrics.layoutH / Math.max(metrics.contentH, metrics.layoutH);
  const thumbHeight = Math.max(24, metrics.layoutH * thumbRatio);
  const maxThumbTop = Math.max(0, metrics.layoutH - thumbHeight);
  const thumbTop = canScroll ? (metrics.scrollY / scrollRange) * maxThumbTop : 0;
  const showMoreBelow = canScroll && metrics.scrollY < scrollRange - 6;

  return (
    <View style={styles.filterScrollWrap}>
      <ScrollView
        style={styles.filterCardBody}
        contentContainerStyle={styles.filterCardBodyContent}
        nestedScrollEnabled
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        onLayout={(event) => {
          const layoutH = event.nativeEvent.layout.height;
          setMetrics((prev) => ({ ...prev, layoutH }));
        }}
        onContentSizeChange={(_, contentH) => {
          setMetrics((prev) => ({ ...prev, contentH }));
        }}
        onScroll={(event) => {
          const scrollY = event.nativeEvent.contentOffset.y;
          setMetrics((prev) => ({ ...prev, scrollY }));
        }}
        scrollEventThrottle={16}
      >
        {children}
      </ScrollView>

      {canScroll ? (
        <View style={styles.filterScrollTrack} pointerEvents="none">
          <View style={[styles.filterScrollThumb, { height: thumbHeight, top: thumbTop }]} />
        </View>
      ) : null}

      {showMoreBelow ? (
        <View style={styles.filterScrollMoreHint} pointerEvents="none">
          <Icon name="chevron-down" size={18} color={colors.darkPurple} />
        </View>
      ) : null}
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
  const insets = useSafeAreaInsets();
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
  const menuTutorialRef = useRef(null);
  const searchTutorialRef = useRef(null);
  const searchInputRef = useRef(null);
  const cardTutorialRef = useRef(null);
  const [tutorialVisible, setTutorialVisible] = useState(false);
  const [tutorialStepIndex, setTutorialStepIndex] = useState(0);
  const [tutorialAnchorRect, setTutorialAnchorRect] = useState(null);
  const [tutorialBubbleLayout, setTutorialBubbleLayout] = useState(null);
  const [swiperAreaHeight, setSwiperAreaHeight] = useState(0);

  const onSwiperAreaLayout = useCallback((event) => {
    setSwiperAreaHeight(event.nativeEvent.layout.height);
  }, []);

  const swiperCardLayout = useMemo(() => {
    const footerReserve = HOME_FOOTER_HEIGHT + 26;
    const fallbackArea = Math.max(0, height - insets.top - 1 - SWIPER_HEADER_OFFSET - footerReserve);
    const areaHeight = swiperAreaHeight > 0 ? swiperAreaHeight : fallbackArea;
    const top = Math.max(0, Math.round((areaHeight - CARD_HEIGHT) / 2) - 42);
    const marginBottom = Math.max(0, height - top * 2 - CARD_HEIGHT);
    return { top, height: CARD_HEIGHT, marginBottom };
  }, [swiperAreaHeight, insets.top, filterArrowIsPressed]);

  const dogsShown = useMemo(() => {
    let dogsFiltered = dogs ?? [];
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
      dogsFiltered = dogsFiltered.filter(d => (d.name ?? '').toLowerCase().includes(searchQuery))
    }
    dogsFiltered = dogsFiltered.filter((dog) => !isDogRated(dog, user))

    return dogsFiltered
  }, [dogs, user, searchQuery, filerMaleChecked, filerFemaleChecked, filerIndoorChecked, filerGardenChecked, filerTrainedChecked,
    filerUnTrainedChecked, filerVaccinatedChecked, filerNotVaccinatedChecked, filerPottyTrainedChecked,
  filerNotPottyTrainedChecked,filerSterilizedChecked,filerUnSterilizedChecked, filerHypoallergenicChecked, filerNotHypoallergenicChecked,
  filerOrgChecked, filerPrivateChecked]);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      getStoredString(SWIPE_TUTORIAL_KEY).then((value) => {
        if (!cancelled && value !== '1') {
          setTutorialVisible(true);
          setTutorialStepIndex(0);
        }
      });
      return () => {
        cancelled = true;
      };
    }, []),
  );

  const closeTutorial = useCallback(() => {
    setTutorialVisible(false);
    setTutorialAnchorRect(null);
    setTutorialBubbleLayout(null);
    void storeString(SWIPE_TUTORIAL_KEY, '1');
  }, []);

  const nextTutorialStep = useCallback(() => {
    if (tutorialStepIndex >= TUTORIAL_STEPS.length - 1) {
      closeTutorial();
      return;
    }
    setTutorialStepIndex((prev) => prev + 1);
  }, [closeTutorial, tutorialStepIndex]);

  const tutorialAnchorRefs = useMemo(
    () => ({
      menu: menuTutorialRef,
      search: searchTutorialRef,
      card: cardTutorialRef,
    }),
    [],
  );

  const refineTutorialBubbleAbove = useCallback((bubbleHeight) => {
    const step = TUTORIAL_STEPS[tutorialStepIndex];
    if (!tutorialAnchorRect || step?.placement !== 'above' || !bubbleHeight) return;

    const gap = 8;
    const arrow = TUTORIAL_ARROW_SIZE;
    const centerX = tutorialAnchorRect.x + tutorialAnchorRect.width / 2;
    const top = tutorialAnchorRect.y - gap - arrow - bubbleHeight;
    let left = centerX - TUTORIAL_BUBBLE_WIDTH / 2;
    left = Math.max(12, Math.min(left, width - TUTORIAL_BUBBLE_WIDTH - 12));
    const arrowLeft = Math.max(
      16,
      Math.min(centerX - left - arrow, TUTORIAL_BUBBLE_WIDTH - 32),
    );

    setTutorialBubbleLayout({
      top: Math.max(12, top),
      left,
      width: TUTORIAL_BUBBLE_WIDTH,
      arrowDirection: 'down',
      arrowLeft,
      arrowTop: bubbleHeight,
    });
  }, [tutorialAnchorRect, tutorialStepIndex]);

  const measureTutorialAnchor = useCallback(() => {
    const step = TUTORIAL_STEPS[tutorialStepIndex];
    const anchorRef = tutorialAnchorRefs[step?.anchor];
    if (!anchorRef?.current) return;

    anchorRef.current.measureInWindow((x, y, w, h) => {
      if (!w || !h) return;
      const anchor = getTutorialAnchorRect({ x, y, width: w, height: h }, step.id);
      setTutorialAnchorRect(anchor);
      setTutorialBubbleLayout(computeTutorialBubbleLayout(anchor, step.placement));
    });
  }, [tutorialAnchorRefs, tutorialStepIndex]);

  useEffect(() => {
    if (!tutorialVisible) return undefined;

    setTutorialAnchorRect(null);
    setTutorialBubbleLayout(null);

    const run = () => measureTutorialAnchor();
    run();
    const t1 = setTimeout(run, 120);
    const t2 = setTimeout(run, 320);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [
    tutorialVisible,
    tutorialStepIndex,
    filterArrowIsPressed,
    dogsShown.length,
    deckFinished,
    measureTutorialAnchor,
  ]);

 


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
    else if (title === "פינת טיפים") {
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

    return (
      <View style={styles.cardShell}>
      <View style={styles.card}>
        <View style={styles.photoBlock}>
          {dog.image && isNaN(parseInt(dog.image)) && !failedImageIds[dog._id] ? (
              <DogPhotoWithOrgLogo
                dog={dog}
                imageUri={resolveApiAssetUrl(dog.image)}
                containerStyle={styles.image}
                resizeMode="cover"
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
          <NamePill
            name={dog.name}
            style={styles.namePillOverlap}
            textStyle={{
              fontSize:
                Math.round(((dog.name?.length ?? 0) > 10 ? 17 : 20) * textScale * 10) / 10,
            }}
          />
        </View>

        {(() => {
          const ageText = formatDogAge(dog);
          const sexText = formatDogSex(dog);
          const breedText = formatDogBreed(dog);
          return (
            <BoneInfoPanel style={styles.bonePanel} contentStyle={styles.boneContent}>
              {ageText ? (
                <Text style={styles.tagsContainerText}>
                  גיל: <Text style={styles.tagsValue}>{ageText}</Text>
                </Text>
              ) : null}

              {sexText ? (
                <Text style={styles.tagsContainerText}>
                  מין: <Text style={styles.tagsValue}>{sexText}</Text>
                </Text>
              ) : null}

              <Text style={styles.tagsContainerText}>
                מיקום בארץ: <Text style={styles.tagsValue}>{dog.location}</Text>
              </Text>
              {breedText ? (
                <Text style={styles.tagsContainerText}>
                  גזע: <Text style={styles.tagsValue}>{breedText}</Text>
                </Text>
              ) : null}
            </BoneInfoPanel>
          );
        })()}
      
      </View>
      </View>
    );
  };


  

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

  const openLikedDogs = useCallback(() => {
    router.navigate('src/menu/MyLikedDogs');
  }, [router]);

  const openDislikedDogs = useCallback(() => {
    router.navigate('src/menu/DislikedDogsHistory');
  }, [router]);


  //Display:
  return (
    <View style={styles.container}>
      <View style={styles.header}>

        <Pressable
          ref={menuTutorialRef}
          collapsable={false}
          onPress={whenMenuClicked}
          style={styles.headerIconBtn}
          accessibilityRole="button"
          accessibilityLabel="תפריט"
        >
          <Icon name="menu" size={22} color={colors.darkPurple} />
        </Pressable>

        <Pressable
          style={styles.headerIconBtn}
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

        <View ref={searchTutorialRef} collapsable={false} style={styles.searchGroup}>
          <View style={styles.searchContainer}>
            <TextInput
              ref={searchInputRef}
              style={styles.searchStyle}
              onChangeText={setSearchQuery}
              placeholder="חיפוש לפי שם"
              placeholderTextColor={colors.inputPlaceholder}
            />
          </View>
          <Pressable
            style={styles.headerIconBtn}
            onPress={() => searchInputRef.current?.focus()}
            accessibilityRole="button"
            accessibilityLabel="חיפוש"
          >
            <Icon name="magnifying-glass" size={22} color={colors.darkPurple} />
          </Pressable>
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

          <FilterScrollArea styles={styles}>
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
          </FilterScrollArea>
      </View>
      ) : null}

{/* swipe card: */}
      {!deckFinished && dogsShown.length > 0 ? (
      <View
        ref={cardTutorialRef}
        collapsable={false}
        style={styles.swiperArea}
        onLayout={onSwiperAreaLayout}
        pointerEvents="box-none"
      >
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
          marginTop={0}
          marginBottom={swiperCardLayout.marginBottom}
          cardVerticalMargin={swiperCardLayout.top}
          cardHorizontalMargin={CARD_HORIZONTAL_MARGIN}
          cardStyle={{ height: swiperCardLayout.height }}
          containerStyle={styles.swiperInnerContainer}
        />
      </View>
      ) : (deckFinished || dogsShown.length === 0) ? (
        <View style={styles.endScreen}>
          <Text style={styles.endTitle}>
            {dogsShown.length === 0 ? 'מצטערים, אין כאן כלבים שעומדים בקריטריונים 🐕' : 'כבר ראית את כל הכלבים! 🐾'}
          </Text>
          {dogsShown.length > 0 ? (
            <View style={styles.endActions}>
              <Pressable onPress={restartUnratedDeck} style={styles.restartButton}>
                <Text style={styles.restartButtonText}>אני רוצה שוב !</Text>
              </Pressable>
              <Pressable onPress={openLikedDogs} style={styles.secondaryEndButton}>
                <Text style={styles.secondaryEndButtonText}>לרשימת הכלבים שאהבתי</Text>
              </Pressable>
              <Pressable onPress={openDislikedDogs} style={styles.secondaryEndButton}>
                <Text style={styles.secondaryEndButtonText}>לרשימת הכלבים שסימנתי ב-X</Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      ) : null}

      <View style={styles.homeFooter}>
        <View style={styles.homeFooterTextWrap}>
          <Text style={styles.homeFooterTitle}>דפדפו בחופשיות, האהבה שלכם נמצאת בכל צד</Text>
          <Text style={styles.homeFooterText}>
            הסווייפ באפליקציה נועד רק כדי להכווין לכלב רלוונטי לכל פרופיל, לשאול את הפרטים ולהרגיש מי הכלב שבאמת עוד
            יכול להיות חלק הבא במשפחה שלכם.
          </Text>
        </View>
        <View style={styles.homeFooterPawWrap}>
          <View style={styles.homeFooterPaw}>
            <MaterialCommunityIcons
              name="paw-outline"
              size={36}
              color={colors.darkPurple}
            />
          </View>
        </View>
      </View>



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

      {tutorialVisible ? (
        <View style={styles.tutorialOverlay} pointerEvents="box-none">
          <Pressable style={styles.tutorialBackdrop} onPress={closeTutorial} />

          {tutorialAnchorRect ? (
            <View
              pointerEvents="none"
              style={[
                styles.tutorialHighlight,
                {
                  left: tutorialAnchorRect.x - 5,
                  top: tutorialAnchorRect.y - 5,
                  width: tutorialAnchorRect.width + 10,
                  height: tutorialAnchorRect.height + 10,
                },
              ]}
            />
          ) : null}

          {tutorialBubbleLayout ? (
            <View
              style={[
                styles.tutorialBubble,
                {
                  top: tutorialBubbleLayout.top,
                  left: tutorialBubbleLayout.left,
                  width: tutorialBubbleLayout.width,
                },
              ]}
              onLayout={(event) => {
                const bubbleHeight = event.nativeEvent.layout.height;
                const step = TUTORIAL_STEPS[tutorialStepIndex];
                if (step?.placement === 'above') {
                  refineTutorialBubbleAbove(bubbleHeight);
                }
              }}
            >
              <TutorialArrow
                direction={tutorialBubbleLayout.arrowDirection}
                style={{
                  left: tutorialBubbleLayout.arrowLeft,
                  top: tutorialBubbleLayout.arrowTop,
                }}
              />
              <Text style={styles.tutorialTitle}>
                {TUTORIAL_STEPS[tutorialStepIndex]?.title}
              </Text>
              <Text style={styles.tutorialText}>
                {TUTORIAL_STEPS[tutorialStepIndex]?.text}
              </Text>
              <View style={styles.tutorialActions}>
                <Pressable onPress={closeTutorial} style={styles.tutorialSecondaryBtn}>
                  <Text style={styles.tutorialSecondaryBtnText}>סגור</Text>
                </Pressable>
                <Pressable onPress={nextTutorialStep} style={styles.tutorialPrimaryBtn}>
                  <Text style={styles.tutorialPrimaryBtnText}>
                    {tutorialStepIndex === TUTORIAL_STEPS.length - 1 ? 'סיימתי' : 'הבא'}
                  </Text>
                </Pressable>
              </View>
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
};

function createSwipePageStyles(textScale, cardHeight = CARD_HEIGHT) {
  const fs = buildScaledFontSizes(textScale);
  const sz = (n) => Math.round(n * textScale * 10) / 10;

  return StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.purpleIsh,
  },
  header: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: spacing.sm + HEADER_TOP_NUDGE,
    paddingHorizontal: 14,
    paddingTop: 2,
    zIndex: 6,
  },
  headerIconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.cardBorder,
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.12,
        shadowRadius: 3,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  searchGroup: {
    flex: 1,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
    minWidth: 0,
  },
  searchContainer: {
    flex: 1,
    backgroundColor: colors.pinkIsh,
    borderRadius: radii.pill,
    paddingHorizontal: 16,
    height: 44,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(74, 44, 110, 0.08)',
  },
  searchStyle: {
    flex: 1,
    height: 40,
    backgroundColor: 'transparent',
    paddingVertical: 0,
    textAlign: 'right',
    writingDirection: 'rtl',
    color: colors.text,
    fontSize: sz(15),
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
    width: Math.min(width - 40, 360),
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1.5,
    borderColor: colors.cardBorder,
    overflow: 'hidden',
    zIndex: 8,
  },
  filterCardHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(53, 6, 62, 0.12)',
    position: 'relative',
  },
  filterCloseBtn: {
    padding: 4,
    position: 'absolute',
    left: spacing.md,
  },
  filterHeaderTitle: {
    fontSize: sz(18),
    fontWeight: '700',
    color: colors.darkPurple,
    writingDirection: 'rtl',
    textAlign: 'center',
  },
  filterCardBody: {
    maxHeight: 300,
  },
  filterCardBodyContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    alignItems: 'center',
  },
  filterScrollWrap: {
    position: 'relative',
  },
  filterScrollTrack: {
    position: 'absolute',
    right: 6,
    top: 10,
    bottom: 10,
    width: 4,
    borderRadius: 3,
    backgroundColor: 'rgba(53, 6, 62, 0.14)',
  },
  filterScrollThumb: {
    position: 'absolute',
    right: 0,
    width: 4,
    borderRadius: 3,
    backgroundColor: colors.darkPurple,
  },
  filterScrollMoreHint: {
    position: 'absolute',
    bottom: 2,
    left: 0,
    right: 0,
    alignItems: 'center',
    opacity: 0.85,
  },
  filterRow: {
    marginTop: spacing.sm,
    width: '100%',
    alignItems: 'center',
  },
  filterRowLabel: {
    fontSize: sz(14),
    fontWeight: '600',
    color: colors.darkBlue,
    textAlign: 'center',
    writingDirection: 'rtl',
    marginBottom: 6,
  },
  filterChipsRow: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
    width: '100%',
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.pill,
    borderWidth: 1.5,
    borderColor: colors.darkBlue,
    backgroundColor: colors.surfaceMuted,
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
    borderTopColor: 'rgba(74, 44, 110, 0.12)',
  },
  filterClearBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: radii.pill,
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  filterClearBtnText: {
    color: colors.darkPurple,
    fontWeight: '600',
    fontSize: sz(14),
  },
  filterApplyBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: radii.pill,
    alignItems: 'center',
    backgroundColor: colors.darkPurple,
  },
  filterApplyBtnText: {
    color: colors.white,
    fontWeight: '700',
    fontSize: sz(14),
  },
  menu: {
    position: 'absolute',
    right: 0,
    width: width / 2,
    height: height,
    backgroundColor: colors.surface,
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
  cardShell: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    width: CARD_WIDTH,
    height: cardHeight,
    backgroundColor: colors.pinkIsh,
    borderRadius: radii.xl,
    paddingHorizontal: 12,
    paddingTop: 14,
    paddingBottom: 14,
    alignItems: 'center',
    alignSelf: 'center',
    borderWidth: 1.8,
    borderColor: colors.darkPurple,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 5,
    overflow: 'visible',
  },
  cardBody: {
    width: '100%',
    alignItems: 'center',
    marginTop: 0,
  },
  photoBlock: {
    width: '100%',
    height: '55%',
    position: 'relative',
    zIndex: 2,
  },
  namePillOverlap: {
    position: 'absolute',
    bottom: -14,
    alignSelf: 'center',
    left: '16%',
    right: '16%',
  },
  boneContent: {
    width: '52%',
    paddingVertical: 10,
    paddingHorizontal: 0,
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: radii.lg,
    overflow: 'hidden',
    borderWidth: 1.4,
    borderColor: colors.darkPurple,
  },
  imageName: {
    marginTop: 2,
    marginBottom: 2,
    fontWeight: 'bold',
    textAlign: 'center',
    width: '100%',
    writingDirection: 'rtl',
    color: colors.text,
  },
  imageDescribe: {
    fontSize: sz(100),
    marginVertical: 5,
  },
  tagsContainer: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    justifyContent: 'center',
    width: '100%',
  },
  tagsContainerText: {
    fontSize: sz(12.5),
    color: colors.text,
    marginVertical: 0,
    lineHeight: sz(16),
    textAlign: 'right',
    width: '100%',
    writingDirection: 'rtl',
  },
  tagsValue: {
    color: colors.text,
    fontWeight: '700',
  },
  bonePanel: {
    marginTop: 14,
    width: BONE_PANEL_WIDTH,
    aspectRatio: 1000 / 520,
    alignSelf: 'center',
    justifyContent: 'center',
  },
  homeFooter: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 46,
    minHeight: HOME_FOOTER_HEIGHT,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: 22,
    paddingTop: 2,
    paddingBottom: 16,
    gap: 14,
    zIndex: 3,
  },
  homeFooterTextWrap: {
    flex: 1,
    alignItems: 'flex-end',
    paddingTop: 6,
  },
  homeFooterTitle: {
    color: colors.text,
    fontSize: sz(14.5),
    fontWeight: '700',
    textAlign: 'right',
    writingDirection: 'rtl',
    marginBottom: 4,
  },
  homeFooterText: {
    color: colors.textMuted,
    fontSize: sz(11.5),
    lineHeight: sz(15.5),
    textAlign: 'right',
    writingDirection: 'rtl',
    maxWidth: 270,
  },
  homeFooterPawWrap: {
    width: 64,
    height: 72,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  homeFooterPaw: {
    width: 58,
    height: 58,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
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
  endActions: {
    width: '100%',
    alignItems: 'center',
    gap: 12,
    marginTop: 12,
  },
  restartButton: {
    backgroundColor: colors.white,
    borderColor: colors.darkPurple,
    borderWidth: 1,
    borderRadius: 20,
    paddingVertical: 14,
    paddingHorizontal: 20,
    width: '100%',
    maxWidth: 320,
  },
  restartButtonText: {
    fontSize: sz(16),
    color: colors.darkPurple,
    textAlign: 'center',
    fontWeight: '600',
    writingDirection: 'rtl',
  },
  secondaryEndButton: {
    backgroundColor: colors.white,
    borderColor: colors.darkPurple,
    borderWidth: 1,
    borderRadius: 20,
    paddingVertical: 14,
    paddingHorizontal: 20,
    width: '100%',
    maxWidth: 320,
  },
  secondaryEndButtonText: {
    fontSize: sz(16),
    color: colors.darkPurple,
    textAlign: 'center',
    fontWeight: '600',
    writingDirection: 'rtl',
  },
  tutorialOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 20,
  },
  tutorialBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  tutorialHighlight: {
    position: 'absolute',
    borderRadius: 14,
    borderWidth: 2,
    borderColor: colors.white,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  swiperArea: {
    flex: 1,
    zIndex: 1,
  },
  swiperInnerContainer: {
    top: 0,
    zIndex: 1,
  },
  tutorialBubble: {
    position: 'absolute',
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 16,
    borderWidth: 2,
    borderColor: colors.darkPurple,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 8,
  },
  tutorialTitle: {
    fontSize: sz(18),
    fontWeight: '700',
    color: colors.darkPurple,
    textAlign: 'center',
    writingDirection: 'rtl',
    marginBottom: 8,
  },
  tutorialText: {
    fontSize: sz(14),
    color: colors.darkBlue,
    textAlign: 'center',
    writingDirection: 'rtl',
    lineHeight: 22,
  },
  tutorialActions: {
    flexDirection: 'row-reverse',
    justifyContent: 'center',
    gap: 10,
    marginTop: 14,
  },
  tutorialPrimaryBtn: {
    backgroundColor: colors.darkPurple,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 18,
  },
  tutorialPrimaryBtnText: {
    color: colors.white,
    fontSize: sz(14),
    fontWeight: '700',
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  tutorialSecondaryBtn: {
    backgroundColor: colors.pinkIsh,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 18,
  },
  tutorialSecondaryBtnText: {
    color: colors.darkPurple,
    fontSize: sz(14),
    fontWeight: '700',
    textAlign: 'center',
    writingDirection: 'rtl',
  },
 
});
}

export default SwipePage;

