import React, { useEffect, useMemo, useState } from 'react';
import { View, Image } from 'react-native';
import { StyleSheet } from '@/src/i18n/ui';
import colors from '@/src/utils/colors';
import { getOrganizationLogo } from '@/src/content/affiliatedOrganizations';
import { isOrganizationDog } from '@/src/utils/dogDisplay';
import { extractUploadAssetPath, resolveProductionAssetUrl } from '@/constants/Network';

/**
 * A couple of the letlive bulk-imported photos (Lav, Maya) already have the
 * organization's own logo baked into the pixels by letlive themselves — showing our
 * corner badge on top of those specific photos creates a duplicate logo.
 */
const PHOTOS_WITH_BUILTIN_ORG_WATERMARK = ['letlive-lav.jpeg', 'letlive-maya-v2.jpg'];

function hasBuiltInOrgWatermark(uri) {
  if (!uri) return false;
  return PHOTOS_WITH_BUILTIN_ORG_WATERMARK.some((name) => uri.includes(name));
}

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
  const resolvedUri = useMemo(() => {
    if (!imageUri) return '';
    if (imageUri.includes('/uploads/letlive/') && !imageUri.includes('?')) {
      return `${imageUri}?v=opt1`;
    }
    return imageUri;
  }, [imageUri]);

  const [displayUri, setDisplayUri] = useState(resolvedUri);
  const [triedProductionFallback, setTriedProductionFallback] = useState(false);

  useEffect(() => {
    setDisplayUri(resolvedUri);
    setTriedProductionFallback(false);
  }, [resolvedUri]);

  if (!displayUri) {
    return fallback;
  }

  const orgLogo =
    dog && isOrganizationDog(dog) && !hasBuiltInOrgWatermark(imageUri)
      ? getOrganizationLogo(dog)
      : null;

  const handleImageError = (event) => {
    if (!triedProductionFallback && extractUploadAssetPath(displayUri)) {
      const productionUri = resolveProductionAssetUrl(displayUri);
      if (productionUri && productionUri !== displayUri) {
        setTriedProductionFallback(true);
        setDisplayUri(productionUri);
        return;
      }
    }
    onError?.(event);
  };

  return (
    <View style={[styles.wrap, containerStyle]}>
      <Image
        source={{ uri: displayUri }}
        style={[styles.image, imageStyle]}
        resizeMode={resizeMode}
        onError={handleImageError}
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
