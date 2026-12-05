import React, { useEffect, useState, Component, ReactNode } from 'react';
import { View, Text, ActivityIndicator, StyleSheet, ScrollView } from 'react-native';
import { supabase } from '../../supabase';
import LoginScreen from '../screens/LoginScreen';
import AforaHomeScreen from '../screens/AforaHomeScreen';

interface Props {
  children: ReactNode;
}
interface State {
  hasError: boolean;
  errorMsg: string;
  errorStack: string;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, errorMsg: '', errorStack: '' };
  }
  static getDerivedStateFromError(error: any): State {
    return {
      hasError: true,
      errorMsg: error?.message || String(error),
      errorStack: error?.stack || '',
    };
  }
  render() {
    if (this.state.hasError) {
      return (
        <ScrollView style={styles.errorBox} contentContainerStyle={styles.errorContent}>
          <Text style={styles.errorTitle}>حدث خطأ بعد تسجيل الدخول:</Text>
          <Text style={styles.errorMessage}>{this.state.errorMsg}</Text>
          {!!this.state.errorStack && (
            <Text style={styles.errorStack}>{this.state.errorStack}</Text>
          )}
        </ScrollView>
      );
    }
    return this.props.children;
  }
}

export default function AppIndex() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) return;
        setUser(data?.session?.user ?? null);
        setLoading(false);
      })
      .catch(() => {
        if (!mounted) return;
        setLoading(false);
      });

    let subscription: any = null;
    try {
      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        if (!mounted) return;
        setUser(session?.user ?? null);
        setLoading(false);
      });
      subscription = data?.subscription;
    } catch {
      if (mounted) setLoading(false);
    }

    return () => {
      mounted = false;
      try {
        subscription?.unsubscribe?.();
      } catch {}
    };
  }, []);

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#7C3AED" />
      </View>
    );
  }

  if (!user) {
    return <LoginScreen />;
  }

  return (
    <ErrorBoundary>
      <AforaHomeScreen />
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#100D10',
  },
  errorBox: {
    flex: 1,
    backgroundColor: '#100D10',
  },
  errorContent: {
    padding: 20,
  },
  errorTitle: {
    color: '#FF6B6B',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  errorMessage: {
    color: '#FFFFFF',
    fontSize: 15,
    marginBottom: 12,
  },
  errorStack: {
    color: '#BBBBCC',
    fontSize: 12,
  },
});
