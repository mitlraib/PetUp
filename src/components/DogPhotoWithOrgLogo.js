import React from 'react';
import { View, Image, StyleSheet } from 'react-native';
import colors from '@/src/utils/colors';
import { getOrganizationLogo } from '@/src/content/affiliatedOrganizations';
import { isOrganizationDog } from '@/src/utils/dogDisplay';

export default function DogPhotoWithOrgLogo({
  dog,
  imageUri,
  containerStyle,
  imageStyle,
  resizeMode = 'contain',
  onError,
  fallback = null,
  badgeSize = 42,
}) {
  if (!imageUri) {
    return fallback;
  }

  const uri =
    imageUri.includes('/uploads/letlive/') && !imageUri.includes('?')
      ? `${imageUri}?v=opt1`
      : imageUri;

  const orgLogo =
    dog && isOrganizationDog(dog) ? getOrganizationLogo(dog) : null;

  return (
    <View style={[styles.wrap, containerStyle]}>
      <Image
        source={{ uri }}
        style={[styles.image, imageStyle]}
        resizeMode={resizeMode}
        onError={onError}
      />
      {orgLogo ? (
        <View
          style={[
            styles.badge,
            {
              width: badgeSize,
              height: badgeSize,
              borderRadius: badgeSize / 2,
            },
          ]}
          pointerEvents="none"
        >
          <View
            style={[
              styles.badgeInner,
              {
                width: badgeSize - 8,
                height: badgeSize - 8,
                borderRadius: (badgeSize - 8) / 2,
              },
            ]}
          >
            <Image
              source={orgLogo}
              style={styles.badgeLogo}
              resizeMode="contain"
            />
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'relative',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  badge: {
    position: 'absolute',
    top: 8,
    right: 2,
    backgroundColor: colors.orgBadgeBg,
    borderWidth: 1.5,
    borderColor: colors.orgBadgeBorder,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 3,
    zIndex: 4,
  },
  badgeInner: {
    overflow: 'hidden',
    backgroundColor: colors.orgBadgeBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeLogo: {
    width: '78%',
    height: '78%',
  },
});
