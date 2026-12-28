import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { View, ScrollView, Image, Dimensions, Pressable, Linking } from 'react-native';
import { StyleSheet, Text, TextInput } from '@/src/i18n/ui';
import { Alert } from '@/src/utils/crossPlatformAlert';
import { useRouter } from 'expo-router';
import { useLocalSearchParams } from 'expo-router';
import { getApiBaseUrl, resolveApiAssetUrl } from "@/constants/Network";
import DogPhotoWithOrgLogo from '@/src/components/DogPhotoWithOrgLogo';
import BoneInfoPanel from '@/src/components/BoneInfoPanel';
import NamePill from '@/src/components/NamePill';
import axios from 'axios';
import _ from 'lodash';

import { titles } from '@/src/menu/headers';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import colors from '@/src/utils/colors';
import { radii } from '@/src/utils/sizes';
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
import { hasCompletedDetailsTutorial, markDetailsTutorialSeen } from '@/src/utils/onboarding';

const { width, height } = Dimensions.get('window');
const BONE_PANEL_WIDTH = Math.round((width - 28) * 0.92);
const TUTORIAL_BUBBLE_WIDTH = Math.min(width - 32, 320);
const TUTORIAL_BUBBLE_EST_HEIGHT = 148;
const TUTORIAL_ARROW_SIZE = 10;

const DETAILS_TUTORIAL_STEPS = [
  {
    id: 'like',
    anchor: 'like',
    placement: 'above',
    title: 'כאן לוחצים לייק',
    text: 'כאן אפשר לסמן ❤️ ולהוסיף את הכלב לרשימת הלייקים.',
  },
  {
    id: 'dislike',
    anchor: 'dislike',
    placement: 'above',
    title: 'כאן דיסלייק',
    text: 'כאן אפשר לסמן X אם הכלב פחות מתאים.',
  },
];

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

const normalizeTagText = (text) => String(text || '').replace(/^✔\s*/, '').trim();

const renderTagRow = (...texts) => {
  const items = texts.filter(Boolean);
  if (!items.length) return null;
  return (
    <View style={styles.tagsContainer}>
      {items.map((text, index) => (
        <View key={index} style={styles.tagChip}>
          <Text style={styles.tagChipText}>{normalizeTagText(text)}</Text>
        </View>
      ))}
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
  const scrollViewRef = useRef(null);
  const likeTutorialRef = useRef(null);
  const dislikeTutorialRef = useRef(null);
  const [tutorialVisible, setTutorialVisible] = useState(false);
  const [tutorialStepIndex, setTutorialStepIndex] = useState(0);
  const [tutorialAnchorRect, setTutorialAnchorRect] = useState(null);
  const [tutorialBubbleLayout, setTutorialBubbleLayout] = useState(null);

  const tutorialAnchorRefs = useMemo(
    () => ({
      like: likeTutorialRef,
      dislike: dislikeTutorialRef,
    }),
    [],
  );

  const closeTutorial = useCallback(() => {
    setTutorialVisible(false);
    setTutorialAnchorRect(null);
    setTutorialBubbleLayout(null);
    void markDetailsTutorialSeen(user?._id);
  }, [user?._id]);

  const nextTutorialStep = useCallback(() => {
    if (tutorialStepIndex >= DETAILS_TUTORIAL_STEPS.length - 1) {
      closeTutorial();
      return;
    }
    setTutorialStepIndex((prev) => prev + 1);
  }, [closeTutorial, tutorialStepIndex]);

  const refineTutorialBubbleAbove = useCallback((bubbleHeight) => {
    const step = DETAILS_TUTORIAL_STEPS[tutorialStepIndex];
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
    const step = DETAILS_TUTORIAL_STEPS[tutorialStepIndex];
    const anchorRef = tutorialAnchorRefs[step?.anchor];
    if (!anchorRef?.current) return;

    anchorRef.current.measureInWindow((x, y, w, h) => {
      if (!w || !h) return;
      const anchor = { x, y, width: w, height: h };
      setTutorialAnchorRect(anchor);
      setTutorialBubbleLayout(computeTutorialBubbleLayout(anchor, step.placement));
    });
  }, [tutorialAnchorRefs, tutorialStepIndex]);

  useEffect(() => {
    if (!dog) return undefined;
    const userId = user?._id;
    if (!userId) return undefined;

    let cancelled = false;
    hasCompletedDetailsTutorial(userId).then((done) => {
      if (!cancelled && !done) {
        setTutorialVisible(true);
        setTutorialStepIndex(0);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [dog, user?._id]);

  useEffect(() => {
    if (!tutorialVisible || !dog) return undefined;

    setTutorialAnchorRect(null);
    setTutorialBubbleLayout(null);
    scrollViewRef.current?.scrollToEnd({ animated: true });

    const run = () => measureTutorialAnchor();
    const t1 = setTimeout(run, 180);
    const t2 = setTimeout(run, 420);
    const t3 = setTimeout(run, 700);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [tutorialVisible, tutorialStepIndex, dog, measureTutorialAnchor]);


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
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={whenMenuClicked} style={styles.menuIconContainer}>
          <Image
            source={require('../../assets/images/menuLineIcon.jpg')}
            style={styles.menuIcon}
          />
        </Pressable>
        <Pressable onPress={goBackToSwipe} disabled={isNavigate} style={styles.backToSwipeBtn}>
          <Text style={styles.backToSwipeText}>← חזרה לעמוד הראשי</Text>
        </Pressable>
       
      </View>

      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >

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
          <View style={styles.photoBlock}>
            <DogPhotoWithOrgLogo
              dog={dog}
              imageUri={resolveApiAssetUrl(dog.image)}
              containerStyle={styles.image}
              resizeMode="cover"
            />
            <NamePill name={dog.name} style={styles.namePillOverlap} />
          </View>
          <BoneInfoPanel style={styles.bonePanel} contentStyle={styles.boneContent}>
            {ageText ? (
              <Text style={styles.boneTagsText}>
                גיל: <Text style={styles.tagsValue}>{ageText}</Text>
              </Text>
            ) : null}
            {sexText ? (
              <Text style={styles.boneTagsText}>
                מין: <Text style={styles.tagsValue}>{sexText}</Text>
              </Text>
            ) : null}
            <Text style={styles.boneTagsText} numberOfLines={1}>
              מיקום בארץ: <Text style={styles.tagsValue}>{dog.location}</Text>
            </Text>
            {breedText ? (
              <Text style={styles.boneTagsText}>
                גזע: <Text style={styles.tagsValue}>{breedText}</Text>
              </Text>
            ) : null}
          </BoneInfoPanel>
          <Text style={styles.imageDescribe}>{dog.description}</Text>

          {renderTagRow(
            sizeText ? sizeText : null,
            formatBoolField(
              dog.indoor,
              isMale ? '✔ מתאים לדירה' : '✔ מתאימה לדירה',
              isMale ? '✔ מתאים לבית עם גינה' : '✔ מתאימה לבית עם גינה'
            ),
            formatBoolField(
              dog.trained,
              isMale ? '✔ מאולף' : '✔ מאולפת',
              isMale ? '✔ לא מאולף' : '✔ לא מאולפת'
            ),
            formatBoolField(
              dog.vaccinated,
              isMale ? '✔ מחוסן' : '✔ מחוסנת',
              isMale ? '✔ לא מחוסן' : '✔ לא מחוסנת'
            ),
            formatBoolField(
              dog.pottyTrained,
              isMale ? '✔ מחונך לצרכים בחוץ' : '✔ מחונכת לצרכים בחוץ',
              isMale ? '✔ לא מחונך לצרכים בחוץ' : '✔ לא מחונכת לצרכים בחוץ'
            ),
          )}

          {renderTagRow(
            formatBoolField(
              dog.hypoallergenic,
              isMale ? '✔ היפואלרגני' : '✔ היפואלרגנית',
              isMale ? '✔ לא היפואלרגני' : '✔ לא היפואלרגנית'
            ),
            formatBoolField(
              dog.sterilized,
              isMale ? '✔ מסורס' : '✔ מעוקרת',
              isMale ? '✔ לא מסורס' : '✔ לא מעוקרת'
            ),
          )}
          <View style={styles.cardMetaBlock}>
            <View style={styles.metaRow}>
              <Text style={styles.tagsContainerText}>
                {isOrganizationDog(dog) ? 'שם העמותה:' : 'שם איש קשר:'}
              </Text>
              <Text style={[styles.tagsContainerText, styles.tagsValue]}>{dog.contactName}</Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.tagsContainerText}>מספר טלפון של איש קשר:</Text>
              <Text style={[styles.tagsContainerText, styles.tagsValue]}>{dog.contactTel}</Text>
            </View>
          </View>
          {isOrganizationDog(dog) && dog.organizationWebsite ? (
            <Pressable
              style={styles.linkPressable}
              onPress={async () => {
              const url = dog.organizationWebsite.trim();
              const normalized = url.startsWith('http') ? url : `https://${url}`;
              await Linking.openURL(normalized);
            }}>
              <Text style={styles.linkText}>בקרו באתר העמותה</Text>
            </Pressable>
          ) : dog.owner ? (
          <Pressable
          style={styles.linkPressable}
          onPress={() => router.push({pathname: "/newDogsInformation/UserProfile", params: {userId: dog.owner}})} >
          <Text style={styles.linkText}>לפרופיל של הבעלים</Text>
        </Pressable>
          ) : null}

          <View style={styles.actionsRow}>

          <Pressable
            ref={dislikeTutorialRef}
            collapsable={false}
            onPress={whenDislikeClicked}
            disabled={isNavigate}
            style={styles.actionButton}
          >
          <Text style={[styles.X, isDisliked && styles.activeDislike]}>X</Text>
        </Pressable>

            {!isOrganizationDog(dog) ? (
            <Pressable onPress={whenMessegeClicked} style={styles.actionButton}>
              <MaterialCommunityIcons
                name="email-outline"
                size={32}
                color={colors.darkPurple}
              />
            </Pressable>
            ) : null}


            <Pressable
              ref={likeTutorialRef}
              collapsable={false}
              style={[styles.actionButton, styles.likeButton]}
              onPress={whenLikedClicked}
            >
              <MaterialCommunityIcons
                name={isLiked ? 'heart' : 'heart-outline'}
                size={32}
                color={isLiked ? colors.darkPurple : colors.inputPlaceholder}
              />
            </Pressable>



          </View>
        </View>
        );
      })()}


      </ScrollView>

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
                const step = DETAILS_TUTORIAL_STEPS[tutorialStepIndex];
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
                {DETAILS_TUTORIAL_STEPS[tutorialStepIndex]?.title}
              </Text>
              <Text style={styles.tutorialText}>
                {DETAILS_TUTORIAL_STEPS[tutorialStepIndex]?.text}
              </Text>
              <View style={styles.tutorialActions}>
                <Pressable onPress={closeTutorial} style={styles.tutorialSecondaryBtn}>
                  <Text style={styles.tutorialSecondaryBtnText}>סגור</Text>
                </Pressable>
                <Pressable onPress={nextTutorialStep} style={styles.tutorialPrimaryBtn}>
                  <Text style={styles.tutorialPrimaryBtnText}>
                    {tutorialStepIndex === DETAILS_TUTORIAL_STEPS.length - 1 ? 'סיימתי' : 'הבא'}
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.homeCanvas,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 40,
    paddingHorizontal: 6,
    zIndex: 6,
    backgroundColor: colors.homeCanvas,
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
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  menuIcon: {
    width: 22,
    height: 22,
  },

  menu: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: width / 2,
    height: height,
    backgroundColor: colors.surface,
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
    color: colors.darkPurple,
  },
  menuText: {
    marginTop: 20,
    fontSize: 16,
    paddingTop: 20,
    textAlign: 'right',
    color: colors.text,
  },

  card: {
    alignSelf: 'center',
    width: width - 28,
    padding: 14,
    marginVertical: 12,
    borderRadius: radii.xl,
    backgroundColor: colors.dogCard,
    borderWidth: 1.5,
    borderColor: colors.cardBorder,
    elevation: 4,
    alignItems: 'center',
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    overflow: 'visible',
  },
  photoBlock: {
    width: '100%',
    position: 'relative',
    zIndex: 2,
  },
  namePillOverlap: {
    position: 'absolute',
    bottom: -16,
    alignSelf: 'center',
    left: '18%',
    right: '18%',
  },
  image: {
    width: '100%',
    height: 280,
    borderRadius: radii.lg,
    marginBottom: 0,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: colors.darkPurple,
  },
  imageName: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    padding: 10,
    width: '100%',
    writingDirection: 'rtl',
    color: colors.text,
  },
  imageDescribe: {
    fontSize: 15,
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 8,
    paddingHorizontal: 6,
    width: '100%',
    writingDirection: 'rtl',
    color: colors.textMuted,
    lineHeight: 22,
  },
  bonePanel: {
    marginTop: 22,
    width: BONE_PANEL_WIDTH,
    aspectRatio: 1000 / 441,
    alignSelf: 'center',
  },
  boneContent: {
    width: '64%',
    height: '100%',
    marginBottom: 0,
    paddingTop: 16,
    paddingBottom: 4,
    paddingHorizontal: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  boneTagsText: {
    fontSize: 15.5,
    lineHeight: 20,
    marginVertical: 1.5,
    textAlign: 'center',
    paddingHorizontal: 2,
    width: '100%',
    writingDirection: 'rtl',
    color: colors.textMuted,
  },
  tagsContainer: {
    flexDirection: 'row-reverse',
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginBottom: 6,
    width: '100%',
    gap: 6,
  },
  tagsContainerText: {
    fontSize: 15,
    marginVertical: 2,
    textAlign: 'right',
    paddingHorizontal: 6,
    width: '100%',
    writingDirection: 'rtl',
    color: colors.textMuted,
  },
  tagsValue: {
    color: colors.text,
    fontWeight: '700',
  },
  tagChip: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.darkPurple,
    borderWidth: 1,
    borderRadius: radii.pill,
    paddingVertical: 6,
    paddingHorizontal: 12,
    maxWidth: '100%',
  },
  tagChipText: {
    fontSize: 14,
    color: colors.darkPurple,
    textAlign: 'center',
    writingDirection: 'rtl',
    fontWeight: '600',
  },
  linkPressable: {
    alignSelf: 'center',
  },
  linkText: {
    fontSize: 16,
    textAlign: 'center',
    paddingVertical: 10,
    paddingHorizontal: 4,
    color: colors.darkPurple,
    textDecorationLine: 'underline',
    fontWeight: '600',
    writingDirection: 'rtl',
  },
  cardMetaBlock: {
    width: '100%',
    alignItems: 'center',
    marginTop: 4,
  },
  metaRow: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 4,
  },
  messegeIcon: {
    width: 28,
    height: 28,
    tintColor: colors.darkPurple,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    width: '100%',
    marginTop: 20,
    marginBottom: 48,
    gap: 28,
  },
  actionButton: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  X: {
    fontSize: 26,
    textAlign: 'center',
    color: colors.darkPurple,
    fontWeight: '700',
  },
  activeDislike: {
    color: '#c62828',
    fontWeight: 'bold',
  },
  likeButton: {
    margin: 0,
    padding: 0,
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
    fontSize: 18,
    fontWeight: '700',
    color: colors.darkPurple,
    textAlign: 'center',
    writingDirection: 'rtl',
    marginBottom: 8,
  },
  tutorialText: {
    fontSize: 14,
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
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  tutorialSecondaryBtn: {
    backgroundColor: colors.pinkIsh,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: colors.darkPurple,
  },
  tutorialSecondaryBtnText: {
    color: colors.darkPurple,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    writingDirection: 'rtl',
  },
},
);

export default NewDogsInformation;


