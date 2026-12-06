if (typeof window !== "undefined") {
  const showErr = (txt) => {
    document.body.innerHTML = '<pre style="color:#fff;background:#111;padding:16px;white-space:pre-wrap">' + txt + '</pre>';
  };
  window.addEventListener("error", (e) => showErr("TANRA_ERR_HOOK: " + (e.message || e.error) + "\n" + (e.error && e.error.stack ? e.error.stack : "")));
  window.addEventListener("unhandledrejection", (e) => showErr("TANRA_ERR_HOOK: " + (e.reason && e.reason.message ? e.reason.message : e.reason)));
}
import React, { useState, useEffect } from "react";
import { View, TouchableOpacity, Text, StyleSheet, ActivityIndicator, ScrollView } from "react-native";
import { supabase } from "../../supabase";
import LoginScreen from "../screens/LoginScreen";
import AforaHomeScreen from "../screens/AforaHomeScreen";

class HomeErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; errorMsg: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMsg: "" };
  }

  static getDerivedStateFromError(error: any) {
    return {
      hasError: true,
      errorMsg: error?.message ? `${error.name}: ${error.message}\n${error.stack || ""}` : String(error),
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <ScrollView style={styles.errorBox} contentContainerStyle={{ padding: 20 }}>
          <Text style={styles.errorTitle}>حدث خطأ في الشاشة الرئيسية:</Text>
          <Text style={styles.errorText}>{this.state.errorMsg}</Text>
        </ScrollView>
      );
    }
    return this.props.children;
  }
}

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

  return (
    <HomeErrorBoundary>
      <AforaHomeScreen />
    </HomeErrorBoundary>
  );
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
  errorBox: {
    flex: 1,
    backgroundColor: "#100010",
  },
  errorTitle: {
    color: "#ff6b6b",
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 12,
  },
  errorText: {
    color: "#ffffff",
    fontSize: 12,
    fontFamily: "monospace",
  },
});
