import { View, Pressable, ScrollView } from 'react-native';
import { StyleSheet, Text } from '@/src/i18n/ui';
import React, { useCallback, useState } from 'react';
import { useRouter } from 'expo-router';
import { useAuth } from '@/src/context/AuthContext';
import colors from '@/src/utils/colors';
import { radii } from '@/src/utils/sizes';
import { t } from '@/src/i18n';

export default function DislikedDogsHistory() {
  const { user } = useAuth();
  const router = useRouter();
  const [isNavigate, setIsNavigate] = useState(false);

  const dislikedDogs = (user?.dislikes || [])
    .map((dog) => {
      if (dog && typeof dog === 'object') return dog;
      return { _id: String(dog), name: 'כלב' };
    })
    .filter((dog) => dog?._id);

  const returnToMainPage = useCallback(() => {
    if (isNavigate) return;
    try {
      setIsNavigate(true);
      router.replace('/swipepage/SwipePage');
    } finally {
      setTimeout(() => setIsNavigate(false), 500);
    }
  }, [isNavigate]);

  const openDog = (id) => {
    router.navigate({ pathname: 'newDogsInformation/NewDogsInformation', params: { id } });
  };

  return (
    <ScrollView>
      <View style={styles.container}>
        <Pressable onPress={returnToMainPage} disabled={isNavigate}>
          <Text style={styles.X}>X חזור</Text>
        </Pressable>

        {dislikedDogs.length > 0 ? (
          <View>
            <Text style={styles.name}>{t('שלום, {name} !', { name: user?.firstName || '' })}</Text>
            <Text style={styles.name}>הנה כל הכלבים שסומנו ב-X:</Text>
            {React.Children.toArray(
              dislikedDogs.map((dog) => (
                <Pressable key={dog._id} onPress={() => openDog(dog._id)}>
                  <Text style={styles.menuHeader}>{`${dog?.name || 'כלב'} ✖`}</Text>
                </Pressable>
              ))
            )}
          </View>
        ) : (
          <Text style={styles.noDogs}>עדיין לא סומנו כלבים ב-X...</Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginBottom: 100,
    backgroundColor: colors.purpleIsh,
  },
  name: {
    fontSize: 22,
    color: colors.text,
    paddingTop: 40,
    paddingHorizontal: 30,
    alignSelf: 'center',
    textAlign: 'center',
  },
  noDogs: {
    fontSize: 22,
    color: colors.text,
    paddingTop: 100,
    padding: 40,
    alignSelf: 'center',
  },
  X: {
    fontSize: 14,
    textAlign: 'left',
    color: colors.darkPurple,
    paddingTop: 70,
    paddingLeft: 40,
  },
  menuHeader: {
    fontSize: 18,
    borderColor: colors.cardBorder,
    borderWidth: 1,
    color: colors.text,
    marginTop: 30,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: 14,
    textAlign: 'center',
    alignSelf: 'center',
    width: '90%',
    writingDirection: 'rtl',
  },
});
