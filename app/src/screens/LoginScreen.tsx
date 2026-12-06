import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Platform,
} from "react-native";
import { supabase } from "../../supabase";

interface LoginScreenProps {
  onSuccess?: () => void;
}

export default function LoginScreen({ onSuccess }: LoginScreenProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [resetEmail, setResetEmail] = useState("");

  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  const showNotice = (title: string, message: string) => {
    setStatusMessage(message);
    if (Platform.OS === "web") {
      window.alert(`${title}\n${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  const handleAuth = async () => {
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      showNotice("تنبيه", "يرجى إدخال البريد الإلكتروني وكلمة المرور.");
      return;
    }

    setLoading(true);
    setStatusMessage("");
    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
        });
        if (error) {
          showNotice("خطأ في إنشاء الحساب", error.message);
          return;
        }
        showNotice("تم إنشاء الحساب", "تم إنشاء الحساب بنجاح.");
        onSuccess?.();
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error) {
          showNotice("خطأ في تسجيل الدخول", error.message);
          return;
        }
        onSuccess?.();
      }
    } catch (err: any) {
      showNotice("خطأ غير متوقع", err?.message || "تعذر إتمام العملية.");
    } finally {
      setLoading(false);
    }
  };

  const handleSendResetEmail = async () => {
    const targetEmail = (resetEmail || email).trim();
    if (!targetEmail) {
      showNotice("تنبيه", "يرجى إدخال البريد الإلكتروني لتأكيد الإرسال.");
      return;
    }

    setLoading(true);
    setStatusMessage("");
    try {
      const redirectTo =
        Platform.OS === "web" && typeof window !== "undefined"
          ? window.location.origin
          : undefined;

      const { error } = await supabase.auth.resetPasswordForEmail(targetEmail, {
        redirectTo,
      });

      if (error) {
        showNotice("تعذر إرسال الرابط", error.message);
        return;
      }

      showNotice(
        "تم إرسال رسالة التأكيد",
        `تم إرسال رابط استعادة كلمة المرور إلى البريد الإلكتروني: ${targetEmail}`
      );
      setIsForgotPassword(false);
    } catch (err: any) {
      showNotice("خطأ", err?.message || "حدث خطأ أثناء إرسال البريد.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>TANRA</Text>

      {isForgotPassword ? (
        <>
          <Text style={styles.subtitle}>
            نسيت كلمة السر — أدخل بريدك الإلكتروني للتأكيد
          </Text>

          <TextInput
            style={styles.input}
            placeholder="البريد الإلكتروني للتأكيد"
            placeholderTextColor="#9ca3af"
            keyboardType="email-address"
            autoCapitalize="none"
            value={resetEmail || email}
            onChangeText={(val) => {
              setResetEmail(val);
              setEmail(val);
            }}
          />

          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={handleSendResetEmail}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.primaryBtnText}>تأكيد وإرسال عبر البريد</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.linkBtn}
            onPress={() => {
              setIsForgotPassword(false);
              setStatusMessage("");
            }}
          >
            <Text style={styles.linkText}>العودة إلى تسجيل الدخول</Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          <Text style={styles.subtitle}>
            {isSignUp ? "إنشاء حساب جديد" : "تسجيل الدخول للمتابعة"}
          </Text>

          <TextInput
            style={styles.input}
            placeholder="البريد الإلكتروني"
            placeholderTextColor="#9ca3af"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />

          <TextInput
            style={styles.input}
            placeholder="كلمة المرور"
            placeholderTextColor="#9ca3af"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          {!isSignUp && (
            <TouchableOpacity
              style={styles.forgotBtn}
              onPress={() => {
                setResetEmail(email);
                setIsForgotPassword(true);
                setStatusMessage("");
              }}
            >
              <Text style={styles.forgotText}>نسيت كلمة السر؟</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={handleAuth}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.primaryBtnText}>
                {isSignUp ? "إنشاء حساب" : "دخول"}
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.linkBtn}
            onPress={() => {
              setIsSignUp(!isSignUp);
              setStatusMessage("");
            }}
          >
            <Text style={styles.linkText}>
              {isSignUp
                ? "لديك حساب بالفعل؟ تسجيل الدخول"
                : "ليس لديك حساب؟ إنشاء حساب جديد"}
            </Text>
          </TouchableOpacity>
        </>
      )}

      {statusMessage ? (
        <Text style={styles.statusText}>{statusMessage}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#100010",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  title: {
    color: "#ffffff",
    fontSize: 34,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 8,
  },
  subtitle: {
    color: "#d1d5db",
    fontSize: 15,
    textAlign: "center",
    marginBottom: 24,
  },
  input: {
    backgroundColor: "#1f1224",
    color: "#ffffff",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#34203b",
  },
  forgotBtn: {
    alignSelf: "flex-end",
    marginBottom: 14,
  },
  forgotText: {
    color: "#c4b5fd",
    fontSize: 13,
  },
  primaryBtn: {
    backgroundColor: "#8b5cf6",
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 4,
  },
  primaryBtnText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "bold",
  },
  linkBtn: {
    marginTop: 18,
    alignItems: "center",
  },
  linkText: {
    color: "#d1d5db",
    fontSize: 14,
  },
  statusText: {
    color: "#a78bfa",
    fontSize: 13,
    textAlign: "center",
    marginTop: 16,
  },
});
