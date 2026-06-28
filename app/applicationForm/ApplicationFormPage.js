
//ApplicationFormPage.js
import colors from '@/src/utils/colors';
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Text, View, StyleSheet, TouchableOpacity, ScrollView, Alert, TextInput, Image, Pressable, ImageBackground, KeyboardAvoidingView, Platform, Keyboard, Dimensions } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import axios from 'axios';
import { getApiBaseUrl, resolveApiAssetUrl } from '@/constants/Network';
import { useDogs } from '@/src/context/DogContext';
import { getApiErrorMessage } from '@/src/utils/apiError';

function triStateValue(yes, no, unknown) {
  if (unknown) return null;
  if (yes) return true;
  if (no) return false;
  return null;
}

export const ApplicationFormPage = () => {

  // שדות פתוחים
  const [dogName, setDogName] = useState("");
  const [description, setDescription] = useState("");
  const [descriptionTraits, setDescriptionTraits] = useState("");
  const [ageInNumbers, setAgeInNumbers] = useState("");
  const [location, setLocation] = useState("");

  // כפתור נשלח כרגע
  const [buttonSendClicked, setButtonSendClicked] = useState(false);


  // מצבי צ'קבוקסים
  const [maleChecked, setMaleChecked] = useState(false);
  const [femaleChecked, setFemaleChecked] = useState(false);

  const [houseChecked, setHouseChecked] = useState(false);
  const [gardenChecked, setGardenChecked] = useState(false);

  const [trainedChecked, setTrainedChecked] = useState(false);
  const [untrainedChecked, setUntrainedChecked] = useState(false);

  const [vaccinatedChecked, setVaccinatedChecked] = useState(false);
  const [notVaccinatedChecked, setNotVaccinatedChecked] = useState(false);

  const [needsChecked, setNeedsChecked] = useState(false);
  const [noNeedsChecked, setNoNeedsChecked] = useState(false);

  const [hypoallergenicChecked, setHypoallergenicChecked] = useState(false);
  const [notHypoallergenicChecked, setNotHypoallergenicChecked] = useState(false);


  const [largeChecked, setLargeChecked] = useState(false);
  const [mediumChecked, setMediumChecked] = useState(false);
  const [smallChecked, setSmallChecked] = useState(false);

  const [size, setSize] = useState('');

  const [spayedChecked, setSpayedChecked] = useState(false);
  const [notSpayedChecked, setNotSpayedChecked] = useState(false);

  const [monthsChecked, setMonthsChecked] = useState(false);
  const [yearsChecked, setYearsChecked] = useState(false);

  const [contactName, setContactName] = useState("");
  const [contactPhoneNumber, setContactPhoneNumber] = useState("");

  const [sexUnknownChecked, setSexUnknownChecked] = useState(false);
  const [houseUnknownChecked, setHouseUnknownChecked] = useState(false);
  const [trainedUnknownChecked, setTrainedUnknownChecked] = useState(false);
  const [vaccinatedUnknownChecked, setVaccinatedUnknownChecked] = useState(false);
  const [sterilizedUnknownChecked, setSterilizedUnknownChecked] = useState(false);
  const [sizeUnknownChecked, setSizeUnknownChecked] = useState(false);
  const [pottyUnknownChecked, setPottyUnknownChecked] = useState(false);
  const [hypoUnknownChecked, setHypoUnknownChecked] = useState(false);
  const [ageUnknownChecked, setAgeUnknownChecked] = useState(false);
  const [breedUnknownChecked, setBreedUnknownChecked] = useState(false);
  const [isOrganizationChecked, setIsOrganizationChecked] = useState(false);
  const [organizationWebsite, setOrganizationWebsite] = useState("");
  const [organizationWebsiteUnfil, setOrganizationWebsiteUnfil] = useState("");


  // שדות שלא מולאו:
  const [dogNameUnfil, setDogNameUnfil] = useState("");
  const [descriptionUnfil, setDescriptionUnfil] = useState("");
  const [ageInNumbersUnfil, setAgeInNumbersUnfil] = useState("");
  const [locationUnfil, setLocationUnfil] = useState("");

  const [sexCheckedUnfil, setSexCheckedUnfil] = useState("");
  const [houseCheckedUnfil, setHouseCheckedUnfil] = useState("");
  const [trainedCheckedUnfil, setTrainedCheckedUnfil] = useState("");
  const [vaccinatedCheckedUnfil, setVaccinatedCheckedUnfil] = useState("");
  const [needsCheckedUnfil, setNeedsCheckedUnfil] = useState("");
  const [hypoallergenicCheckedUnfil, setHypoallergenicCheckedUnfil] = useState("");
  const [sizeCheckedUnfil, setSizeCheckedUnfil] = useState("");
  const [spayedCheckedUnfil, setSpayedCheckedUnfil] = useState("");
  const [monthsCheckedUnfil, setMonthsCheckedUnfil] = useState("");
  const [breedsUnfil, setBreedsUnfil] = useState("");
  const [imageUnfil, setImageUnfil] = useState("");
  const [contactNameUnfil, setContactNameUnfil] = useState("");
  const [contactPhoneNumberUnfil, setContactPhoneNumberUnfil] = useState("");



  const [isBreedDropdownVisible, setBreedDropdownVisible] = useState(false);
  const [selectedBreeds, setSelectedBreeds] = useState([]);

  const [selectedTraits, setSelectedTraits] = useState([]); // רשימת התכונות שנבחרו
  const traits = ["אנרגטי","אוהב לשחק", "שקט", "רגוע", "תוקפני", "אגרסיבי",
    "חולמני", "נובח הרבה", "טריטוריאלי", "אוהב ללעוס",  "אוהב כלבים", "חברותי", "אוהב אנשים", "תלותי"];


  const [imageUri, setImageUri] = useState(null);

  const {setDogs, dogs} = useDogs()
  const [descriptionCharectersCounter, setDescriptionCharectersCounter] = useState(0)
  const [isNavigate,setIsNavigate]=useState(false)

  const router = useRouter();

  const scrollRef = useRef(null);
  const scrollYRef = useRef(0);
  const keyboardHeightRef = useRef(0);
  const activeInputRef = useRef(null);
  const contactNameRef = useRef(null);
  const contactPhoneRef = useRef(null);
  const organizationWebsiteRef = useRef(null);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  const scrollContactSectionIntoView = useCallback(() => {
    const scrollField = () => {
      scrollRef.current?.scrollToEnd({ animated: true });
      const inputRef = activeInputRef.current;
      if (!inputRef?.current) return;
      inputRef.current.measureInWindow((_x, windowY, _w, height) => {
        const kbHeight = keyboardHeightRef.current || keyboardHeight || (Platform.OS === 'ios' ? 320 : 280);
        const windowHeight = Dimensions.get('window').height;
        const footerSpace = 72;
        const inputBottom = windowY + height;
        const visibleBottom = windowHeight - kbHeight - footerSpace;
        const overlap = inputBottom - visibleBottom + 16;
        if (overlap > 0) {
          scrollRef.current?.scrollTo({
            y: scrollYRef.current + overlap,
            animated: true,
          });
        }
      });
    };

    setTimeout(scrollField, Platform.OS === 'ios' ? 60 : 100);
    setTimeout(scrollField, Platform.OS === 'ios' ? 250 : 300);
    setTimeout(scrollField, Platform.OS === 'ios' ? 500 : 550);
  }, [keyboardHeight]);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSub = Keyboard.addListener(showEvent, (e) => {
      const height = e.endCoordinates.height;
      keyboardHeightRef.current = height;
      setKeyboardHeight(height);
      if (activeInputRef.current) {
        scrollContactSectionIntoView();
      }
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      keyboardHeightRef.current = 0;
      setKeyboardHeight(0);
      activeInputRef.current = null;
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [scrollContactSectionIntoView]);

  const scrollInputIntoView = useCallback((inputRef, extraScroll = 24) => {
    activeInputRef.current = inputRef;
    const scrollField = () => {
      inputRef.current?.measureInWindow((_x, windowY, _w, height) => {
        const kbHeight = keyboardHeightRef.current || keyboardHeight || (Platform.OS === 'ios' ? 320 : 280);
        const windowHeight = Dimensions.get('window').height;
        const footerSpace = 72;
        const inputBottom = windowY + height;
        const visibleBottom = windowHeight - kbHeight - footerSpace;
        const overlap = inputBottom - visibleBottom + 32 + extraScroll;
        if (overlap > 0) {
          scrollRef.current?.scrollTo({
            y: scrollYRef.current + overlap,
            animated: true,
          });
        }
      });
    };

    scrollField();
    setTimeout(scrollField, Platform.OS === 'ios' ? 80 : 120);
    setTimeout(scrollField, Platform.OS === 'ios' ? 320 : 400);
  }, [keyboardHeight]);

  const focusContactField = useCallback((inputRef, extraScroll = 0) => {
    activeInputRef.current = inputRef;
    scrollInputIntoView(inputRef, extraScroll);
    scrollContactSectionIntoView();
  }, [scrollInputIntoView, scrollContactSectionIntoView]);


  const renderChoiceOption = (checked, onToggle, label) => (
    <TouchableOpacity
      style={styles.choiceOption}
      onPress={onToggle}
      activeOpacity={0.7}
    >
      <Text
        style={[styles.choiceLabel, label === 'לא ידוע' && styles.unknownLabel]}
        numberOfLines={2}
      >
        {label}
      </Text>
      <View style={styles.checkbox}>
        {checked && <View style={styles.checked} />}
      </View>
    </TouchableOpacity>
  );

  const renderChoiceRow = (options, compact = false) => (
    <View style={[styles.choiceRow, compact && styles.choiceRowCompact]}>
      {options.map((opt, index) => (
        <View key={`${opt.label}-${index}`}>
          {renderChoiceOption(opt.checked, opt.onToggle, opt.label)}
        </View>
      ))}
    </View>
  );

  const renderChoiceSection = (title, options, compact = false) => (
    <View style={styles.choiceSection}>
      {title ? <Text style={styles.choiceSectionTitle}>{title}</Text> : null}
      {renderChoiceRow(options, compact)}
    </View>
  );

  const toggleBreedSelection = (breed) => {
    setBreedUnknownChecked(false);
    if (selectedBreeds.includes(breed)) {
      setSelectedBreeds(selectedBreeds.filter((item) => item !== breed));
    } else {
      setSelectedBreeds([...selectedBreeds, breed]);
    }
  };

  const toggleTrait = (trait) => {
    let updatedTraits;

    if (selectedTraits.includes(trait)) {
      updatedTraits = selectedTraits.filter(t => t !== trait);
    } else {
      updatedTraits = [...selectedTraits, trait];
    }

    setSelectedTraits(updatedTraits);
    updateDescription(updatedTraits);
  };

  const updateDescription = (traits) => {
    setDescriptionTraits(traits.join(', '));
  };


  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri)
    }
  };

  useEffect(() => {
    if (description.length > 0) {
      setDescriptionCharectersCounter(description.length)
    }
    // בצע פעולה כאשר `description` משתנה
  }, [description]);


  
  const handleSend = async () => {
    if (buttonSendClicked) return;

    const hasSex = femaleChecked || maleChecked || sexUnknownChecked
    const hasBreeds = selectedBreeds.length > 0 || breedUnknownChecked
    const hasTrain = trainedChecked || untrainedChecked || trainedUnknownChecked
    const hasVacc = vaccinatedChecked || notVaccinatedChecked || vaccinatedUnknownChecked
    const hasSter = spayedChecked || notSpayedChecked || sterilizedUnknownChecked
    const hasSize = largeChecked || mediumChecked || smallChecked || sizeUnknownChecked
    const hasHome = houseChecked || gardenChecked || houseUnknownChecked
    const hasPotty = needsChecked || noNeedsChecked || pottyUnknownChecked
    const hasHypo = hypoallergenicChecked || notHypoallergenicChecked || hypoUnknownChecked
    const hasAgeUnit = yearsChecked || monthsChecked
    const hasAge = ageUnknownChecked || (ageInNumbers && hasAgeUnit)
    const hasOrgWebsite = !isOrganizationChecked || organizationWebsite.trim()
    const hasImage = imageUri != null

    setSexCheckedUnfil(hasSex ? "" : "נא למלא את מין הכלב   ")
    setDogNameUnfil(dogName ? "" : "נא למלא את שם הכלב")
    setBreedsUnfil(hasBreeds ? "" : "נא למלא את גזע הכלב")
    setTrainedCheckedUnfil(hasTrain ? "" : "נא למלא את רמת אילוף הכלב")
    setVaccinatedCheckedUnfil(hasVacc ? "" : "נא למלא את רמת חיסון הכלב")
    setSpayedCheckedUnfil(hasSter ? "" : "נא למלא את רמת סירוס הכלב")
    setSizeCheckedUnfil(hasSize ? "" : "נא למלא את גודל הכלב")
    setHouseCheckedUnfil(hasHome ? "" : "נא למלא את הרגלי הכלב")
    setNeedsCheckedUnfil(hasPotty ? "" : "נא למלא את חינוך  הכלב")
    setHypoallergenicCheckedUnfil(hasHypo ? "" : "נא למלא האם הכלב היפואלרגני")
    setAgeInNumbersUnfil(hasAge ? "" : "נא למלא את גיל הכלב")
    setMonthsCheckedUnfil(hasAge ? "" : "נא למלא את חודשי  הכלב")
    setDescriptionUnfil(description ? "" : "נא למלא את תיאור הכלב")
    setLocationUnfil(location ? "" : "נא למלא את מיקום הכלב")
    setContactNameUnfil(contactName ? "" : (isOrganizationChecked ? "נא למלא את שם העמותה" : "נא למלא את שם איש הקשר  "))
    setContactPhoneNumberUnfil(contactPhoneNumber ? "" : "נא למלא את מספר הטלפון של איש הקשר ")
    setOrganizationWebsiteUnfil(hasOrgWebsite ? "" : "נא למלא את כתובת אתר העמותה")
    setImageUnfil(hasImage ? "" : "נא לעלות את תמונת הכלב")

    const isValid = hasSex && dogName && hasBreeds && hasTrain && hasVacc && hasSter && hasSize && hasHome && hasPotty &&
      hasHypo && hasAge && description && location && contactName && contactPhoneNumber && hasImage && hasOrgWebsite
    if (!isValid) return

    setButtonSendClicked(true)
    const didSave = await insertDogInfo()
    setButtonSendClicked(false)
    if (!didSave) return

    setDogName(""); setDescription(""); setAgeInNumbers("");
    setLocation("");
    setMaleChecked(false); setFemaleChecked(false); setHouseChecked(false); setGardenChecked(false);
    setTrainedChecked(false); setUntrainedChecked(false); setVaccinatedChecked(false);
    setNotVaccinatedChecked(false); setNeedsChecked(false); setNoNeedsChecked(false);
    setLargeChecked(false); setMediumChecked(false); setSmallChecked(false);
    setSpayedChecked(false); setNotSpayedChecked(false); setMonthsChecked(false);
    setYearsChecked(false); setContactName(""); setContactPhoneNumber("");
    setSelectedBreeds([]); setImageUri(null); setHypoallergenicChecked(false); setNotHypoallergenicChecked(false)
    setSexUnknownChecked(false); setHouseUnknownChecked(false); setTrainedUnknownChecked(false);
    setVaccinatedUnknownChecked(false); setSterilizedUnknownChecked(false); setSizeUnknownChecked(false);
    setPottyUnknownChecked(false); setHypoUnknownChecked(false); setAgeUnknownChecked(false);
    setBreedUnknownChecked(false); setIsOrganizationChecked(false); setOrganizationWebsite("");
    setDogNameUnfil(""); setDescriptionUnfil("");
    setAgeInNumbersUnfil(""); setLocationUnfil(""); setSexCheckedUnfil("");
    setHouseCheckedUnfil(""); setTrainedCheckedUnfil(""); setVaccinatedCheckedUnfil("");
    setNeedsCheckedUnfil(""); setSizeCheckedUnfil(""); setSpayedCheckedUnfil(""); setHypoallergenicCheckedUnfil("")
    setMonthsCheckedUnfil(""); setContactNameUnfil(""); setContactPhoneNumberUnfil("");
    setOrganizationWebsiteUnfil("");
    setBreedsUnfil(""); setImageUnfil(""); setDescriptionCharectersCounter(0)
    setSelectedTraits([])
    setDescriptionTraits('')
  };


  



  const insertDogInfo = async () => {
    try {
      let size = null
      if (largeChecked) size = "large"
      if (mediumChecked) size = "medium"
      if (smallChecked) size = "small"
      const formData = new FormData()
      const fileName = imageUri.split('/').pop() || `dog-${Date.now()}.jpg`
      const ext = fileName.includes('.') ? fileName.split('.').pop().toLowerCase() : 'jpg'
      const mimeType = ext === 'png' ? 'image/png' : 'image/jpeg'
      formData.append('file', {
        uri: imageUri,
        name: fileName,
        type: mimeType,
      })
      console.log("Uploading image to local server")
      const uploadRes = await axios.post(`${getApiBaseUrl()}/api/upload`, formData, {
        timeout: 30000,
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      const imageUrl = resolveApiAssetUrl(uploadRes?.data?.data)
      if (!imageUrl) {
        throw new Error('Image upload returned empty URL')
      }
    
      const traitsLine = selectedTraits.length
        ? `\n\nתכונות: ${selectedTraits.join(', ')}`
        : ''
      const fullDescription = `${(description || '').trim()}${traitsLine}`.trim()

      const body = {
        name: dogName,
        location,
        description: fullDescription,
        age: ageUnknownChecked ? null : Number(ageInNumbers),
        ageUnknown: ageUnknownChecked,
        male: triStateValue(maleChecked, femaleChecked, sexUnknownChecked),
        indoor: triStateValue(houseChecked, gardenChecked, houseUnknownChecked),
        trained: triStateValue(trainedChecked, untrainedChecked, trainedUnknownChecked),
        vaccinated: triStateValue(vaccinatedChecked, notVaccinatedChecked, vaccinatedUnknownChecked),
        pottyTrained: triStateValue(needsChecked, noNeedsChecked, pottyUnknownChecked),
        hypoallergenic: triStateValue(hypoallergenicChecked, notHypoallergenicChecked, hypoUnknownChecked),
        sterilized: triStateValue(spayedChecked, notSpayedChecked, sterilizedUnknownChecked),
        puppy: monthsChecked,
        breed: breedUnknownChecked ? ['לא ידוע'] : selectedBreeds,
        breedUnknown: breedUnknownChecked,
        size: sizeUnknownChecked ? null : size,
        sizeUnknown: sizeUnknownChecked,
        image: imageUrl,
        contactName,
        contactTel: contactPhoneNumber,
        isOrganization: isOrganizationChecked,
        organizationWebsite: isOrganizationChecked ? organizationWebsite.trim() : '',
      }
      const apiResponse = await axios.post(`${getApiBaseUrl()}/api/dog/dog`, body)
      if (apiResponse.status === 201) {
        setDogs([...dogs, apiResponse.data.data.newDog])
        Alert.alert("פרטי הכלב נשמרו בהצלחה")
        router.navigate('swipepage/SwipePage');
      } else { console.log("Unknown error ocurred"); console.log(apiResponse.data); }
      return true

    } catch (error) {
      const status = error?.response?.status
      console.log('[insertDogInfo] failed', status, error?.message)
      Alert.alert('שליחה נכשלה', getApiErrorMessage(error))
      return false
    }

  };




  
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


  return (
    <ImageBackground
      source={{ uri: 'https://marketplace.canva.com/EAFKY9-Frd0/1/0/900w/canva-purple-cute-dog%27s-paw-and-bone-seamless-phone-wallpaper-U_g_N0rsOTw.jpg' }}
      style={styles.backgroundImage}
    >
      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
      >
      <ScrollView
        ref={scrollRef}
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: keyboardHeight > 0 ? keyboardHeight + 24 : 24 },
        ]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets
        onScroll={(e) => {
          scrollYRef.current = e.nativeEvent.contentOffset.y;
        }}
        scrollEventThrottle={16}
      >

      < Pressable
          onPress={returnToMainPage}  disabled={isNavigate}>
          <Text style={styles.X} > X חזור </Text>
        </Pressable>

        <Text style={styles.title}>טופס מסירה</Text>


        <TextInput
          style={styles.textInput}
          onChangeText={setDogName}
          placeholder="שם הכלב\ה: "
          value={dogName}
        />

        <Text style={styles.warningText}>{dogNameUnfil}</Text>

        {/* בחירת גזע */}
        <View style={styles.choiceSection}>
          <Text style={styles.choiceSectionTitle}>גזע</Text>
        <TouchableOpacity
          style={styles.textInput}
          onPress={() => setBreedDropdownVisible(!isBreedDropdownVisible)}
        >
          <Text style={styles.breedPlaceholder}>
            {selectedBreeds.length === 0 ? 'בחר גזע:' : selectedBreeds.join(', ')}
          </Text>
        </TouchableOpacity>

        {isBreedDropdownVisible && (
          <View style={styles.breedDropdown}>
            {[' מעורב ', ' אלסקן מלמוט ', ' אמסטף ', ' אקיטה ', ' בולדוג ', ' בולי ', ' בורדר קולי ', ' ביגל ', ' גק ראסל טרייר ', ' גולדן רטריבר ',
              ' גרייהאונד ', ' דוברמן ', ' דלמטי ', '  דני ענק ', ' האסקי סיבירי ', ' טרייר ', ' יורקשייר טרייר ',
              ' כלב כנעני ', ' כלב מים פורטוגזי ', ' כלב מלטזי ', ' כלב ציד איטלקי ', ' כלב ציד ארטואה ', ' כלב ציד גרמני ',
              ' לברדור ', ' לברדור רטריבר ', ' מסטיף ', ' סמויד ', ' ניופאונדלנד ', ' סן ברנרד ', ' ספינונה איטלקי ',
              ' ספניאל ', ' סקי טרייר ', ' פאג ', ' פודל ', ' פיטבול ', ' פינצר ', '  פקינז ', ' פומרניאן ', ' צאו צאו ', ' ציוואווה ', ' קומונדור ',
              ' רוטוויילר ', ' רועה אוסטרלי ', ' רועה בלגי ', ' רועה ', ' שי טסו ', ' שיבה אינו ', ' שנאוצר ', ' שפיץ ', ' תחש ', ' אחר '
            ].map((breed) => (
              <TouchableOpacity
                key={breed}
                onPress={() => toggleBreedSelection(breed)}
                style={styles.breedOption}
              >
                <Text style={styles.breedOptionText}>{breed}</Text>
                {selectedBreeds.includes(breed) && <Text style={styles.breedOptionText}>✓</Text>}
              </TouchableOpacity>
            ))}
          </View>
        )}

        <Text style={styles.warningText}>{breedsUnfil}</Text>

        {renderChoiceRow([
          {
            checked: breedUnknownChecked,
            onToggle: () => {
              const next = !breedUnknownChecked;
              setBreedUnknownChecked(next);
              if (next) {
                setSelectedBreeds([]);
                setBreedDropdownVisible(false);
              }
            },
            label: 'לא ידוע',
          },
        ])}
        </View>


        {renderChoiceSection('מין', [
          {
            checked: maleChecked,
            onToggle: () => {
              setMaleChecked(!maleChecked);
              setFemaleChecked(false);
              setSexUnknownChecked(false);
            },
            label: 'זכר',
          },
          {
            checked: femaleChecked,
            onToggle: () => {
              setFemaleChecked(!femaleChecked);
              setMaleChecked(false);
              setSexUnknownChecked(false);
            },
            label: 'נקבה',
          },
          {
            checked: sexUnknownChecked,
            onToggle: () => {
              const next = !sexUnknownChecked;
              setSexUnknownChecked(next);
              if (next) {
                setMaleChecked(false);
                setFemaleChecked(false);
              }
            },
            label: 'לא ידוע',
          },
        ])}
        <Text style={styles.warningText}>{sexCheckedUnfil}</Text>


        {renderChoiceSection('אילוף', [
          {
            checked: trainedChecked,
            onToggle: () => {
              setTrainedChecked(!trainedChecked);
              setUntrainedChecked(false);
              setTrainedUnknownChecked(false);
            },
            label: maleChecked ? 'מאולף' : 'מאולפת',
          },
          {
            checked: untrainedChecked,
            onToggle: () => {
              setUntrainedChecked(!untrainedChecked);
              setTrainedChecked(false);
              setTrainedUnknownChecked(false);
            },
            label: maleChecked ? 'לא מאולף' : 'לא מאולפת',
          },
          {
            checked: trainedUnknownChecked,
            onToggle: () => {
              const next = !trainedUnknownChecked;
              setTrainedUnknownChecked(next);
              if (next) {
                setTrainedChecked(false);
                setUntrainedChecked(false);
              }
            },
            label: 'לא ידוע',
          },
        ])}
        <Text style={styles.warningText}>{trainedCheckedUnfil}</Text>


        {renderChoiceSection('חיסונים', [
          {
            checked: vaccinatedChecked,
            onToggle: () => {
              setVaccinatedChecked(!vaccinatedChecked);
              setNotVaccinatedChecked(false);
              setVaccinatedUnknownChecked(false);
            },
            label: maleChecked ? 'מחוסן' : 'מחוסנת',
          },
          {
            checked: notVaccinatedChecked,
            onToggle: () => {
              setNotVaccinatedChecked(!notVaccinatedChecked);
              setVaccinatedChecked(false);
              setVaccinatedUnknownChecked(false);
            },
            label: maleChecked ? 'לא מחוסן' : 'לא מחוסנת',
          },
          {
            checked: vaccinatedUnknownChecked,
            onToggle: () => {
              const next = !vaccinatedUnknownChecked;
              setVaccinatedUnknownChecked(next);
              if (next) {
                setVaccinatedChecked(false);
                setNotVaccinatedChecked(false);
              }
            },
            label: 'לא ידוע',
          },
        ])}
        <Text style={styles.warningText}>{vaccinatedCheckedUnfil}</Text>

        {renderChoiceSection('סירוס / עיקור', [
          {
            checked: spayedChecked,
            onToggle: () => {
              setSpayedChecked(!spayedChecked);
              setNotSpayedChecked(false);
              setSterilizedUnknownChecked(false);
            },
            label: maleChecked ? 'מסורס' : 'מעוקרת',
          },
          {
            checked: notSpayedChecked,
            onToggle: () => {
              setNotSpayedChecked(!notSpayedChecked);
              setSpayedChecked(false);
              setSterilizedUnknownChecked(false);
            },
            label: maleChecked ? 'לא מסורס' : 'לא מעוקרת',
          },
          {
            checked: sterilizedUnknownChecked,
            onToggle: () => {
              const next = !sterilizedUnknownChecked;
              setSterilizedUnknownChecked(next);
              if (next) {
                setSpayedChecked(false);
                setNotSpayedChecked(false);
              }
            },
            label: 'לא ידוע',
          },
        ])}
        <Text style={styles.warningText}>{spayedCheckedUnfil}</Text>

        {renderChoiceSection('גודל', [
          {
            checked: largeChecked,
            onToggle: () => {
              setLargeChecked(!largeChecked);
              setMediumChecked(false);
              setSmallChecked(false);
              setSizeUnknownChecked(false);
            },
            label: maleChecked ? 'גדול' : 'גדולה',
          },
          {
            checked: mediumChecked,
            onToggle: () => {
              setMediumChecked(!mediumChecked);
              setLargeChecked(false);
              setSmallChecked(false);
              setSizeUnknownChecked(false);
            },
            label: maleChecked ? 'בינוני' : 'בינונית',
          },
          {
            checked: smallChecked,
            onToggle: () => {
              setSmallChecked(!smallChecked);
              setLargeChecked(false);
              setMediumChecked(false);
              setSizeUnknownChecked(false);
            },
            label: maleChecked ? 'קטן' : 'קטנה',
          },
          {
            checked: sizeUnknownChecked,
            onToggle: () => {
              const next = !sizeUnknownChecked;
              setSizeUnknownChecked(next);
              if (next) {
                setLargeChecked(false);
                setMediumChecked(false);
                setSmallChecked(false);
              }
            },
            label: 'לא ידוע',
          },
        ], true)}
        <Text style={styles.warningText}>{sizeCheckedUnfil}</Text>


        {renderChoiceSection('מתאים ל', [
          {
            checked: houseChecked,
            onToggle: () => {
              setHouseChecked(!houseChecked);
              setGardenChecked(false);
              setHouseUnknownChecked(false);
            },
            label: maleChecked ? 'מתאים גם לבית' : 'מתאימה גם לבית',
          },
          {
            checked: gardenChecked,
            onToggle: () => {
              setGardenChecked(!gardenChecked);
              setHouseChecked(false);
              setHouseUnknownChecked(false);
            },
            label: maleChecked ? 'מתאים רק לגינה' : 'מתאימה רק לגינה',
          },
          {
            checked: houseUnknownChecked,
            onToggle: () => {
              const next = !houseUnknownChecked;
              setHouseUnknownChecked(next);
              if (next) {
                setHouseChecked(false);
                setGardenChecked(false);
              }
            },
            label: 'לא ידוע',
          },
        ])}
        <Text style={styles.warningText}>{houseCheckedUnfil}</Text>

        {renderChoiceSection('חינוך לצרכים', [
          {
            checked: needsChecked,
            onToggle: () => {
              setNeedsChecked(!needsChecked);
              setNoNeedsChecked(false);
              setPottyUnknownChecked(false);
            },
            label: maleChecked ? 'מחונך לצרכים בחוץ' : 'מחונכת לצרכים בחוץ',
          },
          {
            checked: noNeedsChecked,
            onToggle: () => {
              setNoNeedsChecked(!noNeedsChecked);
              setNeedsChecked(false);
              setPottyUnknownChecked(false);
            },
            label: 'עושה צרכים בבית',
          },
          {
            checked: pottyUnknownChecked,
            onToggle: () => {
              const next = !pottyUnknownChecked;
              setPottyUnknownChecked(next);
              if (next) {
                setNeedsChecked(false);
                setNoNeedsChecked(false);
              }
            },
            label: 'לא ידוע',
          },
        ])}
        <Text style={styles.warningText}>{needsCheckedUnfil}</Text>

        
        
        {renderChoiceSection('היפואלרגני', [
          {
            checked: hypoallergenicChecked,
            onToggle: () => {
              setHypoallergenicChecked(!hypoallergenicChecked);
              setNotHypoallergenicChecked(false);
              setHypoUnknownChecked(false);
            },
            label: maleChecked ? 'היפואלרגני' : 'היפואלרגנית',
          },
          {
            checked: notHypoallergenicChecked,
            onToggle: () => {
              setNotHypoallergenicChecked(!notHypoallergenicChecked);
              setHypoallergenicChecked(false);
              setHypoUnknownChecked(false);
            },
            label: 'לא היפואלרגני',
          },
          {
            checked: hypoUnknownChecked,
            onToggle: () => {
              const next = !hypoUnknownChecked;
              setHypoUnknownChecked(next);
              if (next) {
                setHypoallergenicChecked(false);
                setNotHypoallergenicChecked(false);
              }
            },
            label: 'לא ידוע',
          },
        ])}
        <Text style={styles.warningText}>{hypoallergenicCheckedUnfil}</Text>



        {renderChoiceSection('גיל', [
          {
            checked: monthsChecked,
            onToggle: () => {
              setMonthsChecked(!monthsChecked);
              setYearsChecked(false);
              setAgeUnknownChecked(false);
            },
            label: 'חודשים',
          },
          {
            checked: yearsChecked,
            onToggle: () => {
              setYearsChecked(!yearsChecked);
              setMonthsChecked(false);
              setAgeUnknownChecked(false);
            },
            label: 'שנים',
          },
          {
            checked: ageUnknownChecked,
            onToggle: () => {
              const next = !ageUnknownChecked;
              setAgeUnknownChecked(next);
              if (next) {
                setAgeInNumbers('');
                setMonthsChecked(false);
                setYearsChecked(false);
              }
            },
            label: 'לא ידוע',
          },
        ])}

        {!ageUnknownChecked ? (
          <TextInput
            style={styles.ageInputFull}
            onChangeText={setAgeInNumbers}
            placeholder="גיל:"
            value={ageInNumbers}
            keyboardType="numeric"
          />
        ) : null}

        <View style={{ flexDirection: "row-reverse" }}>

          <Text style={styles.warningText}>{ageInNumbersUnfil}</Text>
          <Text style={styles.warningText}>{monthsCheckedUnfil}</Text>

        </View>

        <TextInput
          style={styles.textInput}
          onChangeText={setLocation}
          placeholder="מיקום בארץ:"
          value={location}
        />
        <Text style={styles.warningText} >{locationUnfil}</Text>

        <Text style={styles.optionText}> תוים {descriptionCharectersCounter} </Text>

        <TextInput
          style={[styles.textInput, styles.descriptionInput]}
          onChangeText={setDescription}
          placeholder=" ספרו לנו על הכלב\ה שלכם: (ב 500 תוים בלבד) "
          value={description}
          maxLength={500}
          multiline={true}
        />
        {selectedTraits.length > 0 ? (
          <Text style={styles.traitsPreview}>
            תכונות שנבחרו: {selectedTraits.join(', ')}
          </Text>
        ) : null}
        <Text style={styles.warningText}>{descriptionUnfil}</Text>

        <View style={styles.traitsSection}>
          <Text style={styles.traitsSectionTitle}>בחר תכונות:</Text>
          <View style={styles.traitsList}>
      {traits.map((trait, index) => (
        <TouchableOpacity
          key={index}
          onPress={() => toggleTrait(trait)}
          style={styles.traitRow}
        >
          <View
            style={[
              styles.traitsStyle,
              selectedTraits.includes(trait) && styles.traitsStyleSelected,
            ]}
          />
          <Text style={styles.traitLabel}>{trait}</Text>
        </TouchableOpacity>
      ))}
          </View>
        </View>

        <TouchableOpacity style={styles.imageUploadButton} onPress={pickImage}>
          <Text style={styles.imageUploadText}>העלה תמונה</Text>
        </TouchableOpacity>
        {imageUri && <Image source={{ uri: imageUri }} style={styles.image} />}

        <Text style={styles.warningText}>{imageUnfil}</Text>

        <View style={styles.contactSection}>
        <Text style={styles.contactSectionTitle}>פרטי קשר של המוסר:</Text>

        {renderChoiceRow([
          {
            checked: isOrganizationChecked,
            onToggle: () => setIsOrganizationChecked(!isOrganizationChecked),
            label: 'כלב מעמותה',
          },
        ])}

        {isOrganizationChecked ? (
          <>
            <TextInput
              ref={organizationWebsiteRef}
              style={styles.textInput}
              onChangeText={setOrganizationWebsite}
              placeholder="כתובת אתר העמותה:"
              value={organizationWebsite}
              autoCapitalize="none"
              keyboardType="url"
              onFocus={() => focusContactField(organizationWebsiteRef, 40)}
              onBlur={() => { activeInputRef.current = null; }}
            />
            <Text style={styles.warningText}>{organizationWebsiteUnfil}</Text>
          </>
        ) : null}

        <TextInput
          ref={contactNameRef}
          style={styles.textInput}
          onChangeText={setContactName}
          placeholder={isOrganizationChecked ? "שם העמותה:" : "שם איש קשר:"}
          value={contactName}
          onFocus={() => focusContactField(contactNameRef, 40)}
          onBlur={() => { activeInputRef.current = null; }}
        />
        <Text style={styles.warningText} >{contactNameUnfil}</Text>


        <TextInput
          ref={contactPhoneRef}
          style={styles.textInput}
          onChangeText={setContactPhoneNumber}
          placeholder="מספר טלפון של איש קשר:"
          value={contactPhoneNumber}
          keyboardType="phone-pad"
          onFocus={() => focusContactField(contactPhoneRef, 40)}
          onBlur={() => { activeInputRef.current = null; }}
        />



        <Text style={styles.warningText} >{contactPhoneNumberUnfil}</Text>
        </View>


      </ScrollView>

        <View style={styles.submitFooter}>
        <Pressable
          style={styles.submitButton}
          onPress={handleSend}>
          <Text style={styles.submitButtonText}>שלח\י</Text>
        </Pressable>
        </View>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  keyboardAvoid: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 15,
    paddingTop: 50,
  },
  backgroundImage: {
    flex: 1,
    resizeMode: 'cover',
  },
  X: {
    fontSize: 14,
    textAlign: 'left',
    color: colors.darkPurple,
    paddingTop: 10
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    marginBottom: 25,
    textAlign: 'center',
    paddingTop: 25
  },

  textInput: {
    borderColor: colors.text,
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
    fontSize: 16,
    backgroundColor: 'white',
    textAlign: 'right',
  },
  descriptionInput: {
    height: 120,
    textAlignVertical: 'top',
  },
  contactSection: {
    width: '100%',
    alignItems: 'stretch',
    marginTop: 8,
  },
  contactSectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'right',
    alignSelf: 'stretch',
    marginBottom: 16,
  },
  traitsSection: {
    marginTop: 28,
    marginBottom: 24,
    paddingTop: 8,
  },
  traitsSectionTitle: {
    fontWeight: 'bold',
    fontSize: 16,
    textAlign: 'right',
    alignSelf: 'stretch',
    marginBottom: 12,
  },
  traitsList: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
  },
  traitRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    marginVertical: 5,
    marginLeft: 12,
  },
  traitLabel: {
    paddingRight: 8,
    fontSize: 15,
    textAlign: 'right',
  },
  checkbox: {
    width: 22,
    height: 22,
    borderWidth: 2,
    borderColor: colors.text,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  checked: {
    width: 14,
    height: 14,
    backgroundColor: colors.darkPurple,
  },
  optionText: {
    fontSize: 16,
    color: colors.text,
  },
  choiceRow: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 14,
    rowGap: 8,
    marginBottom: 4,
  },
  choiceRowCompact: {
    gap: 10,
    rowGap: 6,
  },
  choiceSection: {
    marginBottom: 10,
  },
  choiceSectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.darkPurple,
    textAlign: 'right',
    marginBottom: 6,
  },
  choiceOption: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  choiceLabel: {
    fontSize: 14,
    color: colors.text,
    textAlign: 'right',
    lineHeight: 18,
  },
  unknownLabel: {
    color: colors.darkPurple,
    fontWeight: '500',
  },

  warningText: {
    fontSize: 14,
    color: 'red',
    textAlign: 'right',
    marginBottom: 8,
    marginTop: -4,
  },
  row: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginBottom: 15,
  },
  ageInput: {
    borderColor: colors.text,
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
    backgroundColor: 'white',
    width: 100,
    textAlign: 'center',
  },
  ageInputFull: {
    borderColor: colors.text,
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
    fontSize: 16,
    backgroundColor: 'white',
    textAlign: 'right',
  },
  breedDropdown: {
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 12,
    padding: 10,
    backgroundColor: 'white',
  },
  breedOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  breedOptionText: {
    fontSize: 16,
  },
  submitFooter: {
    paddingHorizontal: 15,
    paddingTop: 10,
    paddingBottom: Platform.OS === 'ios' ? 14 : 10,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderTopWidth: 1,
    borderTopColor: colors.darkPurple,
    alignItems: 'center',
  },
  submitButton: {
    backgroundColor: colors.white,
    borderColor: colors.darkPurple,
    borderWidth: 1,
    width: '100%',
    maxWidth: 200,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitButtonText: {
    color: colors.purpleIsh,
    fontSize: 18,
    fontWeight: '600',
  },
  messageContainer: {
    marginTop: 16,
    padding: 10,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
  },
  messageText: {
    fontSize: 16,
    color: colors.text,
  },
  imageUploadButton: {
    backgroundColor: colors.white,
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    alignSelf: 'center',
    borderColor: colors.darkPurple,
    borderWidth: 1,
    width: 200
  },
  imageUploadText: {
    color: colors.darkPurple,
    fontSize: 16,
  },
  image: {
    width: 200,
    height: 200,
    borderRadius: 8,
    alignSelf: 'center',
    marginBottom: 16,
  },
  traitsStyle: {
      width: 20,
      height: 20,
      borderWidth: 1,
      borderColor: 'black',
      marginLeft: 6,
  },
  traitsStyleSelected: {
    backgroundColor: colors.darkPurple,
  },
  traitsPreview: {
    fontSize: 15,
    color: colors.darkPurple,
    textAlign: 'right',
    marginTop: 8,
    marginBottom: 8,
    paddingHorizontal: 4,
  },
});

export default ApplicationFormPage