import { View, Pressable, FlatList, Platform, StatusBar, ActivityIndicator } from 'react-native';
import { StyleSheet, Text } from '@/src/i18n/ui';
import React, { useCallback, useEffect, useState } from 'react'
import axios from 'axios';
import colors from '@/src/utils/colors';
import { radii } from '@/src/utils/sizes';
import { useRouter } from 'expo-router';
import { getApiBaseUrl } from '@/constants/Network';

export default function PublishedDogs() {
  const router = useRouter();
  const [publishedDogsList, setPublishedDogsList] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadPublishedDogs = useCallback(async () => {
    try {
      setLoading(true);
      const [ownedDogsResponse, userResponse] = await Promise.all([
        axios.get(`${getApiBaseUrl()}/api/pet/my-dogs`),
        axios.get(`${getApiBaseUrl()}/api/users/me`),
      ]);

      const ownedDogs = Array.isArray(ownedDogsResponse.data?.data) ? ownedDogsResponse.data.data : [];
      const postedDogs = Array.isArray(userResponse.data?.data?.dogs) ? userResponse.data.data.dogs : [];

      const mergedDogs = [...postedDogs, ...ownedDogs].filter(
        (dog, index, arr) => arr.findIndex((item) => String(item?._id || item?.id) === String(dog?._id || dog?.id)) === index
      );

      setPublishedDogsList(mergedDogs);
    } catch (error) {
      setPublishedDogsList([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPublishedDogs();
  }, [loadPublishedDogs]);

  const returnToMyProfile = () => {
    router.push('/src/menu/myProfile/MyProfile');
  };

  const openDogDetails = (dog) => {
    if (!dog) return;

    const hasPublishedAdFields = dog.description || dog.location || dog.contactTel;
    if (hasPublishedAdFields && (dog._id || dog.id)) {
      router.push({
        pathname: '/newDogsInformation/NewDogsInformation',
        params: { id: String(dog._id || dog.id) },
      });
      return;
    }

    router.push('/src/menu/MyDogProfilePage');
  };

  const renderPublishedDogs = ({ item }) => (
    <View style={styles.rowWrap}>
      <Pressable style={styles.publishedDog} onPress={() => openDogDetails(item)}>
        <Text style={styles.dogName}>{item.name || 'ללא שם'}</Text>
        {item.breed ? <Text style={styles.dogMeta}>גזע: {Array.isArray(item.breed) ? item.breed.join(', ') : item.breed}</Text> : null}
        {item.location ? <Text style={styles.dogMeta}>מיקום: {item.location}</Text> : null}
      </Pressable>
    </View>
  );

  return (
    <View style={styles.container}>
      <Pressable onPress={() => { returnToMyProfile() }} >
        <Text style={styles.X}> X חזור </Text>
      </Pressable>

      <Text style={styles.text}>כלבים שפרסמתי</Text>

      {loading ? (
        <ActivityIndicator style={styles.loader} color={colors.darkPurple} />
      ) : (
        <FlatList
          style={styles.list}
          contentContainerStyle={publishedDogsList.length === 0 ? styles.emptyListContent : undefined}
          data={publishedDogsList}
          renderItem={renderPublishedDogs}
          keyExtractor={(item) => String(item._id || item.id)}
          ListEmptyComponent={<Text style={styles.emptyText}>עדיין לא פרסמת כלבים.</Text>}
        />
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.purpleIsh,
    paddingTop: 15,
    marginTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  X: {
    fontSize: 14,
    textAlign: 'left',
    color: colors.darkPurple,
    paddingTop: 55,
    paddingLeft: 24,
  },
  text: {
    color: colors.text,
    fontSize: 22,
    textAlign: 'right',
    paddingHorizontal: 24,
    paddingBottom: 24,
    writingDirection: 'rtl',
  },
  loader: {
    marginTop: 40,
  },
  list: {
    flex: 1,
  },
  emptyListContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  emptyText: {
    textAlign: 'center',
    color: colors.text,
    fontSize: 16,
    paddingHorizontal: 24,
  },
  rowWrap: {
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  publishedDog: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    padding: 14,
  },
  dogName: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'right',
    writingDirection: 'rtl',
    marginBottom: 6,
  },
  dogMeta: {
    fontSize: 15,
    color: colors.text,
    textAlign: 'right',
    writingDirection: 'rtl',
    marginTop: 2,
  },
})
