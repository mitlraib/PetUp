/** Expo config — cleartext HTTP allowed only in dev/preview, not in Play Store builds. */
const IS_PRODUCTION_BUILD = process.env.EAS_BUILD_PROFILE === 'production';

module.exports = {
  expo: {
    name: 'PetUp',
    slug: 'petup',
    version: '1.0.5',
    orientation: 'portrait',
    icon: './assets/images/icon.png',
    scheme: 'myapp',
    userInterfaceStyle: 'light',
    splash: {
      image: './assets/images/splash.png',
      resizeMode: 'contain',
      backgroundColor: '#da8ee7',
    },
    android: {
      package: 'com.petup.app',
      supportsRTL: false,
      softwareKeyboardLayoutMode: 'resize',
      adaptiveIcon: {
        foregroundImage: './assets/images/adaptive-icon.png',
        backgroundColor: '#da8ee7',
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
          backgroundColor: '#da8ee7',
          image: './assets/images/splash.png',
          imageWidth: 220,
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
