import React, { useEffect, useState } from 'react';
import { ActivityIndicator, SafeAreaView, StyleSheet, Text } from 'react-native';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './supabase';
import LoginScreen from './src/screens/LoginScreen';
import SocialHubScreen from './src/screens/SocialHubScreen';

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
    const [checking, setChecking] = useState(true);

      useEffect(() => {
          let mounted = true;

              const { data: listener } = supabase.auth.onAuthStateChange(
                    (_event, nextSession) => {
                            if (mounted) {
                                      setSession(nextSession);
                                                setChecking(false);
                                                        }
                                                              }
                                                                  );

                                                                      const checkSession = async () => {
                                                                            try {
                                                                                    const { data, error } = await supabase.auth.getSession();
                                                                                            if (error) throw error;
                                                                                                    if (mounted) setSession(data.session);
                                                                                                          } catch (error) {
                                                                                                                  console.error('Session check failed:', error);
                                                                                                                          if (mounted) setSession(null);
                                                                                                                                } finally {
                                                                                                                                        if (mounted) setChecking(false);
                                                                                                                                              }
                                                                                                                                                  };

                                                                                                                                                      checkSession();
                                                                                                                                                          return () => {
                                                                                                                                                                mounted = false;
                                                                                                                                                                      listener.subscription.unsubscribe();
                                                                                                                                                                          };
                                                                                                                                                                            }, []);

                                                                                                                                                                              if (checking) {
                                                                                                                                                                                  return (
                                                                                                                                                                                        <SafeAreaView style={styles.loading}>
                                                                                                                                                                                                <ActivityIndicator size="large" color="#8B5CF6" />
                                                                                                                                                                                                        <Text style={styles.text}>جارٍ التحقق من تسجيل الدخول...</Text>
                                                                                                                                                                                                              </SafeAreaView>
                                                                                                                                                                                                                  );
                                                                                                                                                                                                                    }

                                                                                                                                                                                                                      return session ? <SocialHubScreen /> : <LoginScreen />;
                                                                                                                                                                                                                      }

                                                                                                                                                                                                                      const styles = StyleSheet.create({
                                                                                                                                                                                                                        loading: {
                                                                                                                                                                                                                            flex: 1,
                                                                                                                                                                                                                                backgroundColor: '#0B0B14',
                                                                                                                                                                                                                                    alignItems: 'center',
                                                                                                                                                                                                                                        justifyContent: 'center',
                                                                                                                                                                                                                                          },
                                                                                                                                                                                                                                            text: { color: '#FFFFFF', marginTop: 12, fontSize: 15 },
                                                                                                                                                                                                                                            });
                                                                                                                                                                                                                                            