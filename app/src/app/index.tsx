import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { onAuthStateChanged } from 'firebase/auth';

import { auth } from '../constants/firebase';
import LoginScreen from '../screens/LoginScreen';
import AforaHomeScreen from '../screens/AforaHomeScreen';

export default function IndexScreen() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#A78BFA" />
      </View>
    );
  }

  return user ? <AforaHomeScreen /> : <LoginScreen />;
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: '#100D1D',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
