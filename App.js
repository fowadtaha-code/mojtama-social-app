import React, { useState } from 'react';
import {
import WexoHomeScreen from './app/src/screens/AforaHomeScreen';
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

const INITIAL_FRIENDS = [
  { id: '1', name: 'طارق', handle: '#TR-1042', status: 'متصل الآن' },
  { id: '2', name: 'سارة', handle: '#TR-8831', status: 'متصل الآن' },
];

const INITIAL_MESSAGES = {
  '#TR-1042': [
    { id: 'm1', sender: 'طارق', text: 'أهلاً بك في TANRA.', time: 'الآن' },
  ],
  '#TR-8831': [
    { id: 'm2', sender: 'سارة', text: 'تم تفعيل واجهة الدخول.', time: 'الآن' },
  ],
};

export default function App() {
  const [authMethod, setAuthMethod] = useState('email'); // 'email' | 'phone'
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [displayNameInput, setDisplayNameInput] = useState('');
  const [authError, setAuthError] = useState('');

  const [currentUser, setCurrentUser] = useState(null);
  const [tab, setTab] = useState('home'); // 'chats' | 'friends' | 'profile'
  const [friends, setFriends] = useState(INITIAL_FRIENDS);
  const [messagesByHandle, setMessagesByHandle] = useState(INITIAL_MESSAGES);
  const [activeChatUser, setActiveChatUser] = useState(null);
  const [msgText, setMsgText] = useState('');

  const handleSignIn = () => {
    setAuthError('');

    if (authMethod === 'email') {
      const cleanEmail = emailInput.trim();
      if (!cleanEmail || !cleanEmail.includes('@')) {
        setAuthError('أدخل بريد إلكتروني صحيح.');
        return;
      }
      if (passwordInput.trim().length < 6) {
        setAuthError('كلمة المرور يجب أن تكون 6 أحرف أو أكثر.');
        return;
      }

      const nameFromEmail = cleanEmail.split('@')[0];
      setCurrentUser({
        name: displayNameInput.trim() || nameFromEmail,
        methodLabel: 'Email/Password',
        identifier: cleanEmail,
        handle: `#TR-${Math.floor(1000 + Math.random() * 9000)}`,
      });
    } else {
      const cleanPhone = phoneInput.trim();
      if (cleanPhone.length < 8) {
        setAuthError('أدخل رقم جوال صحيح.');
        return;
      }

      setCurrentUser({
        name: displayNameInput.trim() || `مستخدم ${cleanPhone.slice(-4)}`,
        methodLabel: 'Phone',
        identifier: cleanPhone,
        handle: `#TR-${Math.floor(1000 + Math.random() * 9000)}`,
      });
    }
  };

  const handleSendMessage = () => {
    const trimmed = msgText.trim();
    if (!trimmed || !activeChatUser || !currentUser) return;

    const key = activeChatUser.handle;
    const prevList = messagesByHandle[key] || [];
    setMessagesByHandle({
      ...messagesByHandle,
      [key]: [
        ...prevList,
        {
          id: String(Date.now()),
          sender: currentUser.name,
          text: trimmed,
          time: 'الآن',
        },
      ],
    });
    setMsgText('');
  };

  if (!currentUser) {
    return (
      <SafeAreaView style={styles.authContainer}>
        <StatusBar style="light" />
        <View style={styles.authCard}>
          <Text style={styles.brandTitle}>TANRA</Text>
          <Text style={styles.authSubtitle}>
            تسجيل الدخول بالبريد الإلكتروني أو رقم الجوال
          </Text>

          <View style={styles.switchRow}>
            <TouchableOpacity
              style={[styles.switchBtn, authMethod === 'email' && styles.switchActive]}
              onPress={() => {
                setAuthMethod('email');
                setAuthError('');
              }}
            >
              <Text style={styles.switchText}>البريد الإلكتروني</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.switchBtn, authMethod === 'phone' && styles.switchActive]}
              onPress={() => {
                setAuthMethod('phone');
                setAuthError('');
              }}
            >
              <Text style={styles.switchText}>رقم الجوال</Text>
            </TouchableOpacity>
          </View>

          <TextInput
            style={styles.input}
            placeholder="الاسم الظاهر (اختياري)"
            placeholderTextColor="#777777"
            value={displayNameInput}
            onChangeText={setDisplayNameInput}
          />

          {authMethod === 'email' ? (
            <>
              <TextInput
                style={styles.input}
                placeholder="البريد الإلكتروني (example@domain.com)"
                placeholderTextColor="#777777"
                value={emailInput}
                onChangeText={setEmailInput}
                keyboardType="email-address"
                autoCapitalize="none"
              />
              <TextInput
                style={styles.input}
                placeholder="كلمة المرور (6 أحرف فأكثر)"
                placeholderTextColor="#777777"
                value={passwordInput}
                onChangeText={setPasswordInput}
                secureTextEntry
              />
            </>
          ) : (
            <TextInput
              style={styles.input}
              placeholder="رقم الجوال (مثال: +9665XXXXXXXX)"
              placeholderTextColor="#777777"
              value={phoneInput}
              onChangeText={setPhoneInput}
              keyboardType="phone-pad"
            />
          )}

          {authError ? <Text style={styles.errorText}>{authError}</Text> : null}

          <TouchableOpacity style={styles.primaryBtn} onPress={handleSignIn}>
            <Text style={styles.primaryBtnText}>متابعة</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (activeChatUser) {
    const msgs = messagesByHandle[activeChatUser.handle] || [];
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="light" />
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setActiveChatUser(null)}>
            <Text style={styles.linkText}>← رجوع</Text>
          </TouchableOpacity>
          <View style={styles.centerBox}>
            <Text style={styles.headerTitle}>{activeChatUser.name}</Text>
            <Text style={styles.subAccent}>{activeChatUser.handle}</Text>
          </View>
          <View style={{ width: 48 }} />
        </View>

        <KeyboardAvoidingView
          style={styles.body}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <FlatList
            data={msgs}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => {
              const mine = item.sender === currentUser.name;
              return (
                <View style={[styles.bubble, mine ? styles.myBubble : styles.otherBubble]}>
                  <Text style={styles.bubbleSender}>{item.sender}</Text>
                  <Text style={styles.bubbleText}>{item.text}</Text>
                  <Text style={styles.bubbleTime}>{item.time}</Text>
                </View>
              );
            }}
          />

          <View style={styles.msgBar}>
            <TextInput
              style={styles.msgInput}
              placeholder="اكتب رسالة..."
              placeholderTextColor="#777777"
              value={msgText}
              onChangeText={setMsgText}
            />
            <TouchableOpacity style={styles.sendBtn} onPress={handleSendMessage}>
              <Text style={styles.primaryBtnText}>إرسال</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  return <WexoHomeScreen />;
  /* legacy:
return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>TANRA</Text>
        <Text style={styles.subAccent}>{currentUser.handle}</Text>
      </View>

      <View style={styles.body}>
        {tab === 'chats' && (
          <FlatList
            data={friends}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => {
              const list = messagesByHandle[item.handle] || [];
              const last = list[list.length - 1];
              return (
                <TouchableOpacity style={styles.card} onPress={() => setActiveChatUser(item)}>
                  <View style={styles.cardRow}>
                    <Text style={styles.cardTitle}>{item.name}</Text>
                    <Text style={styles.subAccent}>{item.handle}</Text>
                  </View>
                  <Text style={styles.cardDesc} numberOfLines={1}>
                    {last ? last.text : 'ابدأ المحادثة'}
                  </Text>
                </TouchableOpacity>
              );
            }}
          />
        )}

        {tab === 'friends' && (
          <FlatList
            data={friends}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.card} onPress={() => setActiveChatUser(item)}>
                <View style={styles.cardRow}>
                  <Text style={styles.cardTitle}>{item.name}</Text>
                  <Text style={styles.subAccent}>{item.handle}</Text>
                </View>
                <Text style={styles.cardDesc}>{item.status}</Text>
              </TouchableOpacity>
            )}
          />
        )}

        {tab === 'profile' && (
          <View style={styles.profileCard}>
            <Text style={styles.profileTitle}>{currentUser.name}</Text>
            <Text style={styles.subAccent}>{currentUser.handle}</Text>
            <Text style={styles.cardDesc}>الطريقة: {currentUser.methodLabel}</Text>
            <Text style={styles.cardDesc}>المعرّف: {currentUser.identifier}</Text>

            <TouchableOpacity style={styles.signOutBtn} onPress={() => setCurrentUser(null)}>
              <Text style={styles.signOutText}>تسجيل الخروج</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tabItem, tab === 'chats' && styles.tabActive]}
          onPress={() => setTab('chats')}
        >
          <Text style={styles.tabText}>الدردشات</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabItem, tab === 'friends' && styles.tabActive]}
          onPress={() => setTab('friends')}
        >
          <Text style={styles.tabText}>الأصدقاء</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabItem, tab === 'profile' && styles.tabActive]}
          onPress={() => setTab('profile')}
        >
          <Text style={styles.tabText}>الحساب</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  authContainer: {
    flex: 1,
    backgroundColor: '#121212',
    justifyContent: 'center',
    padding: 20,
  },
  authCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 22,
    borderWidth: 1,
    borderColor: '#2b2b2b',
  },
  brandTitle: {
    color: '#ffffff',
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 6,
  },
  authSubtitle: {
    color: '#9e9e9e',
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 18,
  },
  switchRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  switchBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#121212',
    borderWidth: 1,
    borderColor: '#2e2e2e',
    alignItems: 'center',
  },
  switchActive: {
    backgroundColor: '#1e3a8a',
    borderColor: '#3b82f6',
  },
  switchText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '600',
  },
  input: {
    backgroundColor: '#121212',
    color: '#ffffff',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#303030',
    marginBottom: 12,
    textAlign: 'right',
  },
  errorText: {
    color: '#f87171',
    fontSize: 12,
    marginBottom: 10,
    textAlign: 'right',
  },
  primaryBtn: {
    backgroundColor: '#2563eb',
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#262626',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  centerBox: {
    alignItems: 'center',
  },
  linkText: {
    color: '#60a5fa',
    fontSize: 14,
    fontWeight: '600',
  },
  headerTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  subAccent: {
    color: '#60a5fa',
    fontSize: 12,
    fontWeight: '600',
  },
  body: {
    flex: 1,
    padding: 14,
  },
  card: {
    backgroundColor: '#1c1c1c',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  cardTitle: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '600',
  },
  cardDesc: {
    color: '#a3a3a3',
    fontSize: 13,
    marginTop: 4,
    textAlign: 'right',
  },
  bubble: {
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    maxWidth: '85%',
  },
  myBubble: {
    backgroundColor: '#1d4ed8',
    alignSelf: 'flex-start',
  },
  otherBubble: {
    backgroundColor: '#1e1e1e',
    alignSelf: 'flex-end',
    borderWidth: 1,
    borderColor: '#2e2e2e',
  },
  bubbleSender: {
    color: '#bfdbfe',
    fontSize: 11,
    marginBottom: 3,
  },
  bubbleText: {
    color: '#ffffff',
    fontSize: 14,
  },
  bubbleTime: {
    color: '#d1d5db',
    fontSize: 10,
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  msgBar: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  msgInput: {
    flex: 1,
    backgroundColor: '#1e1e1e',
    color: '#ffffff',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#303030',
    textAlign: 'right',
  },
  sendBtn: {
    backgroundColor: '#2563eb',
    borderRadius: 10,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  profileCard: {
    backgroundColor: '#1c1c1c',
    borderRadius: 12,
    padding: 22,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  profileTitle: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  signOutBtn: {
    marginTop: 18,
    backgroundColor: '#2a2a2a',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  signOutText: {
    color: '#f87171',
    fontSize: 13,
    fontWeight: '600',
  },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#262626',
    backgroundColor: '#181818',
  },
  tabItem: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  tabActive: {
    borderTopWidth: 2,
    borderTopColor: '#2563eb',
  },
  tabText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '500',
  },
});
