import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Image, StyleSheet } from 'react-native';

import { getOrganizationLogo } from '@/src/content/affiliatedOrganizations';
import { isOrganizationDog } from '@/src/utils/dogDisplay';

function getDisplayedPhotoRect(containerW, containerH, imageW, imageH, resizeMode) {
  if (!containerW || !containerH) return null;
  if (resizeMode === 'cover' || resizeMode === 'stretch' || !imageW || !imageH) {
    return { left: 0, top: 0, width: containerW, height: containerH };
  }

  const scale = Math.min(containerW / imageW, containerH / imageH);
  const width = imageW * scale;
  const height = imageH * scale;
  return {
    left: (containerW - width) / 2,
    top: (containerH - height) / 2,
    width,
    height,
  };
}

export default function DogPhotoWithOrgLogo({
  dog,
  imageUri,
  containerStyle,
  imageStyle,
  resizeMode = 'contain',
  onError,
  fallback = null,
  logoSize = 42,
}) {
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (!imageUri) {
      setImageSize({ width: 0, height: 0 });
      return;
    }
    Image.getSize(
      imageUri,
      (width, height) => setImageSize({ width, height }),
      () => setImageSize({ width: 0, height: 0 }),
    );
  }, [imageUri]);

  const onContainerLayout = useCallback((event) => {
    const { width, height } = event.nativeEvent.layout;
    setContainerSize({ width, height });
  }, []);

  const photoRect = useMemo(
    () =>
      getDisplayedPhotoRect(
        containerSize.width,
        containerSize.height,
        imageSize.width,
        imageSize.height,
        resizeMode,
      ),
    [containerSize, imageSize, resizeMode],
  );

  if (!imageUri) {
    return fallback;
  }

  const logo = isOrganizationDog(dog) ? getOrganizationLogo(dog) : null;
  const logoInset = Math.max(4, Math.round(logoSize * 0.12));

  return (
    <View style={[styles.wrap, containerStyle]} onLayout={onContainerLayout}>
      <Image
        source={{ uri: imageUri }}
        style={[styles.image, imageStyle]}
        resizeMode={resizeMode}
        onError={onError}
      />
      {logo && photoRect ? (
        <Image
          source={logo}
          style={{
            position: 'absolute',
            top: photoRect.top + logoInset,
            left: photoRect.left + photoRect.width - logoSize - logoInset,
            width: logoSize,
            height: logoSize,
            opacity: 0.94,
          }}
          resizeMode="contain"
        />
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
});
