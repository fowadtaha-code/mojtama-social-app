import React, { useState, useEffect } from "react";
import { View, TouchableOpacity, Text, StyleSheet } from "react-native";
import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { supabase } from '../../supabase';
import LoginScreen from '../screens/LoginScreen';
import AforaHomeScreen from '../screens/AforaHomeScreen';

export default function IndexScreen() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#8b5cf6" />
      </View>
    );
  }

  if (!session && !loggedIn) {
    return (
      <View style={{flex:1}}>
        <LoginScreen onSuccess={() => setLoggedIn(true)} />
        <TouchableOpacity style={{position:"absolute",bottom:16,right:16,backgroundColor:"#222",paddingVertical:8,paddingHorizontal:12,borderRadius:8,opacity:0.85}} onPress={() => setLoggedIn(true)}>
          <Text style={{color:"#fff",fontSize:12}}>دخول للمعاينة</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return <AforaHomeScreen />;
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#100010',
  },
});
