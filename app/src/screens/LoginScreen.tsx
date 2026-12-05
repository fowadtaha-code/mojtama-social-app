import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { supabase } from '../../supabase';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isRegister, setIsRegister] = useState(false);

  
  const showMsg = (title: string, msg: string) => {
    if (Platform.OS === "web" && typeof window !== "undefined") {
      window.alert(title + ": " + msg);
    } else {
      showMsg(title, msg);
    }
  };

  const handleAuth = async () => {
    if (!email.trim() || !password.trim()) {
      showMsg('تنبيه', 'أدخل البريد الإلكتروني وكلمة المرور');
      return;
    }

    setLoading(true);
    try {
      const { data, error } = isRegister
        ? await supabase.auth.signUp({
            email: email.trim(),
            password,
          })
        : await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          });

      if (error) throw error;

      if (isRegister && !data.session) {
        showMsg('نجاح', 'يرجى تأكيد بريدك الإلكتروني');
      } else {
        showMsg('نجاح', 'تم تسجيل الدخول بنجاح');
        
      }
    } catch (error: any) {
      showMsg('خطأ', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>TANRA</Text>
      <Text style={styles.subtitle}>مرحباً بك في مجتمع TANRA</Text>

      <TextInput
        style={styles.input}
        placeholder="البريد الإلكتروني"
        placeholderTextColor="#999"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <TextInput
        style={styles.input}
        placeholder="كلمة المرور"
        placeholderTextColor="#999"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity
        style={styles.button}
        onPress={handleAuth}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>
            {isRegister ? 'إنشاء حساب' : 'تسجيل الدخول'}
          </Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => setIsRegister(!isRegister)}>
        <Text style={styles.switchText}>
          {isRegister
            ? 'ليس لديك حساب؟ إنشاء حساب'
            : 'لديك حساب؟ تسجيل الدخول'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#100D1D',
    justifyContent: 'center',
    padding: 25,
  },
  logo: {
    color: '#A78BFA',
    fontSize: 42,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    color: '#fff',
    fontSize: 17,
    textAlign: 'center',
    marginBottom: 35,
  },
  input: {
    backgroundColor: '#241E35',
    color: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 15,
    textAlign: 'right',
  },
  button: {
    backgroundColor: '#7C3AED',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: 'bold',
  },
  switchText: {
    color: '#C4B5FD',
    textAlign: 'center',
    marginTop: 22,
  },
});
