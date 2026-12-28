/** Expo config — cleartext HTTP allowed only in dev/preview, not in Play Store builds. */
const IS_PRODUCTION_BUILD = process.env.EAS_BUILD_PROFILE === 'production';

module.exports = {
  expo: {
    name: 'PetUp',
    slug: 'petup',
    version: '1.1.0',
    orientation: 'portrait',
    icon: './assets/images/icon.png',
    scheme: 'myapp',
    userInterfaceStyle: 'light',
    splash: {
      image: './assets/images/logo-splash.png',
      resizeMode: 'contain',
      backgroundColor: '#E4D0EF',
    },
    android: {
      package: 'com.petup.app',
      supportsRTL: false,
      softwareKeyboardLayoutMode: 'resize',
      // Added by expo-audio; music only plays while the app is open.
      blockedPermissions: [
        'android.permission.FOREGROUND_SERVICE',
        'android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK',
      ],
      adaptiveIcon: {
        foregroundImage: './assets/images/adaptive-icon.png',
        backgroundColor: '#E4D0EF',
      },
    },
    ios: {
      supportsTablet: true,
    },
    web: {
      bundler: 'metro',
      output: 'static',
      favicon: './assets/images/favicon.png',
    },
    plugins: [
      'expo-router',
      [
        'expo-splash-screen',
        {
          backgroundColor: '#E4D0EF',
          image: './assets/images/logo-splash.png',
          // Android 12+ shows only a 192dp circle; a wider image is cropped.
          imageWidth: 240,
          resizeMode: 'contain',
        },
      ],
      [
        'expo-build-properties',
        {
          android: {
            // Google Play / production: HTTPS only. Dev builds may use local http:// API.
            usesCleartextTraffic: !IS_PRODUCTION_BUILD,
          },
        },
      ],
    ],
    extra: {
      router: {},
      eas: {
        projectId: '03ef8824-ee33-4866-ae5a-42f6e1248afb',
      },
    },
  },
};
