import React from 'react';
import { View, Image, StyleSheet } from 'react-native';

export default function DogPhotoWithOrgLogo({
  imageUri,
  containerStyle,
  imageStyle,
  resizeMode = 'contain',
  onError,
  fallback = null,
}) {
  if (!imageUri) {
    return fallback;
  }

  const uri =
    imageUri.includes('/uploads/letlive/') && !imageUri.includes('?')
      ? `${imageUri}?v=clean3`
      : imageUri;

  return (
    <View style={[styles.wrap, containerStyle]}>
      <Image
        source={{ uri }}
        style={[styles.image, imageStyle]}
        resizeMode={resizeMode}
        onError={onError}
      />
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
