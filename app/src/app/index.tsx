import React, { useEffect, useState, Component, ReactNode } from 'react';
import { View, Text, ActivityIndicator, StyleSheet, ScrollView } from 'react-native';
import { supabase } from '../../supabase';
import LoginScreen from '../screens/LoginScreen';
import AforaHomeScreen from '../screens/AforaHomeScreen';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  errorStack: string;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '', errorStack: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || String(error),
      errorStack: error?.stack || '',
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Home screen crash:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <ScrollView style={styles.errorBox} contentContainerStyle={styles.errorContent}>
          <Text style={styles.errorTitle}>حدث خطأ بعد تسجيل الدخول:</Text>
          <Text style={styles.errorMessage}>{this.state.errorMessage}</Text>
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

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setUser(data?.session?.user ?? null);
      setLoading(false);
    }).catch(() => {
      if (!mounted) return;
      setLoading(false);
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription?.subscription?.unsubscribe();
    };
  }, []);

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" />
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
    color: '#B8B8C7',
    fontSize: 12,
  },
});
