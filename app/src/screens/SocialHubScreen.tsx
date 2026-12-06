import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  StatusBar,
  Alert,
} from 'react-native';

interface UserProfile {
  id: string;
  name: string;
  username: string;
  bio: string;
  joinedText: string;
}

interface FriendRequestItem {
  id: string;
  name: string;
  username: string;
  mutualCount: number;
  timeAgo: string;
}

const INITIAL_NEW_ADDITIONS: UserProfile[] = [
  { id: '1', name: 'سارة المنصور', username: '@sara_m', bio: 'مهتمة بالتقنية والتصميم', joinedText: 'انضمت منذ 5 دقائق' },
  { id: '2', name: 'خالد العتيبي', username: '@khaled_99', bio: 'مطور تطبيقات ومصور', joinedText: 'انضم منذ 18 دقيقة' },
  { id: '3', name: 'نورة القحطاني', username: '@noura_q', bio: 'قراءة وريادة أعمال', joinedText: 'انضمت منذ ساعة' },
];

const INITIAL_REQUESTS: FriendRequestItem[] = [
  { id: 'r1', name: 'أحمد الزهراني', username: '@ahmed_z', mutualCount: 4, timeAgo: 'منذ 10 دقائق' },
  { id: 'r2', name: 'ريم السبيعي', username: '@reem_s', mutualCount: 2, timeAgo: 'منذ 35 دقيقة' },
];

export default function SocialHubScreen() {
  const [activeTab, setActiveTab] = useState<'add' | 'requests' | 'new'>('add');
  const [searchQuery, setSearchQuery] = useState('');
  const [requests, setRequests] = useState<FriendRequestItem[]>(INITIAL_REQUESTS);
  const [newAdditions, setNewAdditions] = useState<UserProfile[]>(INITIAL_NEW_ADDITIONS);
  const [sentIds, setSentIds] = useState<string[]>([]);
  const [friends, setFriends] = useState<string[]>(['عمر الحربي (@omar_h)']);

  const handleSendFriendRequest = (user: UserProfile) => {
    if (sentIds.includes(user.id)) return;
    setSentIds([...sentIds, user.id]);
    Alert.alert('تم الإرسال', `تم إرسال طلب صداقة إلى ${user.name}`);
  };

  const handleDirectAddByUsername = () => {
    const clean = searchQuery.trim();
    if (!clean) {
      Alert.alert('تنبيه', 'اكتب اسم المستخدم أو المعرف أولاً');
      return;
    }
    const formatted = clean.startsWith('@') ? clean : `@${clean}`;
    Alert.alert('تم إرسال الطلب', `تم إرسال طلب صداقة إلى ${formatted}`);
    setSearchQuery('');
  };

  const handleAcceptRequest = (req: FriendRequestItem) => {
    setRequests(requests.filter((item) => item.id !== req.id));
    setFriends([`${req.name} (${req.username})`, ...friends]);
    Alert.alert('تم القبول', `أصبح ${req.name} في قائمة أصدقائك`);
  };

  const handleDeclineRequest = (id: string) => {
    setRequests(requests.filter((item) => item.id !== id));
  };

  const filteredUsers = newAdditions.filter(
    (u) =>
      u.name.includes(searchQuery.trim()) ||
      u.username.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0B0B14" />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>AFORA • التواصل</Text>
        <Text style={styles.headerSub}>الأصدقاء ({friends.length})</Text>
      </View>

      <View style={styles.tabsRow}>
        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'add' && styles.tabBtnActive]}
          onPress={() => setActiveTab('add')}
        >
          <Text style={[styles.tabText, activeTab === 'add' && styles.tabTextActive]}>
            إضافة أصدقاء
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'requests' && styles.tabBtnActive]}
          onPress={() => setActiveTab('requests')}
        >
          <Text style={[styles.tabText, activeTab === 'requests' && styles.tabTextActive]}>
            الطلبات ({requests.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'new' && styles.tabBtnActive]}
          onPress={() => setActiveTab('new')}
        >
          <Text style={[styles.tabText, activeTab === 'new' && styles.tabTextActive]}>
            الإضافات الجديدة
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {activeTab === 'add' && (
          <View>
            <Text style={styles.sectionTitle}>إضافة صديق بالاسم أو المعرف</Text>
            <View style={styles.searchBox}>
              <TextInput
                style={styles.input}
                placeholder="مثال: @ahmed أو اسم المستخدم..."
                placeholderTextColor="#6B7280"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              <TouchableOpacity style={styles.primaryBtn} onPress={handleDirectAddByUsername}>
                <Text style={styles.primaryBtnText}>إرسال</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.sectionTitle}>اقتراحات سريعة</Text>
            {filteredUsers.map((user) => {
              const isSent = sentIds.includes(user.id);
              return (
                <View key={user.id} style={styles.card}>
                  <View style={styles.cardInfo}>
                    <Text style={styles.userName}>{user.name}</Text>
                    <Text style={styles.userHandle}>{user.username}</Text>
                    <Text style={styles.userMeta}>{user.bio}</Text>
                  </View>
                  <TouchableOpacity
                    style={[styles.actionBtn, isSent && styles.sentBtn]}
                    onPress={() => handleSendFriendRequest(user)}
                  >
                    <Text style={styles.actionBtnText}>{isSent ? 'تم الإرسال' : '+ إضافة'}</Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        )}

        {activeTab === 'requests' && (
          <View>
            <Text style={styles.sectionTitle}>طلبات الصداقة الواردة</Text>
            {requests.length === 0 ? (
              <Text style={styles.emptyText}>لا توجد طلبات صداقة معلقة حالياً</Text>
            ) : (
              requests.map((req) => (
                <View key={req.id} style={styles.card}>
                  <View style={styles.cardInfo}>
                    <Text style={styles.userName}>{req.name}</Text>
                    <Text style={styles.userHandle}>{req.username}</Text>
                    <Text style={styles.userMeta}>
                      {req.mutualCount} أصدقاء مشتركين • {req.timeAgo}
                    </Text>
                  </View>
                  <View style={styles.reqActions}>
                    <TouchableOpacity
                      style={styles.acceptBtn}
                      onPress={() => handleAcceptRequest(req)}
                    >
                      <Text style={styles.actionBtnText}>قبول</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.declineBtn}
                      onPress={() => handleDeclineRequest(req.id)}
                    >
                      <Text style={styles.declineBtnText}>رفض</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        {activeTab === 'new' && (
          <View>
            <Text style={styles.sectionTitle}>قائمة الإضافات الجديدة</Text>
            {newAdditions.map((user) => {
              const isSent = sentIds.includes(user.id);
              return (
                <View key={user.id} style={styles.card}>
                  <View style={styles.cardInfo}>
                    <View style={styles.badgeRow}>
                      <Text style={styles.newBadge}>جديد</Text>
                      <Text style={styles.userName}>{user.name}</Text>
                    </View>
                    <Text style={styles.userHandle}>{user.username}</Text>
                    <Text style={styles.userMeta}>{user.joinedText}</Text>
                  </View>
                  <TouchableOpacity
                    style={[styles.actionBtn, isSent && styles.sentBtn]}
                    onPress={() => handleSendFriendRequest(user)}
                  >
                    <Text style={styles.actionBtnText}>{isSent ? 'مُرسل' : 'إضافة صديق'}</Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B0B14' },
  header: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#1F2033',
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
  headerSub: { color: '#A78BFA', fontSize: 13, fontWeight: '600' },
  tabsRow: {
    flexDirection: 'row-reverse',
    padding: 10,
    gap: 8,
    backgroundColor: '#11111E',
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#1A1B2E',
    alignItems: 'center',
  },
  tabBtnActive: { backgroundColor: '#7C3AED' },
  tabText: { color: '#9CA3AF', fontSize: 12, fontWeight: '600' },
  tabTextActive: { color: '#FFFFFF' },
  content: { padding: 16, paddingBottom: 40 },
  sectionTitle: {
    color: '#E5E7EB',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'right',
  },
  searchBox: {
    flexDirection: 'row-reverse',
    gap: 8,
    marginBottom: 20,
  },
  input: {
    flex: 1,
    backgroundColor: '#151525',
    borderWidth: 1,
    borderColor: '#2E2E4A',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#FFFFFF',
    textAlign: 'right',
  },
  primaryBtn: {
    backgroundColor: '#7C3AED',
    borderRadius: 12,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '700' },
  card: {
    backgroundColor: '#151525',
    borderWidth: 1,
    borderColor: '#26263E',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardInfo: { flex: 1, alignItems: 'flex-end', marginLeft: 10 },
  badgeRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6 },
  newBadge: {
    backgroundColor: '#10B981',
    color: '#062E22',
    fontSize: 11,
    fontWeight: '700',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  userName: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  userHandle: { color: '#9CA3AF', fontSize: 12, marginTop: 2 },
  userMeta: { color: '#6B7280', fontSize: 12, marginTop: 4 },
  actionBtn: {
    backgroundColor: '#7C3AED',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  sentBtn: { backgroundColor: '#374151' },
  actionBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  reqActions: { flexDirection: 'row-reverse', gap: 6 },
  acceptBtn: {
    backgroundColor: '#10B981',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  declineBtn: {
    backgroundColor: '#26263E',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  declineBtnText: { color: '#D1D5DB', fontSize: 12, fontWeight: '600' },
  emptyText: { color: '#9CA3AF', textAlign: 'center', marginTop: 30, fontSize: 14 },
});
