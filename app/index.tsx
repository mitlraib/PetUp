import React from 'react';
import { SafeAreaView, Platform, StatusBar } from 'react-native';
import { StyleSheet } from '@/src/i18n/ui';

import { colors } from '@/src/utils/colors';
import { Login } from './authentication/Login';

export default function index() {
  return (
    <SafeAreaView style={styles.container}>
      <Login />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
    backgroundColor: colors.purpleIsh,
  },
});
