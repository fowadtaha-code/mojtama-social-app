import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  StatusBar,
  Modal,
  Platform,
  Image,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

export interface FriendItem {
  id: string;
  name: string;
  handle: string;
  bio: string;
  status: 'friend' | 'pending_incoming' | 'none';
}

interface StoryItem {
  id: string;
  name: string;
  ringColor: string;
}

interface PostItem {
  id: string;
  author: string;
  handle: string;
  timeAgo: string;
  type: 'posts' | 'photos' | 'videos';
  content: string;
  mediaUri?: string;
  isFriendUpload?: boolean;
  downloaded?: boolean;
}

interface ChatMessage {
  id: string;
  sender: 'me' | 'them';
  text: string;
  time: string;
}

const INITIAL_FRIENDS_DATA: FriendItem[] = [
  {
    id: '1',
    name: 'أحمد العتيبي',
    handle: '@ahmed_otb',
    bio: 'مهتم بالتقنية وتطوير التطبيقات والقهوة المختصة',
    status: 'friend',
  },
  {
    id: '2',
    name: 'سارة المنصور',
    handle: '@sara_m',
    bio: 'مصممة واجهات ومحتوى إبداعي',
    status: 'friend',
  },
  {
    id: '3',
    name: 'خالد الحربي',
    handle: '@khaled_hrb',
    bio: 'مصور فوتوغرافي ورحالة في السعودية',
    status: 'pending_incoming',
  },
  {
    id: '4',
    name: 'نورة القحطاني',
    handle: '@noura_q',
    bio: 'كاتبة وقارئة شغوفة بالتاريخ والروايات',
    status: 'pending_incoming',
  },
  {
    id: '5',
    name: 'فهد الدوسري',
    handle: '@fahad_dsr',
    bio: 'مطور ويب ومحب للألعاب الجماعية',
    status: 'none',
  },
  {
    id: '6',
    name: 'ريم الشمري',
    handle: '@reem_sh',
    bio: 'مهتمة بالبرمجة والتصوير وريادة الأعمال',
    status: 'none',
  },
];

const STORIES: StoryItem[] = [
  { id: 's1', name: 'ليلى', ringColor: '#22C55E' },
  { id: 's2', name: 'محمد', ringColor: '#EC4899' },
  { id: 's3', name: 'سارة', ringColor: '#8B5CF6' },
  { id: 's4', name: 'أحمد', ringColor: '#38BDF8' },
];

const POSTS: PostItem[] = [
  {
    id: 'p1',
    author: 'أحمد الشمري',
    handle: '@ahmed_sh',
    timeAgo: 'منذ 2 س',
    type: 'photos',
    content: 'أحياناً .. كل ما نحتاجه هو لحظة هدوء وموسيقى جميلة 💜',
    mediaUri: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800',
    isFriendUpload: true,
    downloaded: false,
  },
  {
    id: 'p2',
    author: 'سارة المنصور',
    handle: '@sara_m',
    timeAgo: 'منذ 4 س',
    type: 'posts',
    content: 'نعمل على تحسين تجربة الاستخدام في TANRA لتكون أسرع وأوضح للجميع.',
    isFriendUpload: true,
  },
  {
    id: 'p3',
    author: 'خالد الحربي',
    handle: '@khaled_hrb',
    timeAgo: 'منذ 6 س',
    type: 'videos',
    content: 'لقطات سريعة من جولة مسائية على الساحل.',
    mediaUri: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800',
    isFriendUpload: true,
    downloaded: true,
  },
];

const INITIAL_MESSAGES: Record<string, ChatMessage[]> = {
  '1': [
    { id: 'm1', sender: 'them', text: 'هلا بك! كيف أمور تطبيق TANRA؟', time: '05:10 ص' },
    { id: 'm2', sender: 'me', text: 'أهلاً أحمد، شغالين على تطوير المزايا خطوة بخطوة.', time: '05:12 ص' },
  ],
  '2': [
    { id: 'm3', sender: 'them', text: 'أهلاً، شكل الواجهة الداكنة طالع مرتب جداً.', time: '04:45 ص' },
  ],
};

type MediaFilter = 'all' | 'photos' | 'videos' | 'posts' | 'downloaded';
type BottomTab = 'home' | 'search' | 'friends' | 'chats' | 'profile';
type FriendsSubTab = 'friends' | 'requests';
type CallType = 'voice' | 'video' | null;

const WexoHomeScreen: React.FC = () => {
  const [users, setUsers] = useState<FriendItem[]>(INITIAL_FRIENDS_DATA);
  const [activeFilter, setActiveFilter] = useState<MediaFilter>('all');
  const [bottomTab, setBottomTab] = useState<BottomTab>('home');
  const [friendsSubTab, setFriendsSubTab] = useState<FriendsSubTab>('friends');
  const [postDraft, setPostDraft] = useState<string>('');
  const [selectedMediaUri, setSelectedMediaUri] = useState<string | undefined>(undefined);
  const [selectedMediaType, setSelectedMediaType] = useState<'photos' | 'videos'>('photos');
  const [postsList, setPostsList] = useState<PostItem[]>(POSTS);
  const [friendSearchQuery, setFriendSearchQuery] = useState<string>('');
  const [previewPost, setPreviewPost] = useState<PostItem | null>(null);

  const [activeChatFriend, setActiveChatFriend] = useState<FriendItem | null>(null);
  const [messagesByFriend, setMessagesByFriend] =
    useState<Record<string, ChatMessage[]>>(INITIAL_MESSAGES);
  const [chatInput, setChatInput] = useState<string>('');
  const [callType, setCallType] = useState<CallType>(null);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isSpeaker, setIsSpeaker] = useState<boolean>(true);

  const friendsList = useMemo(
    () => users.filter((u) => u.status === 'friend'),
    [users]
  );

  const incomingRequests = useMemo(
    () => users.filter((u) => u.status === 'pending_incoming'),
    [users]
  );

  const friendNamesSet = useMemo(
    () => new Set(friendsList.map((f) => f.name)),
    [friendsList]
  );

  const friendMediaItems = useMemo(
    () =>
      postsList.filter(
        (p) =>
          (p.type === 'photos' || p.type === 'videos') &&
          (p.isFriendUpload || friendNamesSet.has(p.author))
      ),
    [postsList, friendNamesSet]
  );

  const downloadedMediaItems = useMemo(
    () =>
      postsList.filter(
        (p) => (p.type === 'photos' || p.type === 'videos') && p.downloaded
      ),
    [postsList]
  );

  const filteredFriendsSearch = useMemo(() => {
    const q = friendSearchQuery.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.handle.toLowerCase().includes(q) ||
        u.bio.toLowerCase().includes(q)
    );
  }, [users, friendSearchQuery]);

  const filteredPosts = useMemo(() => {
    if (activeFilter === 'all') return postsList;
    if (activeFilter === 'downloaded') return downloadedMediaItems;
    return postsList.filter((p) => p.type === activeFilter);
  }, [postsList, activeFilter, downloadedMediaItems]);

  const pickMedia = async (kind: 'photos' | 'videos') => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('تنبيه', 'يرجى السماح بالوصول إلى الصور والفيديوهات لاختيار ملف.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes:
          kind === 'videos'
            ? ImagePicker.MediaTypeOptions.Videos
            : ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setSelectedMediaUri(result.assets[0].uri);
        setSelectedMediaType(kind);
      }
    } catch {
      Alert.alert('تعذر الفتح', 'تعذر فتح منتقي الوسائط في هذه البيئة.');
    }
  };

  const handleDownloadMedia = (postId: string) => {
    setPostsList((prev) =>
      prev.map((item) =>
        item.id === postId ? { ...item, downloaded: true } : item
      )
    );
    Alert.alert('تم التحميل', 'تم حفظ العنصر ضمن قسم ما تم تحميله.');
  };

  const acceptFriendRequest = (id: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, status: 'friend' } : u))
    );
  };

  const rejectFriendRequest = (id: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, status: 'none' } : u))
    );
  };

  const removeFriend = (id: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, status: 'none' } : u))
    );
    if (activeChatFriend?.id === id) {
      setActiveChatFriend(null);
    }
  };

  const toggleFriendConnection = (id: string) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id !== id) return u;
        if (u.status === 'pending_incoming') return { ...u, status: 'friend' };
        if (u.status === 'friend') return { ...u, status: 'none' };
        return { ...u, status: 'friend' };
      })
    );
  };

  const handleQuickPublish = () => {
    const text = postDraft.trim();
    if (!text && !selectedMediaUri) return;

    const newPost: PostItem = {
      id: String(Date.now()),
      author: 'أنت',
      handle: '@tanra_user',
      timeAgo: 'الآن',
      type: selectedMediaUri ? selectedMediaType : 'posts',
      content:
        text ||
        (selectedMediaType === 'videos'
          ? 'مقطع فيديو جديد تم رفعه'
          : 'صورة جديدة تم رفعها'),
      mediaUri: selectedMediaUri,
      isFriendUpload: false,
      downloaded: false,
    };

    setPostsList((prev) => [newPost, ...prev]);
    setPostDraft('');
    setSelectedMediaUri(undefined);
    setBottomTab('home');
  };

  const openDirectChat = (friend: FriendItem) => {
    setActiveChatFriend(friend);
    setBottomTab('chats');
  };

  const sendChatMessage = () => {
    const text = chatInput.trim();
    if (!text || !activeChatFriend) return;

    const newMsg: ChatMessage = {
      id: String(Date.now()),
      sender: 'me',
      text,
      time: 'الآن',
    };

    setMessagesByFriend((prev) => ({
      ...prev,
      [activeChatFriend.id]: [...(prev[activeChatFriend.id] || []), newMsg],
    }));
    setChatInput('');
  };

  const startCall = (type: 'voice' | 'video') => {
    setIsMuted(false);
    setIsSpeaker(type === 'video');
    setCallType(type);
  };

  const endCall = () => {
    setCallType(null);
  };

  const renderUserRow = (person: FriendItem, mode: 'search' | FriendsSubTab) => (
    <View key={person.id} style={styles.userRowCard}>
      <View style={styles.userRowAvatar}>
        <Text style={styles.userRowAvatarText}>{person.name.slice(0, 1)}</Text>
      </View>

      <View style={styles.userRowMeta}>
        <Text style={styles.userRowName}>{person.name}</Text>
        <Text style={styles.userRowHandle}>{person.handle}</Text>
        <Text style={styles.userRowBio} numberOfLines={1}>
          {person.bio}
        </Text>
      </View>

      {mode === 'requests' && (
        <View style={styles.reqButtonsRow}>
          <TouchableOpacity
            style={styles.acceptPillBtn}
            onPress={() => acceptFriendRequest(person.id)}
          >
            <Text style={styles.actionBtnText}>قبول</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.rejectPillBtn}
            onPress={() => rejectFriendRequest(person.id)}
          >
            <Text style={styles.actionBtnText}>رفض</Text>
          </TouchableOpacity>
        </View>
      )}

      {mode === 'friends' && (
        <TouchableOpacity
          style={styles.removePillBtn}
          onPress={() => removeFriend(person.id)}
        >
          <Text style={styles.actionBtnText}>إزالة</Text>
        </TouchableOpacity>
      )}

      {mode === 'search' && (
        <>
          {person.status === 'pending_incoming' ? (
            <TouchableOpacity
              style={styles.acceptPillBtn}
              onPress={() => acceptFriendRequest(person.id)}
            >
              <Text style={styles.actionBtnText}>قبول</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[
                styles.connectPillBtn,
                person.status === 'friend' && styles.friendActivePillBtn,
              ]}
              onPress={() => toggleFriendConnection(person.id)}
            >
              <Text style={styles.actionBtnText}>
                {person.status === 'friend' ? 'صديق' : 'إضافة'}
              </Text>
            </TouchableOpacity>
          )}
        </>
      )}
    </View>
  );

  const activeMessages = activeChatFriend
    ? messagesByFriend[activeChatFriend.id] || []
    : [];

  
  // TANRA_V12_FEATURES
  const [tanraProfileModal, setTanraProfileModal] = useState(false);
  const [tanraFriendModal, setTanraFriendModal] = useState<any>(null);
  const [tanraStatusesModal, setTanraStatusesModal] = useState(false);

  const tanraMyFriends = (typeof friends !== 'undefined' && Array.isArray(friends))
    ? friends.filter((item: any) => item?.status === 'friend')
    : [];

  const tanraDownloadedFriendMedia = (typeof posts !== 'undefined' && Array.isArray(posts))
    ? posts.filter((item: any) => Boolean(item?.downloaded) && (item?.isFriendUpload === undefined || Boolean(item?.isFriendUpload)))
    : [];

  
  // TANRA_V13_ALL_IN_ONE
  const [tanraFeedTab, setTanraFeedTab] = useState<'forYou' | 'following' | 'explore' | 'nearby'>('forYou');
  const [tanraQuickPostText, setTanraQuickPostText] = useState('');
  const [tanraStoryModal, setTanraStoryModal] = useState(false);
  const [tanraActiveStatus, setTanraActiveStatus] = useState<any>(null);

  const [tanraProfileModal, setTanraProfileModal] = useState(false);
  const [tanraEditProfileModal, setTanraEditProfileModal] = useState(false);
  const [tanraSettingsModal, setTanraSettingsModal] = useState(false);
  const [tanraAvatarModal, setTanraAvatarModal] = useState(false);
  const [tanraDarkThemeEnabled, setTanraDarkThemeEnabled] = useState(true);
  const [tanraNotificationsEnabled, setTanraNotificationsEnabled] = useState(true);
  const [tanraPrivateProfile, setTanraPrivateProfile] = useState(false);
  const [tanraAvatarUri, setTanraAvatarUri] = useState('');
  const [tanraAvatarDraft, setTanraAvatarDraft] = useState('');

  const [tanraBio, setTanraBio] = useState('A 💍 ❤️');
  const [tanraLocation, setTanraLocation] = useState('الخرطوم بحري');
  const [tanraCity, setTanraCity] = useState('الرياض');
  const [tanraBirthday, setTanraBirthday] = useState('٢٩ فبراير ١٩٩٦');

  const [tanraSelectedFriend, setTanraSelectedFriend] = useState<any>(null);
  const [tanraFriendTab, setTanraFriendTab] = useState<'all' | 'reels' | 'photos'>('all');
  const [tanraFriendShowMore, setTanraFriendShowMore] = useState(false);
  const [tanraFriendAdded, setTanraFriendAdded] = useState(false);
  const [tanraFriendAllModal, setTanraFriendAllModal] = useState(false);
  const [tanraFriendMsgModal, setTanraFriendMsgModal] = useState(false);
  const [tanraFriendMsgDraft, setTanraFriendMsgDraft] = useState('');
  const [tanraSelectedPostItem, setTanraSelectedPostItem] = useState<any>(null);

  const tanraFriendsList = (typeof friends !== 'undefined' && Array.isArray(friends) && friends.length > 0)
    ? friends.filter((item: any) => !item?.status || item?.status === 'friend')
    : [
        { id: 'f1', name: 'أحمد الشمري', handle: '@ahmed_tanra', bio: 'منشئ محتوى رقمي • TANRA', statusText: 'حالة جديدة: رحلة صباحية على TANRA', mediaType: 'صورة' },
        { id: 'f2', name: 'خالد الحربي', handle: '@khaled_tanra', bio: 'منشئ محتوى رقمي • مقاطع ووسائط TANRA', statusText: 'حالة جديدة: مقطع فيديو محمّل على TANRA', mediaType: 'فيديو' },
        { id: 'f3', name: 'سارة', handle: '@sara_tanra', bio: 'منشئة محتوى • TANRA', statusText: 'حالة جديدة: يوميات TANRA', mediaType: 'قصة' }
      ];

  const tanraMutualFriends = [
    { id: 'm_f1', name: 'يزيد يوسف', mutual: '٤٠ صديقًا مشتركًا', handle: '@yazid_tanra', bio: 'صديق مشترك على TANRA' },
    { id: 'm_f2', name: 'ناصف مرتضى', mutual: '٢٣ صديقًا مشتركًا', handle: '@nasef_tanra', bio: 'صديق مشترك على TANRA' },
    { id: 'm_f3', name: 'مجاهد عيسي', mutual: '٣٢ صديقًا مشتركًا', handle: '@mujahid_tanra', bio: 'صديق مشترك على TANRA' },
    { id: 'm_f4', name: 'مزوني عبدونتود', mutual: '٤٩ صديقًا مشتركًا', handle: '@muzoni_tanra', bio: 'صديقة مشتركة على TANRA' }
  ];

  return (
    <SafeAreaView style={styles.container}>

      <View style={{ backgroundColor: '#0b0d12', borderBottomWidth: 1, borderBottomColor: '#1f2430', paddingBottom: 8 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 12, paddingTop: 8, gap: 14 }}>
          {[
            { key: 'forYou', label: 'لك' },
            { key: 'following', label: 'أتابعه' },
            { key: 'explore', label: 'استكشف' },
            { key: 'nearby', label: 'بالقرب مني' },
          ].map((tab: any) => {
            const active = tanraFeedTab === tab.key;
            return (
              <TouchableOpacity key={tab.key} onPress={() => setTanraFeedTab(tab.key)} style={{ paddingBottom: 6, borderBottomWidth: 2, borderBottomColor: active ? '#ffffff' : 'transparent' }}>
                <Text style={{ color: active ? '#ffffff' : '#9ca3af', fontWeight: active ? '700' : '500', fontSize: 13 }}>{tab.label}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 12, paddingTop: 10, gap: 12 }}>
          <TouchableOpacity onPress={() => setTanraStoryModal(true)} style={{ alignItems: 'center', width: 66 }}>
            <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: '#1e293b', borderWidth: 2, borderColor: '#3b82f6', justifyContent: 'center', alignItems: 'center' }}>
              <Text style={{ color: '#fff', fontSize: 22, fontWeight: '700' }}>+</Text>
            </View>
            <Text numberOfLines={1} style={{ color: '#e5e7eb', fontSize: 11, marginTop: 4 }}>قصتي</Text>
          </TouchableOpacity>

          {tanraFriendsList.map((fr: any, idx: number) => (
            <TouchableOpacity
              key={fr.id || idx}
              activeOpacity={0.75}
              onPress={() => setTanraActiveStatus({ friend: fr, author: fr.name || 'صديق', type: fr.mediaType || 'حالة', text: fr.statusText || ('حالة ' + (fr.name || 'صديق') + ' على TANRA') })}
              style={{ alignItems: 'center', width: 66 }}
            >
              <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: '#171c28', borderWidth: 2, borderColor: idx % 2 === 0 ? '#10b981' : '#8b5cf6', justifyContent: 'center', alignItems: 'center' }}>
                <Text style={{ color: '#fff', fontSize: 16, fontWeight: '700' }}>{(fr.name || 'ص').charAt(0)}</Text>
              </View>
              <Text numberOfLines={1} style={{ color: '#d1d5db', fontSize: 11, marginTop: 4 }}>{fr.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={{ paddingHorizontal: 12, paddingTop: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#151922', padding: 8, borderRadius: 12, borderWidth: 1, borderColor: '#252b3b' }}>
            <TextInput
              value={tanraQuickPostText}
              onChangeText={setTanraQuickPostText}
              placeholder="بم تفكر؟ انشر شيئاً في TANRA..."
              placeholderTextColor="#9ca3af"
              style={{ flex: 1, color: '#ffffff', fontSize: 13, paddingVertical: 4, paddingHorizontal: 6 }}
            />
            <TouchableOpacity
              onPress={() => {
                Alert.alert('TANRA', tanraQuickPostText.trim() ? 'تم تجهيز منشورك في TANRA.' : 'اكتب منشوراً أولاً.');
                setTanraQuickPostText('');
              }}
              style={{ backgroundColor: '#2563eb', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 9 }}
            >
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 12 }}>نشر</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <Modal visible={tanraStoryModal} transparent animationType="fade" onRequestClose={() => setTanraStoryModal(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.78)', justifyContent: 'center', padding: 16 }}>
          <View style={{ backgroundColor: '#141821', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#272e3f' }}>
            <Text style={{ color: '#fff', fontSize: 17, fontWeight: '700' }}>إنشاء قصة جديدة في TANRA</Text>
            <Text style={{ color: '#9ca3af', marginTop: 6 }}>اختر صورة أو مقطعاً أو نصاً لمشاركته كقصة لمدة 24 ساعة.</Text>
            <TouchableOpacity onPress={() => setTanraStoryModal(false)} style={{ marginTop: 14, backgroundColor: '#2563eb', padding: 10, borderRadius: 8, alignItems: 'center' }}>
              <Text style={{ color: '#fff', fontWeight: '700' }}>تم</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={Boolean(tanraActiveStatus)} transparent animationType="fade" onRequestClose={() => setTanraActiveStatus(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.82)', justifyContent: 'center', padding: 16 }}>
          <View style={{ backgroundColor: '#141821', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#272e3f', gap: 10 }}>
            <Text style={{ color: '#fff', fontSize: 17, fontWeight: '700' }}>{tanraActiveStatus?.author || 'حالة صديق'} • {tanraActiveStatus?.type || 'حالة'}</Text>
            <Text style={{ color: '#e5e7eb', fontSize: 14 }}>{tanraActiveStatus?.text || 'محتوى الحالة على TANRA'}</Text>
            <TouchableOpacity onPress={() => setTanraActiveStatus(null)} style={{ marginTop: 6, backgroundColor: '#2563eb', padding: 10, borderRadius: 8, alignItems: 'center' }}>
              <Text style={{ color: '#fff', fontWeight: '700' }}>إغلاق</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={tanraProfileModal} transparent animationType="slide" onRequestClose={() => setTanraProfileModal(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.78)', justifyContent: 'center', padding: 14 }}>
          <View style={{ backgroundColor: '#141821', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#272e3f' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              {tanraAvatarUri ? (
                <Image source={{ uri: tanraAvatarUri }} style={{ width: 58, height: 58, borderRadius: 29, borderWidth: 2, borderColor: '#3b82f6' }} />
              ) : (
                <View style={{ width: 58, height: 58, borderRadius: 29, backgroundColor: '#2563eb', justifyContent: 'center', alignItems: 'center' }}>
                  <Text style={{ color: '#fff', fontSize: 22, fontWeight: '800' }}>ف</Text>
                </View>
              )}
              <View style={{ flex: 1 }}>
                <Text style={{ color: '#fff', fontSize: 18, fontWeight: '800' }}>فؤاد طه • TANRA</Text>
                <Text style={{ color: '#9ca3af', fontSize: 12, marginTop: 2 }}>{tanraBio}</Text>
              </View>
            </View>

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
              <TouchableOpacity onPress={() => { setTanraAvatarDraft(tanraAvatarUri); setTanraProfileModal(false); setTanraAvatarModal(true); }} style={{ backgroundColor: '#2563eb', paddingVertical: 8, paddingHorizontal: 10, borderRadius: 9 }}>
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: 12 }}>تغيير صورة الملف الشخصي</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => { setTanraProfileModal(false); setTanraSettingsModal(true); }} style={{ backgroundColor: '#374151', paddingVertical: 8, paddingHorizontal: 10, borderRadius: 9 }}>
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: 12 }}>الإعدادات</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => { setTanraProfileModal(false); setTanraEditProfileModal(true); }} style={{ backgroundColor: '#1f2937', paddingVertical: 8, paddingHorizontal: 10, borderRadius: 9, borderWidth: 1, borderColor: '#374151' }}>
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: 12 }}>تعديل التفاصيل</Text>
              </TouchableOpacity>
            </View>

            <View style={{ marginTop: 12, backgroundColor: '#0e1118', padding: 10, borderRadius: 10, gap: 4, borderWidth: 1, borderColor: '#1e2433' }}>
              <Text style={{ color: '#ffffff', fontWeight: '700', fontSize: 13 }}>التفاصيل الشخصية</Text>
              <Text style={{ color: '#9ca3af', fontSize: 12 }}>• {tanraLocation}</Text>
              <Text style={{ color: '#9ca3af', fontSize: 12 }}>• {tanraCity}</Text>
              <Text style={{ color: '#9ca3af', fontSize: 12 }}>• {tanraBirthday}</Text>
            </View>

            <TouchableOpacity onPress={() => setTanraProfileModal(false)} style={{ marginTop: 12, backgroundColor: '#374151', padding: 10, borderRadius: 10, alignItems: 'center' }}>
              <Text style={{ color: '#fff', fontWeight: '700' }}>إغلاق</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={tanraAvatarModal} transparent animationType="fade" onRequestClose={() => setTanraAvatarModal(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.78)', justifyContent: 'center', padding: 16 }}>
          <View style={{ backgroundColor: '#141821', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#272e3f', gap: 10 }}>
            <Text style={{ color: '#fff', fontSize: 17, fontWeight: '700' }}>تغيير صورة الملف الشخصي — TANRA</Text>
            <TextInput value={tanraAvatarDraft} onChangeText={setTanraAvatarDraft} placeholder="https://example.com/avatar.png" placeholderTextColor="#9ca3af" style={{ backgroundColor: '#0e1118', color: '#fff', padding: 10, borderRadius: 8, borderWidth: 1, borderColor: '#252b3b' }} />
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TouchableOpacity onPress={() => { setTanraAvatarUri(tanraAvatarDraft.trim()); setTanraAvatarModal(false); setTanraProfileModal(true); }} style={{ flex: 1, backgroundColor: '#2563eb', padding: 10, borderRadius: 8, alignItems: 'center' }}>
                <Text style={{ color: '#fff', fontWeight: '700' }}>حفظ الصورة</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => { setTanraAvatarModal(false); setTanraProfileModal(true); }} style={{ flex: 1, backgroundColor: '#374151', padding: 10, borderRadius: 8, alignItems: 'center' }}>
                <Text style={{ color: '#fff', fontWeight: '700' }}>رجوع</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={tanraSettingsModal} transparent animationType="fade" onRequestClose={() => setTanraSettingsModal(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.78)', justifyContent: 'center', padding: 16 }}>
          <View style={{ backgroundColor: '#141821', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#272e3f', gap: 10 }}>
            <Text style={{ color: '#fff', fontSize: 17, fontWeight: '700' }}>إعدادات الحساب — TANRA</Text>
            <TouchableOpacity onPress={() => setTanraDarkThemeEnabled(!tanraDarkThemeEnabled)} style={{ flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#0e1118', padding: 10, borderRadius: 8 }}>
              <Text style={{ color: '#fff', fontSize: 13 }}>الوضع الداكن</Text>
              <Text style={{ color: '#38bdf8', fontWeight: '700' }}>{tanraDarkThemeEnabled ? 'مفعّل' : 'متوقف'}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setTanraNotificationsEnabled(!tanraNotificationsEnabled)} style={{ flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#0e1118', padding: 10, borderRadius: 8 }}>
              <Text style={{ color: '#fff', fontSize: 13 }}>إشعارات الأصدقاء والرسائل</Text>
              <Text style={{ color: '#34d399', fontWeight: '700' }}>{tanraNotificationsEnabled ? 'مفعّل' : 'متوقف'}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setTanraPrivateProfile(!tanraPrivateProfile)} style={{ flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#0e1118', padding: 10, borderRadius: 8 }}>
              <Text style={{ color: '#fff', fontSize: 13 }}>خصوصية الملف الشخصي</Text>
              <Text style={{ color: '#fbbf24', fontWeight: '700' }}>{tanraPrivateProfile ? 'خاص' : 'عام'}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => { setTanraSettingsModal(false); setTanraProfileModal(true); }} style={{ backgroundColor: '#2563eb', padding: 10, borderRadius: 8, alignItems: 'center', marginTop: 4 }}>
              <Text style={{ color: '#fff', fontWeight: '700' }}>حفظ والعودة</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={tanraEditProfileModal} transparent animationType="fade" onRequestClose={() => setTanraEditProfileModal(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.78)', justifyContent: 'center', padding: 16 }}>
          <View style={{ backgroundColor: '#141821', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#272e3f', gap: 8 }}>
            <Text style={{ color: '#fff', fontSize: 17, fontWeight: '700' }}>تعديل التفاصيل الشخصية — TANRA</Text>
            <TextInput value={tanraBio} onChangeText={setTanraBio} placeholder="النبذة" placeholderTextColor="#9ca3af" style={{ backgroundColor: '#0e1118', color: '#fff', padding: 8, borderRadius: 8 }} />
            <TextInput value={tanraLocation} onChangeText={setTanraLocation} placeholder="الموقع" placeholderTextColor="#9ca3af" style={{ backgroundColor: '#0e1118', color: '#fff', padding: 8, borderRadius: 8 }} />
            <TextInput value={tanraCity} onChangeText={setTanraCity} placeholder="المدينة" placeholderTextColor="#9ca3af" style={{ backgroundColor: '#0e1118', color: '#fff', padding: 8, borderRadius: 8 }} />
            <TextInput value={tanraBirthday} onChangeText={setTanraBirthday} placeholder="تاريخ الميلاد" placeholderTextColor="#9ca3af" style={{ backgroundColor: '#0e1118', color: '#fff', padding: 8, borderRadius: 8 }} />
            <TouchableOpacity onPress={() => { setTanraEditProfileModal(false); setTanraProfileModal(true); }} style={{ backgroundColor: '#2563eb', padding: 10, borderRadius: 8, alignItems: 'center', marginTop: 4 }}>
              <Text style={{ color: '#fff', fontWeight: '700' }}>حفظ التعديلات</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={Boolean(tanraSelectedFriend)} transparent animationType="slide" onRequestClose={() => { setTanraSelectedFriend(null); setTanraFriendShowMore(false); setTanraFriendTab('all'); }}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.84)', justifyContent: 'center', padding: 12 }}>
          <View style={{ maxHeight: '90%', backgroundColor: '#12161f', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#262e3d' }}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <TouchableOpacity onPress={() => { setTanraSelectedFriend(null); setTanraFriendShowMore(false); setTanraFriendTab('all'); }} style={{ backgroundColor: '#1e2534', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }}>
                  <Text style={{ color: '#fff', fontWeight: '700', fontSize: 12 }}>رجوع</Text>
                </TouchableOpacity>
                <Text style={{ color: '#9ca3af', fontSize: 12, fontWeight: '700' }}>TANRA • الملف الشخصي</Text>
              </View>
              <Text style={{ color: '#ffffff', fontSize: 20, fontWeight: '800' }}>{tanraSelectedFriend?.name || 'صديق TANRA'}</Text>
              <Text style={{ color: '#9ca3af', fontSize: 12, marginTop: 2 }}>المتابعون ٤,٢ ألف • يتابع ٢,٢ ألف</Text>
              <Text style={{ color: '#e5e7eb', fontSize: 13, marginTop: 6 }}>{tanraSelectedFriend?.bio || 'منشئ محتوى رقمي • TANRA'}</Text>
              {tanraFriendShowMore && <Text style={{ color: '#cbd5e1', fontSize: 12, marginTop: 4 }}>الحساب: {tanraSelectedFriend?.handle || '@tanra_friend'} • نشط على TANRA</Text>}
              <TouchableOpacity onPress={() => setTanraFriendShowMore(!tanraFriendShowMore)} style={{ alignSelf: 'flex-start', marginTop: 4 }}>
                <Text style={{ color: '#60a5fa', fontSize: 12, fontWeight: '700' }}>{tanraFriendShowMore ? 'عرض أقل' : '... عرض المزيد'}</Text>
              </TouchableOpacity>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
                <TouchableOpacity onPress={() => setTanraFriendAdded(!tanraFriendAdded)} style={{ flex: 1, backgroundColor: tanraFriendAdded ? '#059669' : '#2563eb', paddingVertical: 10, borderRadius: 10, alignItems: 'center' }}>
                  <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13 }}>{tanraFriendAdded ? 'تمت الإضافة' : '+ إضافة صديق'}</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setTanraFriendMsgModal(true)} style={{ flex: 1, backgroundColor: '#232a3a', paddingVertical: 10, borderRadius: 10, alignItems: 'center' }}>
                  <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13 }}>مراسلة</Text>
                </TouchableOpacity>
              </View>
              <View style={{ flexDirection: 'row', gap: 10, marginTop: 14, borderBottomWidth: 1, borderBottomColor: '#212836', paddingBottom: 8 }}>
                {[{ key: 'all', label: 'الكل' }, { key: 'reels', label: 'ريلز' }, { key: 'photos', label: 'الصور' }].map((t: any) => {
                  const selected = tanraFriendTab === t.key;
                  return (
                    <TouchableOpacity key={t.key} onPress={() => setTanraFriendTab(t.key)} style={{ backgroundColor: selected ? '#2563eb' : '#191f2c', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 16 }}>
                      <Text style={{ color: '#fff', fontWeight: '700', fontSize: 12 }}>{t.label}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
              <View style={{ marginTop: 12, backgroundColor: '#0c0f16', padding: 12, borderRadius: 12, gap: 6, borderWidth: 1, borderColor: '#1d2433' }}>
                <Text style={{ color: '#ffffff', fontWeight: '800', fontSize: 14 }}>التفاصيل الشخصية</Text>
                <TouchableOpacity onPress={() => Alert.alert('التفاصيل الشخصية', 'الحالة الاجتماعية: في علاقة مفتوحة')}>
                  <Text style={{ color: '#d1d5db', fontSize: 12 }}>♡ في علاقة مفتوحة</Text>
                </TouchableOpacity>
                <Text style={{ color: '#ffffff', fontWeight: '800', fontSize: 14, marginTop: 6 }}>معلومات الاتصال</Text>
                <TouchableOpacity onPress={() => Alert.alert('معلومات الاتصال', tanraSelectedFriend?.handle || '@tanra_friend')}>
                  <Text style={{ color: '#60a5fa', fontSize: 13, fontWeight: '600' }}>@ {tanraSelectedFriend?.handle || 'tanra_friend'}</Text>
                </TouchableOpacity>
              </View>
              <View style={{ marginTop: 14 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <Text style={{ color: '#ffffff', fontWeight: '800', fontSize: 15 }}>الأصدقاء</Text>
                  <TouchableOpacity onPress={() => setTanraFriendAllModal(true)}>
                    <Text style={{ color: '#60a5fa', fontWeight: '700', fontSize: 12 }}>عرض الكل</Text>
                  </TouchableOpacity>
                </View>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 }}>
                  {tanraMutualFriends.map((mf) => (
                    <TouchableOpacity key={mf.id} onPress={() => setTanraSelectedFriend(mf)} style={{ width: '48%', backgroundColor: '#171c28', padding: 10, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: '#242c3d' }}>
                      <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: '#2563eb', justifyContent: 'center', alignItems: 'center', marginBottom: 6 }}>
                        <Text style={{ color: '#fff', fontWeight: '800', fontSize: 18 }}>{mf.name.charAt(0)}</Text>
                      </View>
                      <Text numberOfLines={1} style={{ color: '#fff', fontWeight: '700', fontSize: 12 }}>{mf.name}</Text>
                      <Text numberOfLines={1} style={{ color: '#9ca3af', fontSize: 10, marginTop: 2 }}>{mf.mutual}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              <View style={{ marginTop: 16, gap: 8 }}>
                <Text style={{ color: '#ffffff', fontWeight: '800', fontSize: 15 }}>كل المنشورات</Text>
                {[{ id: 'p1', kind: 'photos', title: 'صورة جديدة من يوميات الصديق', body: 'مشاركة صورة حصرية على TANRA.' }, { id: 'p2', kind: 'reels', title: 'مقطع ريلز قصير', body: 'فيديو ريلز منشور في حساب الصديق.' }]
                  .filter((item) => tanraFriendTab === 'all' || item.kind === tanraFriendTab)
                  .map((post) => (
                    <TouchableOpacity key={post.id} onPress={() => setTanraSelectedPostItem(post)} style={{ backgroundColor: '#171c28', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#242c3d' }}>
                      <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13 }}>{post.title}</Text>
                      <Text style={{ color: '#9ca3af', fontSize: 12, marginTop: 4 }}>{post.body}</Text>
                    </TouchableOpacity>
                  ))}
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal visible={tanraFriendAllModal} transparent animationType="fade" onRequestClose={() => setTanraFriendAllModal(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'center', padding: 16 }}>
          <View style={{ backgroundColor: '#141821', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#272e3f' }}>
            <Text style={{ color: '#fff', fontSize: 17, fontWeight: '800', marginBottom: 10 }}>جميع الأصدقاء</Text>
            {tanraMutualFriends.map((mf) => (
              <TouchableOpacity key={mf.id} onPress={() => { setTanraFriendAllModal(false); setTanraSelectedFriend(mf); }} style={{ paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#222836' }}>
                <Text style={{ color: '#fff', fontWeight: '700' }}>{mf.name}</Text>
                <Text style={{ color: '#9ca3af', fontSize: 12 }}>{mf.mutual}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity onPress={() => setTanraFriendAllModal(false)} style={{ marginTop: 12, backgroundColor: '#2563eb', padding: 10, borderRadius: 8, alignItems: 'center' }}>
              <Text style={{ color: '#fff', fontWeight: '700' }}>إغلاق</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={tanraFriendMsgModal} transparent animationType="fade" onRequestClose={() => setTanraFriendMsgModal(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'center', padding: 16 }}>
          <View style={{ backgroundColor: '#141821', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#272e3f', gap: 10 }}>
            <Text style={{ color: '#fff', fontSize: 17, fontWeight: '700' }}>مراسلة {tanraSelectedFriend?.name || 'الصديق'}</Text>
            <TextInput value={tanraFriendMsgDraft} onChangeText={setTanraFriendMsgDraft} placeholder="اكتب رسالتك هنا..." placeholderTextColor="#9ca3af" style={{ backgroundColor: '#0d1017', color: '#fff', padding: 10, borderRadius: 8, borderWidth: 1, borderColor: '#252b3b' }} />
            <TouchableOpacity onPress={() => { Alert.alert('TANRA', tanraFriendMsgDraft.trim() ? 'تم إرسال رسالتك.' : 'اكتب رسالة أولاً.'); setTanraFriendMsgDraft(''); setTanraFriendMsgModal(false); }} style={{ backgroundColor: '#2563eb', padding: 10, borderRadius: 8, alignItems: 'center' }}>
              <Text style={{ color: '#fff', fontWeight: '700' }}>إرسال</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={Boolean(tanraSelectedPostItem)} transparent animationType="fade" onRequestClose={() => setTanraSelectedPostItem(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'center', padding: 16 }}>
          <View style={{ backgroundColor: '#141821', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#272e3f', gap: 8 }}>
            <Text style={{ color: '#fff', fontSize: 17, fontWeight: '800' }}>{tanraSelectedPostItem?.title || 'منشور'}</Text>
            <Text style={{ color: '#d1d5db', fontSize: 13 }}>{tanraSelectedPostItem?.body || ''}</Text>
            <TouchableOpacity onPress={() => setTanraSelectedPostItem(null)} style={{ marginTop: 10, backgroundColor: '#2563eb', padding: 10, borderRadius: 8, alignItems: 'center' }}>
              <Text style={{ color: '#fff', fontWeight: '700' }}>إغلاق</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: '#111318', borderBottomWidth: 1, borderBottomColor: '#232732' }}>
        <TouchableOpacity
          onPress={() => setTanraProfileModal(true)}
          style={{ backgroundColor: '#2563eb', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10 }}
        >
          <Text style={{ color: '#ffffff', fontWeight: '700', fontSize: 12 }}>
            ملفي الشخصي وأصدقائي ({tanraMyFriends.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setTanraStatusesModal(true)}
          style={{ backgroundColor: '#059669', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10 }}
        >
          <Text style={{ color: '#ffffff', fontWeight: '700', fontSize: 12 }}>
            حالة الأصدقاء المحمّلة ({tanraDownloadedFriendMedia.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => {
            if (tanraMyFriends.length > 0) {
              setTanraFriendModal(tanraMyFriends[0]);
            } else {
              Alert.alert('TANRA', 'لا يوجد أصدقاء متاحون حالياً لفتح ملفهم.');
            }
          }}
          style={{ backgroundColor: '#374151', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10 }}
        >
          <Text style={{ color: '#ffffff', fontWeight: '700', fontSize: 12 }}>فتح ملف صديق</Text>
        </TouchableOpacity>
      </View>

      <Modal visible={tanraProfileModal} transparent animationType="fade" onRequestClose={() => setTanraProfileModal(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.72)', justifyContent: 'center', padding: 16 }}>
          <View style={{ backgroundColor: '#161922', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#2a2f3d' }}>
            <Text style={{ color: '#fff', fontSize: 18, fontWeight: '700' }}>ملفي الشخصي — TANRA</Text>
            <Text style={{ color: '#9ca3af', marginTop: 6 }}>عدد أصدقائي: {tanraMyFriends.length}</Text>
            <ScrollView style={{ maxHeight: 200, marginTop: 10 }}>
              {tanraMyFriends.map((fr: any, i: number) => (
                <TouchableOpacity
                  key={fr.id || i}
                  onPress={() => { setTanraProfileModal(false); setTanraFriendModal(fr); }}
                  style={{ paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#262b38' }}
                >
                  <Text style={{ color: '#fff', fontWeight: '600' }}>{fr.name}</Text>
                  <Text style={{ color: '#9ca3af', fontSize: 12 }}>{fr.handle} • اضغط لفتح الملف</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity
              onPress={() => setTanraProfileModal(false)}
              style={{ marginTop: 12, backgroundColor: '#2563eb', padding: 10, borderRadius: 8, alignItems: 'center' }}
            >
              <Text style={{ color: '#fff', fontWeight: '700' }}>إغلاق</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={Boolean(tanraFriendModal)} transparent animationType="fade" onRequestClose={() => setTanraFriendModal(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.72)', justifyContent: 'center', padding: 16 }}>
          <View style={{ backgroundColor: '#161922', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#2a2f3d' }}>
            <Text style={{ color: '#fff', fontSize: 18, fontWeight: '700' }}>{tanraFriendModal?.name || 'ملف الصديق'}</Text>
            <Text style={{ color: '#9ca3af', marginTop: 4 }}>{tanraFriendModal?.handle}</Text>
            <Text style={{ color: '#e5e7eb', marginTop: 8 }}>{tanraFriendModal?.bio}</Text>
            <TouchableOpacity
              onPress={() => setTanraFriendModal(null)}
              style={{ marginTop: 14, backgroundColor: '#374151', padding: 10, borderRadius: 8, alignItems: 'center' }}
            >
              <Text style={{ color: '#fff', fontWeight: '700' }}>إغلاق ملف الصديق</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={tanraStatusesModal} transparent animationType="fade" onRequestClose={() => setTanraStatusesModal(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.72)', justifyContent: 'center', padding: 16 }}>
          <View style={{ backgroundColor: '#161922', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#2a2f3d' }}>
            <Text style={{ color: '#fff', fontSize: 17, fontWeight: '700' }}>حالة الأصدقاء (الصور والفيديوهات المحمّلة)</Text>
            <ScrollView style={{ maxHeight: 220, marginTop: 10 }}>
              {tanraDownloadedFriendMedia.length > 0 ? tanraDownloadedFriendMedia.map((m: any, i: number) => (
                <View key={m.id || i} style={{ paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#262b38' }}>
                  <Text style={{ color: '#fff', fontWeight: '600' }}>{m.author || 'صديق'} • {m.type || 'وسائط'}</Text>
                  <Text style={{ color: '#d1d5db', marginTop: 2 }}>{m.content || m.mediaUri || 'ملف محمّل'}</Text>
                </View>
              )) : (
                <Text style={{ color: '#9ca3af', paddingVertical: 10 }}>لا توجد وسائط محمّلة لحالة الأصدقاء حالياً.</Text>
              )}
            </ScrollView>
            <TouchableOpacity
              onPress={() => setTanraStatusesModal(false)}
              style={{ marginTop: 12, backgroundColor: '#059669', padding: 10, borderRadius: 8, alignItems: 'center' }}
            >
              <Text style={{ color: '#fff', fontWeight: '700' }}>إغلاق</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      <StatusBar barStyle="light-content" backgroundColor="#0B0914" />

      <View style={styles.topHeader}>
        <TouchableOpacity
          style={styles.iconActionBtn}
          onPress={() => {
            setActiveChatFriend(null);
            setFriendsSubTab('requests');
            setBottomTab('friends');
          }}
        >
          <Ionicons name="notifications-outline" size={22} color="#F3F4F6" />
          {incomingRequests.length > 0 && (
            <View style={styles.redBadge}>
              <Text style={styles.redBadgeText}>{incomingRequests.length}</Text>
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.brandCenter}>
          <View style={styles.brandBadge}>
            <Text style={styles.brandBadgeLetter}>T</Text>
          </View>
          <Text style={styles.brandTitle}>TANRA</Text>
        </View>

        <TouchableOpacity
          style={styles.profileChip}
          onPress={() => {
            setActiveChatFriend(null);
            setBottomTab('profile');
          }}
        >
          <View style={styles.profileMiniAvatar}>
            <Text style={styles.profileMiniText}>م</Text>
          </View>
          <Ionicons name="chevron-down" size={16} color="#D1D5DB" />
        </TouchableOpacity>
      </View>

      {bottomTab === 'home' && (
        <ScrollView
          contentContainerStyle={styles.scrollBody}
          showsVerticalScrollIndicator={false}
        >
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.storiesRow}
          >
            {STORIES.map((story) => (
              <View key={story.id} style={styles.storyItem}>
                <View style={[styles.storyRing, { borderColor: story.ringColor }]}>
                  <View style={styles.storyInner}>
                    <Text style={styles.storyLetter}>{story.name.slice(0, 1)}</Text>
                  </View>
                </View>
                <Text style={styles.storyName}>{story.name}</Text>
              </View>
            ))}
          </ScrollView>

          <View style={styles.composerCard}>
            <View style={styles.composerTop}>
              <View style={styles.composerAvatar}>
                <Text style={styles.composerAvatarText}>م</Text>
              </View>
              <TextInput
                style={styles.composerInput}
                placeholder="بم تفكر الآن؟ انشر شيئاً..."
                placeholderTextColor="#9CA3AF"
                value={postDraft}
                onChangeText={setPostDraft}
              />
            </View>

            {selectedMediaUri && (
              <View style={styles.pickedMediaRow}>
                <Text style={styles.pickedMediaText}>
                  {selectedMediaType === 'videos'
                    ? 'تم اختيار فيديو للإرفاق'
                    : 'تم اختيار صورة للإرفاق'}
                </Text>
                <TouchableOpacity onPress={() => setSelectedMediaUri(undefined)}>
                  <Ionicons name="close-circle" size={18} color="#F87171" />
                </TouchableOpacity>
              </View>
            )}

            <View style={styles.composerActions}>
              <TouchableOpacity
                onPress={() => pickMedia('photos')}
                style={styles.composerIconBtn}
              >
                <Ionicons name="image-outline" size={20} color="#A78BFA" />
                <Text style={styles.composerBtnLabel}>صورة</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => pickMedia('videos')}
                style={styles.composerIconBtn}
              >
                <Ionicons name="videocam-outline" size={20} color="#C084FC" />
                <Text style={styles.composerBtnLabel}>فيديو</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleQuickPublish}
                style={styles.publishPillBtn}
              >
                <Ionicons name="send" size={14} color="#FFFFFF" />
                <Text style={styles.publishPillText}>نشر</Text>
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filtersRow}
          >
            {(
              [
                { key: 'all', label: 'الكل' },
                { key: 'photos', label: 'الصور' },
                { key: 'videos', label: 'الفيديوهات' },
                { key: 'posts', label: 'المنشورات' },
                { key: 'downloaded', label: `المحملات (${downloadedMediaItems.length})` },
              ] as { key: MediaFilter; label: string }[]
            ).map((f) => {
              const selected = activeFilter === f.key;
              return (
                <TouchableOpacity
                  key={f.key}
                  style={[styles.filterChip, selected && styles.filterChipActive]}
                  onPress={() => setActiveFilter(f.key)}
                >
                  <Text style={[styles.filterText, selected && styles.filterTextActive]}>
                    {f.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* قسم صور وفيديوهات الأصدقاء ومشاهدتها وتحميلها */}
          <View style={styles.friendsMediaSection}>
            <View style={styles.friendsMediaHeader}>
              <Text style={styles.sectionTitle}>
                صور وفيديوهات الأصدقاء ({friendMediaItems.length})
              </Text>
              <TouchableOpacity onPress={() => setActiveFilter('downloaded')}>
                <Text style={styles.linkActionText}>
                  ما تم تحميله ({downloadedMediaItems.length})
                </Text>
              </TouchableOpacity>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.friendsMediaRow}
            >
              {friendMediaItems.map((item) => (
                <View key={`fm-${item.id}`} style={styles.friendMediaCard}>
                  <TouchableOpacity
                    style={styles.friendMediaThumbWrap}
                    onPress={() => setPreviewPost(item)}
                  >
                    {item.mediaUri ? (
                      <Image
                        source={{ uri: item.mediaUri }}
                        style={styles.friendMediaThumb}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={styles.friendMediaPlaceholder}>
                        <Ionicons
                          name={item.type === 'videos' ? 'videocam' : 'image'}
                          size={24}
                          color="#C084FC"
                        />
                      </View>
                    )}
                    <View style={styles.mediaTypeTag}>
                      <Text style={styles.mediaTypeTagText}>
                        {item.type === 'videos' ? 'فيديو' : 'صورة'}
                      </Text>
                    </View>
                  </TouchableOpacity>

                  <Text style={styles.friendMediaAuthor} numberOfLines={1}>
                    {item.author}
                  </Text>

                  <View style={styles.friendMediaBtnsRow}>
                    <TouchableOpacity
                      style={styles.watchSmallBtn}
                      onPress={() => setPreviewPost(item)}
                    >
                      <Ionicons name="eye-outline" size={14} color="#FFFFFF" />
                      <Text style={styles.smallActionLabel}>مشاهدة</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.downloadSmallBtn,
                        item.downloaded && styles.downloadedDoneBtn,
                      ]}
                      onPress={() => handleDownloadMedia(item.id)}
                    >
                      <Ionicons
                        name={item.downloaded ? 'checkmark-done' : 'download-outline'}
                        size={14}
                        color="#FFFFFF"
                      />
                      <Text style={styles.smallActionLabel}>
                        {item.downloaded ? 'محمّل' : 'تحميل'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>

          {filteredPosts.length === 0 ? (
            <Text style={styles.emptyText}>
              لا توجد عناصر مطابقة لهذا التصفية حالياً.
            </Text>
          ) : (
            filteredPosts.map((post) => (
              <View key={post.id} style={styles.postCard}>
                <View style={styles.postHeader}>
                  <View style={styles.postAuthorLeft}>
                    <View style={styles.postAvatar}>
                      <Text style={styles.postAvatarText}>{post.author.slice(0, 1)}</Text>
                    </View>
                    <View>
                      <View style={styles.authorNameRow}>
                        <Text style={styles.postAuthorName}>{post.author}</Text>
                        <Ionicons name="checkmark-circle" size={15} color="#38BDF8" />
                      </View>
                      <Text style={styles.postTime}>{post.timeAgo}</Text>
                    </View>
                  </View>
                  <Ionicons name="ellipsis-horizontal" size={18} color="#9CA3AF" />
                </View>

                <Text style={styles.postContent}>{post.content}</Text>

                {(post.type === 'photos' || post.type === 'videos') && (
                  <View style={styles.mediaCardBox}>
                    {post.mediaUri ? (
                      <Image
                        source={{ uri: post.mediaUri }}
                        style={styles.postImagePreview}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={styles.mediaBanner}>
                        <Ionicons
                          name={post.type === 'videos' ? 'play-circle-outline' : 'image-outline'}
                          size={28}
                          color="#C084FC"
                        />
                        <Text style={styles.mediaBannerText}>
                          {post.type === 'videos' ? 'مقطع فيديو مرفق' : 'صورة مرفقة بالمنشور'}
                        </Text>
                      </View>
                    )}

                    <View style={styles.postMediaActions}>
                      <TouchableOpacity
                        style={styles.postActionBtn}
                        onPress={() => setPreviewPost(post)}
                      >
                        <Ionicons name="eye-outline" size={16} color="#E9D5FF" />
                        <Text style={styles.postActionBtnText}>مشاهدة</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[
                          styles.postActionBtn,
                          post.downloaded && styles.postActionDone,
                        ]}
                        onPress={() => handleDownloadMedia(post.id)}
                      >
                        <Ionicons
                          name={post.downloaded ? 'checkmark-done' : 'download-outline'}
                          size={16}
                          color="#E9D5FF"
                        />
                        <Text style={styles.postActionBtnText}>
                          {post.downloaded ? 'تم التحميل' : 'تحميل'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              </View>
            ))
          )}
        </ScrollView>
      )}

      {/* نافذة مشاهدة الصورة أو الفيديو ومشاركتها/تحميلها */}
      <Modal
        visible={previewPost !== null}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setPreviewPost(null)}
      >
        <View style={styles.previewModalOverlay}>
          <View style={styles.previewModalCard}>
            <View style={styles.previewHeader}>
              <Text style={styles.previewTitle}>
                {previewPost?.author} • {previewPost?.type === 'videos' ? 'فيديو' : 'صورة'}
              </Text>
              <TouchableOpacity onPress={() => setPreviewPost(null)}>
                <Ionicons name="close" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            {previewPost?.mediaUri ? (
              <Image
                source={{ uri: previewPost.mediaUri }}
                style={styles.previewFullImage}
                resizeMode="contain"
              />
            ) : (
              <View style={styles.previewEmptyBox}>
                <Ionicons name="film-outline" size={42} color="#C084FC" />
                <Text style={styles.mediaBannerText}>معاينة الوسائط</Text>
              </View>
            )}

            <Text style={styles.previewCaption}>{previewPost?.content}</Text>

            {previewPost && (
              <TouchableOpacity
                style={styles.modalDownloadBtn}
                onPress={() => handleDownloadMedia(previewPost.id)}
              >
                <Ionicons name="download-outline" size={18} color="#FFFFFF" />
                <Text style={styles.actionBtnText}>
                  {previewPost.downloaded ? 'تم حفظه في المحملات' : 'تحميل الآن'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Modal>

      {bottomTab === 'search' && (
        <ScrollView
          contentContainerStyle={styles.scrollBody}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.sectionBox}>
            <Text style={styles.sectionTitle}>البحث عن الأصدقاء</Text>
            <View style={styles.searchInputRow}>
              <Ionicons name="search" size={18} color="#A78BFA" />
              <TextInput
                style={styles.searchInput}
                placeholder="ابحث بالاسم أو @المعرف أو الاهتمام..."
                placeholderTextColor="#9CA3AF"
                value={friendSearchQuery}
                onChangeText={setFriendSearchQuery}
                autoCorrect={false}
              />
              {friendSearchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setFriendSearchQuery('')}>
                  <Ionicons name="close-circle" size={18} color="#9CA3AF" />
                </TouchableOpacity>
              )}
            </View>

            {filteredFriendsSearch.length === 0 ? (
              <Text style={styles.emptyText}>لا توجد نتائج مطابقة لبحثك.</Text>
            ) : (
              filteredFriendsSearch.map((person) => renderUserRow(person, 'search'))
            )}
          </View>
        </ScrollView>
      )}

      {bottomTab === 'friends' && (
        <ScrollView
          contentContainerStyle={styles.scrollBody}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.sectionBox}>
            <View style={styles.subTabsRow}>
              <TouchableOpacity
                style={[
                  styles.subTabBtn,
                  friendsSubTab === 'friends' && styles.subTabBtnActive,
                ]}
                onPress={() => setFriendsSubTab('friends')}
              >
                <Text style={styles.subTabText}>
                  قائمة الأصدقاء ({friendsList.length})
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.subTabBtn,
                  friendsSubTab === 'requests' && styles.subTabBtnActive,
                ]}
                onPress={() => setFriendsSubTab('requests')}
              >
                <Text style={styles.subTabText}>
                  طلبات الصداقة ({incomingRequests.length})
                </Text>
              </TouchableOpacity>
            </View>

            {friendsSubTab === 'friends' ? (
              friendsList.length === 0 ? (
                <Text style={styles.emptyText}>
                  لا يوجد أصدقاء حالياً. استخدم تبويب بحث لإضافة أصدقاء.
                </Text>
              ) : (
                friendsList.map((friend) => renderUserRow(friend, 'friends'))
              )
            ) : incomingRequests.length === 0 ? (
              <Text style={styles.emptyText}>لا توجد طلبات صداقة واردة حالياً.</Text>
            ) : (
              incomingRequests.map((req) => renderUserRow(req, 'requests'))
            )}
          </View>
        </ScrollView>
      )}

      {bottomTab === 'chats' && !activeChatFriend && (
        <ScrollView
          contentContainerStyle={styles.scrollBody}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.sectionBox}>
            <Text style={styles.sectionTitle}>المحادثات</Text>
            {friendsList.length === 0 ? (
              <Text style={styles.emptyText}>
                أضف أصدقاء أولاً لبدء الدردشة أو إجراء المكالمات.
              </Text>
            ) : (
              friendsList.map((friend) => (
                <TouchableOpacity
                  key={friend.id}
                  style={styles.userRowCard}
                  activeOpacity={0.8}
                  onPress={() => openDirectChat(friend)}
                >
                  <View style={styles.userRowAvatar}>
                    <Text style={styles.userRowAvatarText}>
                      {friend.name.slice(0, 1)}
                    </Text>
                  </View>
                  <View style={styles.userRowMeta}>
                    <Text style={styles.userRowName}>{friend.name}</Text>
                    <Text style={styles.userRowBio}>اضغط لبدء محادثة مباشرة</Text>
                  </View>
                  <View style={styles.chatQuickIcons}>
                    <TouchableOpacity
                      style={styles.miniCallBtn}
                      onPress={() => {
                        setActiveChatFriend(friend);
                        startCall('voice');
                      }}
                    >
                      <Ionicons name="call" size={16} color="#E9D5FF" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.miniCallBtn}
                      onPress={() => {
                        setActiveChatFriend(friend);
                        startCall('video');
                      }}
                    >
                      <Ionicons name="videocam" size={16} color="#E9D5FF" />
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              ))
            )}
          </View>
        </ScrollView>
      )}

      {bottomTab === 'chats' && activeChatFriend && (
        <View style={styles.chatRoomContainer}>
          <View style={styles.chatRoomHeader}>
            <View style={styles.chatRoomHeaderLeft}>
              <TouchableOpacity
                style={styles.backBtn}
                onPress={() => setActiveChatFriend(null)}
              >
                <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
              </TouchableOpacity>
              <View style={styles.userRowAvatar}>
                <Text style={styles.userRowAvatarText}>
                  {activeChatFriend.name.slice(0, 1)}
                </Text>
              </View>
              <View>
                <Text style={styles.userRowName}>{activeChatFriend.name}</Text>
                <Text style={styles.onlineStatusText}>متصل الآن</Text>
              </View>
            </View>

            <View style={styles.callActionsRow}>
              <TouchableOpacity
                style={styles.voiceCallBtn}
                onPress={() => startCall('voice')}
              >
                <Ionicons name="call" size={18} color="#FFFFFF" />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.videoCallBtn}
                onPress={() => startCall('video')}
              >
                <Ionicons name="videocam" size={19} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView
            contentContainerStyle={styles.messagesList}
            showsVerticalScrollIndicator={false}
          >
            {activeMessages.length === 0 ? (
              <Text style={styles.emptyText}>
                ابدأ محادثتك مع {activeChatFriend.name} أو اضغط على أيقونة الاتصال أو الفيديو بالأعلى.
              </Text>
            ) : (
              activeMessages.map((msg) => (
                <View
                  key={msg.id}
                  style={[
                    styles.messageBubble,
                    msg.sender === 'me'
                      ? styles.myMessageBubble
                      : styles.theirMessageBubble,
                  ]}
                >
                  <Text style={styles.messageText}>{msg.text}</Text>
                  <Text style={styles.messageTime}>{msg.time}</Text>
                </View>
              ))
            )}
          </ScrollView>

          <View style={styles.chatInputBar}>
            <TextInput
              style={styles.chatTextInput}
              placeholder="اكتب رسالتك..."
              placeholderTextColor="#9CA3AF"
              value={chatInput}
              onChangeText={setChatInput}
            />
            <TouchableOpacity style={styles.sendMsgBtn} onPress={sendChatMessage}>
              <Ionicons name="send" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      )}

      {bottomTab === 'profile' && (
        <ScrollView
          contentContainerStyle={styles.scrollBody}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.sectionBox}>
            <View style={styles.profileHeaderCard}>
              <View style={styles.profileBigAvatar}>
                <Text style={styles.profileBigAvatarText}>م</Text>
              </View>
              <Text style={styles.profileName}>حسابي في TANRA</Text>
              <Text style={styles.profileHandle}>@tanra_user</Text>
              <Text style={styles.profileStats}>
                الأصدقاء: {friendsList.length} • المحملات: {downloadedMediaItems.length}
              </Text>
            </View>
          </View>
        </ScrollView>
      )}

      <Modal
        visible={callType !== null}
        animationType="fade"
        transparent={false}
        onRequestClose={endCall}
      >
        <View style={styles.callScreen}>
          <View style={styles.callTopInfo}>
            <Text style={styles.callModeLabel}>
              {callType === 'video' ? 'مكالمة فيديو' : 'مكالمة هاتفية'}
            </Text>
            <Text style={styles.callStatusSub}>جاري الاتصال...</Text>
          </View>

          <View style={styles.callCenterAvatarWrap}>
            <View
              style={[
                styles.callAvatarCircle,
                callType === 'video' && styles.videoCallAvatarCircle,
              ]}
            >
              <Text style={styles.callAvatarLetter}>
                {activeChatFriend?.name.slice(0, 1) || 'أ'}
              </Text>
            </View>
            <Text style={styles.callPeerName}>
              {activeChatFriend?.name || 'صديق'}
            </Text>
            <Text style={styles.callPeerHandle}>
              {activeChatFriend?.handle || '@user'}
            </Text>
          </View>

          <View style={styles.callControlsRow}>
            <TouchableOpacity
              style={[styles.callControlBtn, isMuted && styles.callControlBtnActive]}
              onPress={() => setIsMuted((prev) => !prev)}
            >
              <Ionicons
                name={isMuted ? 'mic-off' : 'mic'}
                size={24}
                color="#FFFFFF"
              />
              <Text style={styles.callControlLabel}>
                {isMuted ? 'إلغاء الكتم' : 'كتم الصوت'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.callControlBtn, isSpeaker && styles.callControlBtnActive]}
              onPress={() => setIsSpeaker((prev) => !prev)}
            >
              <Ionicons
                name={isSpeaker ? 'volume-high' : 'volume-medium'}
                size={24}
                color="#FFFFFF"
              />
              <Text style={styles.callControlLabel}>السماعة</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.endCallBtn} onPress={endCall}>
              <Ionicons name="call" size={26} color="#FFFFFF" />
              <Text style={styles.callControlLabel}>إنهاء</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <View style={styles.bottomNav}>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => {
            setActiveChatFriend(null);
            setBottomTab('home');
          }}
        >
          <Ionicons
            name={bottomTab === 'home' ? 'home' : 'home-outline'}
            size={21}
            color={bottomTab === 'home' ? '#A855F7' : '#9CA3AF'}
          />
          <Text
            style={[
              styles.navLabel,
              bottomTab === 'home' && styles.navLabelActive,
            ]}
          >
            الرئيسية
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => {
            setActiveChatFriend(null);
            setBottomTab('search');
          }}
        >
          <Ionicons
            name={bottomTab === 'search' ? 'search' : 'search-outline'}
            size={21}
            color={bottomTab === 'search' ? '#A855F7' : '#9CA3AF'}
          />
          <Text
            style={[
              styles.navLabel,
              bottomTab === 'search' && styles.navLabelActive,
            ]}
          >
            بحث
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => {
            setActiveChatFriend(null);
            setFriendsSubTab('friends');
            setBottomTab('friends');
          }}
        >
          <View>
            <Ionicons
              name={bottomTab === 'friends' ? 'people' : 'people-outline'}
              size={21}
              color={bottomTab === 'friends' ? '#A855F7' : '#9CA3AF'}
            />
            {incomingRequests.length > 0 && (
              <View style={styles.navRedDot}>
                <Text style={styles.miniBadgeText}>{incomingRequests.length}</Text>
              </View>
            )}
          </View>
          <Text
            style={[
              styles.navLabel,
              bottomTab === 'friends' && styles.navLabelActive,
            ]}
          >
            الأصدقاء
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => setBottomTab('chats')}
        >
          <View>
            <Ionicons
              name={
                bottomTab === 'chats'
                  ? 'chatbubble-ellipses'
                  : 'chatbubble-ellipses-outline'
              }
              size={21}
              color={bottomTab === 'chats' ? '#A855F7' : '#9CA3AF'}
            />
          </View>
          <Text
            style={[
              styles.navLabel,
              bottomTab === 'chats' && styles.navLabelActive,
            ]}
          >
            المحادثات
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => {
            setActiveChatFriend(null);
            setBottomTab('profile');
          }}
        >
          <Ionicons
            name={bottomTab === 'profile' ? 'person' : 'person-outline'}
            size={21}
            color={bottomTab === 'profile' ? '#A855F7' : '#9CA3AF'}
          />
          <Text
            style={[
              styles.navLabel,
              bottomTab === 'profile' && styles.navLabelActive,
            ]}
          >
            ملفي
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B0914',
    paddingTop: Platform.OS === 'android' ? 28 : 0,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#110E1E',
    borderBottomWidth: 1,
    borderBottomColor: '#231D3A',
  },
  iconActionBtn: {
    position: 'relative',
    padding: 4,
  },
  redBadge: {
    position: 'absolute',
    top: -2,
    right: -4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  redBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  miniBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  brandCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandBadgeLetter: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  brandTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 1,
  },
  profileChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  profileMiniAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#3B2F63',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileMiniText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  scrollBody: {
    paddingBottom: 24,
  },
  sectionBox: {
    margin: 12,
    padding: 14,
    borderRadius: 18,
    backgroundColor: '#161226',
    borderWidth: 1,
    borderColor: '#261F3E',
    gap: 10,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    textAlign: 'right',
  },
  linkActionText: {
    color: '#C084FC',
    fontSize: 12,
    fontWeight: '700',
  },
  subTabsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 4,
  },
  subTabBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: '#1F1836',
    alignItems: 'center',
  },
  subTabBtnActive: {
    backgroundColor: '#7C3AED',
  },
  subTabText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  searchInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0E0B1A',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#312754',
    paddingHorizontal: 10,
    paddingVertical: 7,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 13,
    textAlign: 'right',
  },
  storiesRow: {
    paddingHorizontal: 12,
    paddingVertical: 14,
    gap: 14,
  },
  storyItem: {
    alignItems: 'center',
    gap: 6,
  },
  storyRing: {
    width: 66,
    height: 66,
    borderRadius: 33,
    borderWidth: 2.5,
    padding: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  storyInner: {
    width: '100%',
    height: '100%',
    borderRadius: 30,
    backgroundColor: '#261F3D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  storyLetter: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  storyName: {
    color: '#E5E7EB',
    fontSize: 12,
    fontWeight: '600',
  },
  composerCard: {
    marginHorizontal: 12,
    backgroundColor: '#161226',
    borderRadius: 18,
    padding: 12,
    borderWidth: 1,
    borderColor: '#261F3E',
    gap: 10,
  },
  composerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  composerAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#3B2F63',
    alignItems: 'center',
    justifyContent: 'center',
  },
  composerAvatarText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  composerInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 13,
    textAlign: 'right',
  },
  pickedMediaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#21193B',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  pickedMediaText: {
    color: '#E9D5FF',
    fontSize: 12,
    fontWeight: '600',
  },
  composerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#231D3A',
  },
  composerIconBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#1E1734',
  },
  composerBtnLabel: {
    color: '#E5E7EB',
    fontSize: 12,
    fontWeight: '600',
  },
  publishPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#7C3AED',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 10,
  },
  publishPillText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  filtersRow: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#19142B',
    borderWidth: 1,
    borderColor: '#292147',
  },
  filterChipActive: {
    backgroundColor: '#7C3AED',
    borderColor: '#9333EA',
  },
  filterText: {
    color: '#D1D5DB',
    fontSize: 12,
    fontWeight: '700',
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  friendsMediaSection: {
    marginHorizontal: 12,
    marginBottom: 14,
    padding: 12,
    borderRadius: 18,
    backgroundColor: '#161226',
    borderWidth: 1,
    borderColor: '#261F3E',
    gap: 10,
  },
  friendsMediaHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  friendsMediaRow: {
    gap: 10,
  },
  friendMediaCard: {
    width: 158,
    backgroundColor: '#1E1834',
    borderRadius: 14,
    padding: 8,
    borderWidth: 1,
    borderColor: '#2E254F',
    gap: 6,
  },
  friendMediaThumbWrap: {
    position: 'relative',
    width: '100%',
    height: 92,
    borderRadius: 10,
    overflow: 'hidden',
  },
  friendMediaThumb: {
    width: '100%',
    height: '100%',
  },
  friendMediaPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#2A2049',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mediaTypeTag: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: 'rgba(11, 9, 20, 0.8)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  mediaTypeTagText: {
    color: '#E9D5FF',
    fontSize: 10,
    fontWeight: '700',
  },
  friendMediaAuthor: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'right',
  },
  friendMediaBtnsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  watchSmallBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    backgroundColor: '#5B21B6',
    paddingVertical: 5,
    borderRadius: 8,
  },
  downloadSmallBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    backgroundColor: '#047857',
    paddingVertical: 5,
    borderRadius: 8,
  },
  downloadedDoneBtn: {
    backgroundColor: '#374151',
  },
  smallActionLabel: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  postCard: {
    marginHorizontal: 12,
    marginBottom: 12,
    backgroundColor: '#161226',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: '#261F3E',
    gap: 10,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  postAuthorLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  postAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#4C1D95',
    alignItems: 'center',
    justifyContent: 'center',
  },
  postAvatarText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  authorNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  postAuthorName: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  postTime: {
    color: '#9CA3AF',
    fontSize: 11,
    textAlign: 'right',
    marginTop: 2,
  },
  postContent: {
    color: '#F3F4F6',
    fontSize: 14,
    textAlign: 'right',
    lineHeight: 21,
  },
  mediaCardBox: {
    gap: 8,
  },
  postImagePreview: {
    width: '100%',
    height: 170,
    borderRadius: 14,
  },
  mediaBanner: {
    height: 150,
    borderRadius: 14,
    backgroundColor: '#1F1836',
    borderWidth: 1,
    borderColor: '#34295C',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  mediaBannerText: {
    color: '#DDD6FE',
    fontSize: 13,
    fontWeight: '600',
  },
  postMediaActions: {
    flexDirection: 'row',
    gap: 8,
  },
  postActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#251C42',
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#3A2C66',
  },
  postActionDone: {
    backgroundColor: '#1E293B',
    borderColor: '#334155',
  },
  postActionBtnText: {
    color: '#F3E8FF',
    fontSize: 12,
    fontWeight: '700',
  },
  previewModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(6, 5, 12, 0.92)',
    justifyContent: 'center',
    padding: 16,
  },
  previewModalCard: {
    backgroundColor: '#161226',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: '#312754',
    gap: 12,
  },
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  previewTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  previewFullImage: {
    width: '100%',
    height: 250,
    borderRadius: 12,
    backgroundColor: '#0B0914',
  },
  previewEmptyBox: {
    height: 200,
    borderRadius: 12,
    backgroundColor: '#1E1834',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  previewCaption: {
    color: '#E5E7EB',
    fontSize: 13,
    textAlign: 'right',
  },
  modalDownloadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#7C3AED',
    paddingVertical: 10,
    borderRadius: 12,
  },
  bottomNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: '#110E1E',
    borderTopWidth: 1,
    borderTopColor: '#231D3A',
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    minWidth: 56,
  },
  navLabel: {
    color: '#9CA3AF',
    fontSize: 11,
    fontWeight: '600',
  },
  navLabelActive: {
    color: '#C084FC',
    fontWeight: '700',
  },
  navRedDot: {
    position: 'absolute',
    top: -4,
    right: -8,
    minWidth: 15,
    height: 15,
    borderRadius: 8,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  userRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1D1733',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#2E254F',
    gap: 10,
  },
  userRowAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#5B21B6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userRowAvatarText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 15,
  },
  userRowMeta: {
    flex: 1,
  },
  userRowName: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'right',
  },
  userRowHandle: {
    color: '#A78BFA',
    fontSize: 11,
    textAlign: 'right',
  },
  userRowBio: {
    color: '#9CA3AF',
    fontSize: 11,
    textAlign: 'right',
    marginTop: 2,
  },
  chatQuickIcons: {
    flexDirection: 'row',
    gap: 6,
  },
  miniCallBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#31235E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  connectPillBtn: {
    backgroundColor: '#7C3AED',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  friendActivePillBtn: {
    backgroundColor: '#374151',
  },
  acceptPillBtn: {
    backgroundColor: '#16A34A',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  rejectPillBtn: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  removePillBtn: {
    backgroundColor: '#4B5563',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  actionBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  reqButtonsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  emptyText: {
    color: '#9CA3AF',
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: 20,
  },
  profileHeaderCard: {
    alignItems: 'center',
    paddingVertical: 14,
    gap: 6,
  },
  profileBigAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#6D28D9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  profileBigAvatarText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
  },
  profileName: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  profileHandle: {
    color: '#A78BFA',
    fontSize: 12,
  },
  profileStats: {
    color: '#D1D5DB',
    fontSize: 12,
    marginTop: 4,
  },
  chatRoomContainer: {
    flex: 1,
    backgroundColor: '#0E0B1A',
  },
  chatRoomHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#161226',
    borderBottomWidth: 1,
    borderBottomColor: '#261F3E',
  },
  chatRoomHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  backBtn: {
    padding: 6,
  },
  onlineStatusText: {
    color: '#34D399',
    fontSize: 11,
    textAlign: 'right',
  },
  callActionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  voiceCallBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#16A34A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoCallBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  messagesList: {
    padding: 14,
    gap: 10,
  },
  messageBubble: {
    maxWidth: '78%',
    padding: 10,
    borderRadius: 14,
    gap: 4,
  },
  myMessageBubble: {
    alignSelf: 'flex-start',
    backgroundColor: '#6D28D9',
  },
  theirMessageBubble: {
    alignSelf: 'flex-end',
    backgroundColor: '#1E1834',
    borderWidth: 1,
    borderColor: '#2E254F',
  },
  messageText: {
    color: '#FFFFFF',
    fontSize: 13,
    textAlign: 'right',
  },
  messageTime: {
    color: '#E9D5FF',
    fontSize: 10,
    textAlign: 'left',
  },
  chatInputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    backgroundColor: '#141024',
    borderTopWidth: 1,
    borderTopColor: '#261F3E',
    gap: 8,
  },
  chatTextInput: {
    flex: 1,
    backgroundColor: '#0B0914',
    color: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    fontSize: 13,
    textAlign: 'right',
    borderWidth: 1,
    borderColor: '#2E254F',
  },
  sendMsgBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  callScreen: {
    flex: 1,
    backgroundColor: '#0B0914',
    justifyContent: 'space-between',
    paddingVertical: 44,
    paddingHorizontal: 20,
  },
  callTopInfo: {
    alignItems: 'center',
    gap: 4,
  },
  callModeLabel: {
    color: '#E9D5FF',
    fontSize: 16,
    fontWeight: '800',
  },
  callStatusSub: {
    color: '#A78BFA',
    fontSize: 13,
  },
  callCenterAvatarWrap: {
    alignItems: 'center',
    gap: 10,
  },
  callAvatarCircle: {
    width: 106,
    height: 106,
    borderRadius: 53,
    backgroundColor: '#5B21B6',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#8B5CF6',
  },
  videoCallAvatarCircle: {
    borderRadius: 28,
    width: 130,
    height: 160,
    backgroundColor: '#271A4A',
  },
  callAvatarLetter: {
    color: '#FFFFFF',
    fontSize: 38,
    fontWeight: '800',
  },
  callPeerName: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
  },
  callPeerHandle: {
    color: '#C4B5FD',
    fontSize: 13,
  },
  callControlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  callControlBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#1E1834',
    gap: 4,
  },
  callControlBtnActive: {
    backgroundColor: '#6D28D9',
  },
  endCallBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#DC2626',
    gap: 4,
  },
  callControlLabel: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
});

export default WexoHomeScreen;
