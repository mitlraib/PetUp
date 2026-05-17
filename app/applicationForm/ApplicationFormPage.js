
//ApplicationFormPage.js
import colors from '@/src/utils/colors';
import React, { useState, useEffect, useCallback } from 'react';
import { Text, View, StyleSheet, TouchableOpacity, ScrollView, Alert, TextInput, Image, Pressable, ImageBackground, KeyboardAvoidingView, Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import axios from 'axios';
import { getApiBaseUrl, resolveApiAssetUrl } from '@/constants/Network';
import { useDogs } from '@/src/context/DogContext';
import { getApiErrorMessage } from '@/src/utils/apiError';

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


  const renderCheckbox = (isChecked, onChange) => (
    <TouchableOpacity
      style={styles.checkbox}
      onPress={onChange}>
      {isChecked && <View style={styles.checked} />}
    </TouchableOpacity>
  );


  const toggleBreedSelection = (breed) => {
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

    const hasSex = femaleChecked || maleChecked
    const hasBreeds = selectedBreeds.length > 0
    const hasTrain = trainedChecked || untrainedChecked
    const hasVacc = vaccinatedChecked || notVaccinatedChecked
    const hasSter = spayedChecked || notSpayedChecked
    const hasSize = largeChecked || mediumChecked || smallChecked
    const hasHome = houseChecked || gardenChecked
    const hasPotty = needsChecked || noNeedsChecked
    const hasHypo = hypoallergenicChecked || notHypoallergenicChecked
    const hasAgeUnit = yearsChecked || monthsChecked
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
    setAgeInNumbersUnfil(ageInNumbers ? "" : "נא למלא את גיל הכלב")
    setMonthsCheckedUnfil(hasAgeUnit ? "" : "נא למלא את חודשי  הכלב")
    setDescriptionUnfil(description ? "" : "נא למלא את תיאור הכלב")
    setLocationUnfil(location ? "" : "נא למלא את מיקום הכלב")
    setContactNameUnfil(contactName ? "" : "נא למלא את שם איש הקשר  ")
    setContactPhoneNumberUnfil(contactPhoneNumber ? "" : "נא למלא את מספר הטלפון של איש הקשר ")
    setImageUnfil(hasImage ? "" : "נא לעלות את תמונת הכלב")

    const isValid = hasSex && dogName && hasBreeds && hasTrain && hasVacc && hasSter && hasSize && hasHome && hasPotty &&
      hasHypo && ageInNumbers && hasAgeUnit && description && location && contactName && contactPhoneNumber && hasImage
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
    setDogNameUnfil(""); setDescriptionUnfil("");
    setAgeInNumbersUnfil(""); setLocationUnfil(""); setSexCheckedUnfil("");
    setHouseCheckedUnfil(""); setTrainedCheckedUnfil(""); setVaccinatedCheckedUnfil("");
    setNeedsCheckedUnfil(""); setSizeCheckedUnfil(""); setSpayedCheckedUnfil(""); setHypoallergenicCheckedUnfil("")
    setMonthsCheckedUnfil(""); setContactNameUnfil(""); setContactPhoneNumberUnfil("");
    setBreedsUnfil(""); setImageUnfil(""); setDescriptionCharectersCounter(0)
    setSelectedTraits([])
    setDescriptionTraits('')
  };


  



  const insertDogInfo = async () => {
    try {
      let size = "small"
      if (largeChecked) {
        size = "large"
      }
      if (mediumChecked) {
        size = "medium"
      }
      if (smallChecked) {
        size =  "small"
      }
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
        age: ageInNumbers,
        male: maleChecked,
        indoor: houseChecked,
        trained: trainedChecked,
        vaccinated: vaccinatedChecked,
        pottyTrained: needsChecked,
        hypoallergenic:hypoallergenicChecked,
        sterilized: spayedChecked,
        puppy: monthsChecked,
        breed: selectedBreeds,
        size,
        image: imageUrl,
        contactName,
        contactTel: contactPhoneNumber,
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
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
      >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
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


        <View style={styles.row}>
          {renderCheckbox(maleChecked, () => {
            setMaleChecked(!maleChecked);
            setFemaleChecked(false);
          })}
          <Text style={styles.optionText}>                                זכר   </Text>

          {renderCheckbox(femaleChecked, () => {
            setFemaleChecked(!femaleChecked);
            setMaleChecked(false);
          })}
          <Text style={styles.optionText}>   נקבה        </Text>
        </View>

        <Text style={styles.warningText}>{sexCheckedUnfil}</Text>


        <View style={styles.row}>
          {renderCheckbox(trainedChecked, () => {
            setTrainedChecked(!trainedChecked);
            setUntrainedChecked(false);
          })}
          <View>

            {maleChecked ? (<Text style={styles.optionText}>                           מאולף  </Text>) :
              (<Text style={styles.optionText}>                        מאולפת   </Text>)}
          </View>
          {renderCheckbox(untrainedChecked, () => {
            setUntrainedChecked(!untrainedChecked);
            setTrainedChecked(false);
          })}
          {maleChecked ? (<Text style={styles.optionText}>לא מאולף    </Text>) :
            (<Text style={styles.optionText}>לא מאולפת </Text>)}
        </View>
        <Text style={styles.warningText}>{trainedCheckedUnfil}</Text>


        <View style={styles.row}>
          {renderCheckbox(vaccinatedChecked, () => {
            setVaccinatedChecked(!vaccinatedChecked);
            setNotVaccinatedChecked(false);
          })}
          {maleChecked ? (<Text style={styles.optionText}>                          מחוסן    </Text>) :
            (<Text style={styles.optionText}>                         מחוסנת   </Text>)}
          {renderCheckbox(notVaccinatedChecked, () => {
            setNotVaccinatedChecked(!notVaccinatedChecked);
            setVaccinatedChecked(false);
          })}
          {maleChecked ? (<Text style={styles.optionText}>לא מחוסן     </Text>) :
            (<Text style={styles.optionText}>לא מחוסנת </Text>)}
        </View>
        <Text style={styles.warningText}>{vaccinatedCheckedUnfil}</Text>

        <View style={styles.row}>
          {renderCheckbox(spayedChecked, () => {
            setSpayedChecked(!spayedChecked);
            setNotSpayedChecked(false);
          })}
          {maleChecked ? (<Text style={styles.optionText}>                          מסורס   </Text>) :
            (<Text style={styles.optionText}>                          מעוקרת  </Text>)}
          {renderCheckbox(notSpayedChecked, () => {
            setNotSpayedChecked(!notSpayedChecked);
            setSpayedChecked(false);
          })}
          {maleChecked ? (<Text style={styles.optionText}>לא מסורס    </Text>) :
            (<Text style={styles.optionText}>לא מעוקרת </Text>)}
        </View>
        <Text style={styles.warningText}>{spayedCheckedUnfil}</Text>

        <View style={styles.row}>
          {renderCheckbox(largeChecked, () => {
            setLargeChecked(!largeChecked);
            setMediumChecked(false);
            setSmallChecked(false);
          })}

          {maleChecked ? (<Text style={styles.optionText}>          גדול     </Text>) :
            (<Text style={styles.optionText}>        גדולה  </Text>)}

          {renderCheckbox(mediumChecked, () => {
            setMediumChecked(!mediumChecked);
            setLargeChecked(false);
            setSmallChecked(false);
          })}

          {maleChecked ? (<Text style={styles.optionText}>         בינוני  </Text>) :
            (<Text style={styles.optionText}>          בינונית  </Text>)}


          {renderCheckbox(smallChecked, () => {
            setSmallChecked(!smallChecked);
            setLargeChecked(false);
            setMediumChecked(false);
          })}

          {maleChecked ? (<Text style={styles.optionText}>  קטן     </Text>) :
            (<Text style={styles.optionText}> קטנה  </Text>)}


        </View>
        <Text style={styles.warningText}>{sizeCheckedUnfil}</Text>


        <View style={styles.row}>
          {renderCheckbox(houseChecked, () => {
            setHouseChecked(!houseChecked);
            setGardenChecked(false);
          })}


          {maleChecked ? (<Text style={styles.optionText}>     מתאים גם לבית </Text>) :
            (<Text style={styles.optionText}>      מתאימה גם לבית </Text>)}


          {renderCheckbox(gardenChecked, () => {
            setGardenChecked(!gardenChecked);
            setHouseChecked(false);
          })}



          {maleChecked ? (<Text style={styles.optionText}>  מתאים רק לגינה </Text>) :
            (<Text style={styles.optionText}>  מתאימה רק לגינה </Text>)}

        </View>
        <Text style={styles.warningText}>{houseCheckedUnfil}</Text>

        <View style={styles.row}>
          {renderCheckbox(needsChecked, () => {
            setNeedsChecked(!needsChecked);
            setNoNeedsChecked(false);
          })}


          {maleChecked ? (<Text style={styles.optionText}> מחונך לצרכים בחוץ</Text>) :
            (<Text style={styles.optionText}>    מחונכת לצרכים בחוץ</Text>)}


          {renderCheckbox(noNeedsChecked, () => {
            setNoNeedsChecked(!noNeedsChecked);
            setNeedsChecked(false);
          })}

          <Text style={styles.optionText}>עושה צרכים בבית</Text>
        </View>
        <Text style={styles.warningText}>{needsCheckedUnfil}</Text>

        
        
        <View style={styles.row}>
          {renderCheckbox(hypoallergenicChecked, () => {
            setHypoallergenicChecked(!hypoallergenicChecked);
            setNotHypoallergenicChecked(false);
          })}


          {maleChecked ? (<Text style={styles.optionText}> היפואלרגני</Text>) :
            (<Text style={styles.optionText}>   היפואלרגנית</Text>)}


          {renderCheckbox(notHypoallergenicChecked, () => {
            setNotHypoallergenicChecked(!notHypoallergenicChecked);
            setHypoallergenicChecked(false);
          })}

          <Text style={styles.optionText}> לא היפואלרגני\לא ידוע </Text>
        </View>
        <Text style={styles.warningText}>{hypoallergenicCheckedUnfil}</Text>



        <View style={styles.row}>
          {renderCheckbox(monthsChecked, () => {
            setMonthsChecked(!monthsChecked);
            setYearsChecked(false);
          })}
          <Text style={styles.optionText}>             חודשים </Text>

          {renderCheckbox(yearsChecked, () => {
            setYearsChecked(!yearsChecked);
            setMonthsChecked(false);
          })}
          <Text style={styles.optionText}> שנים</Text>

          <TextInput
            style={styles.ageInput}
            onChangeText={setAgeInNumbers}
            placeholder="גיל:"
            value={ageInNumbers}
            keyboardType="numeric"
          />
        </View>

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
          style={[styles.textInput, { height: 120 ,marginBottom:-40}]}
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

        <View style={{ flexDirection: "row-reverse", flexWrap: 'wrap', paddingBottom:70 }}>

        <Text  style={{fontWeight:'bold', fontSize:16}}>בחר תכונות:</Text>
      {traits.map((trait, index) => (
        <TouchableOpacity
          key={index}
          onPress={() => toggleTrait(trait)}
          style={{
            flexDirection: 'row',
            marginVertical: 5,
          }}
        >
          <View
            style={[
              styles.traitsStyle,
              selectedTraits.includes(trait) && styles.traitsStyleSelected,
            ]}
          />
          <Text style={{paddingRight:15}}>{trait}</Text>
        </TouchableOpacity>
      ))}
          </View>

        <TouchableOpacity style={styles.imageUploadButton} onPress={pickImage}>
          <Text style={styles.imageUploadText}>העלה תמונה</Text>
        </TouchableOpacity>
        {imageUri && <Image source={{ uri: imageUri }} style={styles.image} />}

        <Text style={styles.warningText}>{imageUnfil}</Text>

        <Text style={{ fontSize: 18, paddingBottom: 20 }} >פרטי קשר של המוסר: </Text>

        <TextInput
          style={styles.textInput}
          onChangeText={setContactName}
          placeholder="שם איש קשר:"
          value={contactName}
        />
        <Text style={styles.warningText} >{contactNameUnfil}</Text>


        <TextInput
          style={styles.textInput}
          onChangeText={setContactPhoneNumber}
          placeholder="מספר טלפון של איש קשר:"
          value={contactPhoneNumber}
          keyboardType="numeric"
        />



        <Text style={styles.warningText} >{contactPhoneNumberUnfil}</Text>


        <Pressable
          style={styles.submitButton}
          onPress={handleSend}>
          <Text style={styles.submitButtonText}>שלח\י</Text>
        </Pressable>


      </ScrollView>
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
    paddingBottom: 320,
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

  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: colors.text,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,

  },
  checked: {
    width: 16,
    height: 16,
    backgroundColor: "black"
  },
  optionText: {
    fontSize: 16,
    color: colors.text,
  },

  warningText: {
    fontSize: 16,
    color: "red",
    paddingBottom: 60,

  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginBottom: 15,

  },
  ageInput: {
    borderColor: colors.text,
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginLeft: 10,
    fontSize: 16,
    backgroundColor: 'white',
    width: 100,
    textAlign: 'center',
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
  submitButton: {
    backgroundColor: colors.white,
    borderColor: colors.darkPurple,
    borderWidth: 1,
    width: 150,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 24,
  },
  submitButtonText: {
    color: colors.purpleIsh,
    fontSize: 18,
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
      marginRight: 5,
      marginLeft:15,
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