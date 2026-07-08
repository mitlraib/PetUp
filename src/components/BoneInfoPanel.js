import React from 'react';
import { View, ImageBackground, StyleSheet } from 'react-native';

const bonePanelImage = require('../../assets/images/bone-panel.png');

/**
 * Dog-bone info panel with the original image and a thicker center.
 */
export default function BoneInfoPanel({ children, style, contentStyle }) {
  return (
    <View style={[styles.wrap, style]}>
      <ImageBackground
        source={bonePanelImage}
        style={styles.bone}
        imageStyle={styles.boneImage}
        resizeMode="stretch"
      >
        <View style={[styles.content, contentStyle]}>{children}</View>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
  },
  bone: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  boneImage: {
    width: '100%',
    height: '100%',
  },
  content: {
    width: '54%',
    paddingVertical: 14,
    paddingHorizontal: 2,
    justifyContent: 'center',
  },
});
