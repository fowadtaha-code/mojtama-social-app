import React, { useState, useEffect } from "react";
import { View, TouchableOpacity, Text, StyleSheet, ActivityIndicator } from "react-native";
import { supabase } from "../../supabase";
import LoginScreen from "../screens/LoginScreen";
import AforaHomeScreen from "../screens/AforaHomeScreen";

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
      <View style={{ flex: 1 }}>
        <LoginScreen onSuccess={() => setLoggedIn(true)} />
        <TouchableOpacity
          style={styles.previewBtn}
          onPress={() => setLoggedIn(true)}
        >
          <Text style={styles.previewText}>دخول للمعاينة</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return <AforaHomeScreen />;
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#100010",
  },
  previewBtn: {
    position: "absolute",
    bottom: 16,
    right: 16,
    backgroundColor: "#8b5cf6",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  previewText: {
    color: "#ffffff",
    fontSize: 12,
  },
});
