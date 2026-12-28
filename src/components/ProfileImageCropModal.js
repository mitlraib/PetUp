import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Modal, View, Pressable, Image, Dimensions, ActivityIndicator, Platform } from 'react-native';
import { StyleSheet, Text } from '@/src/i18n/ui';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import * as ImageManipulator from 'expo-image-manipulator';
import colors from '@/src/utils/colors';

const { width: SCREEN_W } = Dimensions.get('window');
const CROP_SIZE = Math.min(SCREEN_W - 48, 320);
const MIN_PINCH_SCALE = 1;
const MAX_PINCH_SCALE = 4;

function clamp(value, min, max) {
  'worklet';
  return Math.min(max, Math.max(min, value));
}

export default function ProfileImageCropModal({
  visible,
  imageUri,
  imageWidth,
  imageHeight,
  onCancel,
  onComplete,
}) {
  const [imgSize, setImgSize] = useState(null);
  const [busy, setBusy] = useState(false);
  const transformRef = useRef({
    pinchScale: 1,
    translateX: 0,
    translateY: 0,
    baseScale: 1,
  });

  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const savedTranslateX = useSharedValue(0);
  const savedTranslateY = useSharedValue(0);
  const imgW = useSharedValue(0);
  const imgH = useSharedValue(0);
  const baseScale = useSharedValue(1);

  const syncTransformRef = useCallback((pinchScale, tx, ty, base) => {
    transformRef.current = {
      pinchScale,
      translateX: tx,
      translateY: ty,
      baseScale: base,
    };
  }, []);

  const resetTransform = useCallback(() => {
    scale.value = 1;
    savedScale.value = 1;
    translateX.value = 0;
    translateY.value = 0;
    savedTranslateX.value = 0;
    savedTranslateY.value = 0;
    syncTransformRef(1, 0, 0, transformRef.current.baseScale || 1);
  }, [scale, savedScale, translateX, translateY, savedTranslateX, savedTranslateY, syncTransformRef]);

  const applyImageDimensions = useCallback((width, height) => {
    if (!width || !height) return;
    setImgSize({ width, height });
    imgW.value = width;
    imgH.value = height;
    const nextBaseScale = Math.max(CROP_SIZE / width, CROP_SIZE / height);
    baseScale.value = nextBaseScale;
    syncTransformRef(1, 0, 0, nextBaseScale);
  }, [imgW, imgH, baseScale, syncTransformRef]);

  useEffect(() => {
    if (!visible || !imageUri) return undefined;

    resetTransform();
    setImgSize(null);
    let cancelled = false;

    if (imageWidth > 0 && imageHeight > 0) {
      applyImageDimensions(imageWidth, imageHeight);
      return undefined;
    }

    Image.getSize(
      imageUri,
      (width, height) => {
        if (cancelled) return;
        applyImageDimensions(width, height);
      },
      () => {
        if (!cancelled) setImgSize(null);
      },
    );

    return () => {
      cancelled = true;
    };
  }, [visible, imageUri, imageWidth, imageHeight, resetTransform, applyImageDimensions]);

  const composed = useMemo(() => {
    const clampTranslation = (tx, ty, pinchScale) => {
      'worklet';
      const w = imgW.value;
      const h = imgH.value;
      if (!w || !h) return { x: tx, y: ty };

      const currentScale = baseScale.value * pinchScale;
      const displayW = w * currentScale;
      const displayH = h * currentScale;
      const maxX = Math.max(0, (displayW - CROP_SIZE) / 2);
      const maxY = Math.max(0, (displayH - CROP_SIZE) / 2);
      return {
        x: clamp(tx, -maxX, maxX),
        y: clamp(ty, -maxY, maxY),
      };
    };

    const persistTransform = () => {
      'worklet';
      runOnJS(syncTransformRef)(
        scale.value,
        translateX.value,
        translateY.value,
        baseScale.value,
      );
    };

    const pinch = Gesture.Pinch()
      .onUpdate((event) => {
        scale.value = clamp(savedScale.value * event.scale, MIN_PINCH_SCALE, MAX_PINCH_SCALE);
      })
      .onEnd(() => {
        savedScale.value = scale.value;
        const next = clampTranslation(translateX.value, translateY.value, scale.value);
        translateX.value = withTiming(next.x);
        translateY.value = withTiming(next.y);
        savedTranslateX.value = next.x;
        savedTranslateY.value = next.y;
        persistTransform();
      });

    const pan = Gesture.Pan()
      .onUpdate((event) => {
        const next = clampTranslation(
          savedTranslateX.value + event.translationX,
          savedTranslateY.value + event.translationY,
          scale.value,
        );
        translateX.value = next.x;
        translateY.value = next.y;
      })
      .onEnd(() => {
        savedTranslateX.value = translateX.value;
        savedTranslateY.value = translateY.value;
        persistTransform();
      });

    return Gesture.Simultaneous(pinch, pan);
  }, [
    syncTransformRef,
    scale,
    savedScale,
    translateX,
    translateY,
    savedTranslateX,
    savedTranslateY,
    imgW,
    imgH,
    baseScale,
  ]);

  const imageWrapperStyle = useAnimatedStyle(() => {
    const w = imgW.value;
    const h = imgH.value;
    if (!w || !h) {
      return {
        opacity: 1,
        width: CROP_SIZE,
        height: CROP_SIZE,
      };
    }

    const currentScale = baseScale.value * scale.value;
    return {
      opacity: 1,
      width: w * currentScale,
      height: h * currentScale,
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
      ],
    };
  });

  const handleImageLoad = useCallback((event) => {
    if (imgSize) return;
    const { width, height } = event.nativeEvent.source;
    applyImageDimensions(width, height);
  }, [imgSize, applyImageDimensions]);

  const handleDone = async () => {
    if (!imgSize || busy) return;

    setBusy(true);
    try {
      const { pinchScale, translateX: tx, translateY: ty, baseScale: base } = transformRef.current;
      const currentScale = base * pinchScale;
      const displayW = imgSize.width * currentScale;
      const displayH = imgSize.height * currentScale;
      const offsetX = (CROP_SIZE - displayW) / 2 + tx;
      const offsetY = (CROP_SIZE - displayH) / 2 + ty;
      const cropW = CROP_SIZE / currentScale;
      const cropH = CROP_SIZE / currentScale;

      let originX = Math.round(-offsetX / currentScale);
      let originY = Math.round(-offsetY / currentScale);
      originX = clamp(originX, 0, imgSize.width - cropW);
      originY = clamp(originY, 0, imgSize.height - cropH);

      const result = await ImageManipulator.manipulateAsync(
        imageUri,
        [{
          crop: {
            originX,
            originY,
            width: Math.round(cropW),
            height: Math.round(cropH),
          },
        }],
        { compress: 0.85, format: ImageManipulator.SaveFormat.JPEG },
      );

      onComplete(result.uri);
    } catch {
      onCancel();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onCancel}>
      <GestureHandlerRootView style={styles.root}>
        <View style={styles.toolbar}>
          <Pressable onPress={onCancel} hitSlop={10} disabled={busy}>
            <Text style={styles.toolbarBtn}>ביטול</Text>
          </Pressable>
          <Text style={styles.toolbarTitle}>עריכת תמונה</Text>
          <Pressable onPress={handleDone} hitSlop={10} disabled={busy || !imgSize}>
            <Text style={[styles.toolbarBtn, styles.toolbarDone]}>
              {busy ? '...' : 'סיום'}
            </Text>
          </Pressable>
        </View>

        <Text style={styles.subtitle}>
          גררו ו/או קרבו/הרחיקו כדי למקם את התמונה בתוך המסגרת
        </Text>

        <View style={styles.stageWrap}>
          <GestureDetector gesture={composed}>
            <Animated.View style={styles.cropStage}>
              {imageUri ? (
                <Animated.View style={styles.imageCenter}>
                  <Animated.View style={imageWrapperStyle}>
                    <Image
                      source={{ uri: imageUri }}
                      style={styles.cropImage}
                      resizeMode="cover"
                      onLoad={handleImageLoad}
                    />
                  </Animated.View>
                </Animated.View>
              ) : null}

              {!imgSize ? (
                <View style={styles.loadingOverlay} pointerEvents="none">
                  <ActivityIndicator color={colors.white} size="large" />
                </View>
              ) : null}

              <View pointerEvents="none" style={styles.frameOverlay}>
                <View style={styles.frameCornerTL} />
                <View style={styles.frameCornerTR} />
                <View style={styles.frameCornerBL} />
                <View style={styles.frameCornerBR} />
              </View>

              <View pointerEvents="none" style={styles.hintPill}>
                <Text style={styles.hintText}>מסגרת ריבועית — זה מה שיוצג בפרופיל</Text>
              </View>
            </Animated.View>
          </GestureDetector>
        </View>

        {busy ? (
          <View style={styles.busyRow}>
            <ActivityIndicator color={colors.darkPurple} />
            <Text style={styles.busyText}>שומרים...</Text>
          </View>
        ) : null}
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.purpleIsh,
    paddingTop: Platform.OS === 'android' ? 36 : 56,
    paddingHorizontal: 16,
  },
  toolbar: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.darkPurple,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 14,
  },
  toolbarTitle: {
    color: colors.white,
    fontSize: 17,
    fontWeight: '700',
    writingDirection: 'rtl',
  },
  toolbarBtn: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
    minWidth: 52,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  toolbarDone: {
    fontWeight: '800',
  },
  subtitle: {
    textAlign: 'center',
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
    writingDirection: 'rtl',
    marginBottom: 18,
    paddingHorizontal: 8,
  },
  stageWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cropStage: {
    width: CROP_SIZE,
    height: CROP_SIZE,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#2A1A3D',
    borderWidth: 2,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageCenter: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cropImage: {
    width: '100%',
    height: '100%',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(42, 26, 61, 0.35)',
  },
  frameOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  frameCornerTL: {
    position: 'absolute',
    top: 8,
    left: 8,
    width: 22,
    height: 22,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderColor: colors.white,
  },
  frameCornerTR: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 22,
    height: 22,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderColor: colors.white,
  },
  frameCornerBL: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    width: 22,
    height: 22,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderColor: colors.white,
  },
  frameCornerBR: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    width: 22,
    height: 22,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderColor: colors.white,
  },
  hintPill: {
    position: 'absolute',
    bottom: 10,
    alignSelf: 'center',
    backgroundColor: colors.darkPurple,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    maxWidth: CROP_SIZE - 20,
  },
  hintText: {
    fontSize: 12,
    textAlign: 'center',
    writingDirection: 'rtl',
    fontWeight: '600',
    color: colors.white,
  },
  busyRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingBottom: 24,
  },
  busyText: {
    color: colors.darkPurple,
    fontSize: 14,
    writingDirection: 'rtl',
  },
});
