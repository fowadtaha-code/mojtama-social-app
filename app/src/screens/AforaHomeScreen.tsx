import React, { useMemo, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput,
  SafeAreaView, StatusBar, Modal, Image, Alert, Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from "../../supabase";
import LoginScreen from "./LoginScreen";

type FriendStatus = 'friend' | 'pending_incoming' | 'none';
type Friend = { id: string; name: string; handle: string; bio: string; status: FriendStatus; avatar?: string };
type MediaType = 'posts' | 'photos' | 'videos';
type Comment = { id: string; author: string; text: string };
type Post = {
  id: string; author: string; handle: string; timeAgo: string;
  type: MediaType; content: string; mediaUri?: string;
  downloaded: boolean; liked: boolean; likes: number; comments: Comment[];
};
type Message = { id: string; sender: 'me' | 'them'; text: string; time: string };
type Tab = 'home' | 'search' | 'friends' | 'chats' | 'profile';

const INITIAL_FRIENDS: Friend[] = [
  { id: '1', name: 'أحمد العتيبي', handle: '@ahmed_otb', bio: 'مهتم بالتقنية وتطوير التطبيقات والقهوة المختصة', status: 'friend' },
  { id: '2', name: 'سارة المنصور', handle: '@sara_m', bio: 'مصممة واجهات ومحتوى إبداعي', status: 'friend' },
  { id: '3', name: 'خالد الحربي', handle: '@khaled_hrb', bio: 'مصور فوتوغرافي ورحالة في السعودية', status: 'pending_incoming' },
  { id: '4', name: 'نورة القحطاني', handle: '@noura_q', bio: 'كاتبة وقارئة شغوفة', status: 'pending_incoming' },
  { id: '5', name: 'فهد الدوسري', handle: '@fahad_dsr', bio: 'مطور ويب ومحب للألعاب', status: 'none' },
  { id: '6', name: 'ريم الشمري', handle: '@reem_sh', bio: 'مهتمة بالبرمجة والتصوير', status: 'none' },
];

const INITIAL_POSTS: Post[] = [
  { id: 'p1', author: 'أحمد الشمري', handle: '@ahmed_sh', timeAgo: 'منذ ساعتين', type: 'photos', content: 'أحياناً كل ما نحتاجه هو لحظة هدوء 💜', mediaUri: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=900', downloaded: false, liked: false, likes: 12, comments: [] },
  { id: 'p2', author: 'سارة المنصور', handle: '@sara_m', timeAgo: 'منذ 4 ساعات', type: 'posts', content: 'نعمل على تحسين تجربة الاستخدام في TANRA لتكون أسرع وأوضح للجميع.', downloaded: false, liked: false, likes: 8, comments: [] },
  { id: 'p3', author: 'خالد الحربي', handle: '@khaled_hrb', timeAgo: 'منذ 6 ساعات', type: 'videos', content: 'لقطات من جولة مسائية على الساحل.', mediaUri: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900', downloaded: false, liked: false, likes: 20, comments: [] },
];

const INITIAL_MESSAGES: Record<string, Message[]> = {
  '1': [
    { id: 'm1', sender: 'them', text: 'هلا بك! كيف أمور التطبيق؟', time: '05:10 ص' },
    { id: 'm2', sender: 'me', text: 'الحمد لله، نطوره خطوة بخطوة.', time: '05:12 ص' },
  ],
  '2': [{ id: 'm3', sender: 'them', text: 'الواجهة الداكنة جميلة جداً.', time: '04:45 ص' }],
};

export function AforaHomeScreen() {
  const [users, setUsers] = useState<Friend[]>(INITIAL_FRIENDS);
  const [posts, setPosts] = useState<Post[]>(INITIAL_POSTS);
  const [tab, setTab] = useState<Tab>('home');
  const [friendTab, setFriendTab] = useState<'friends' | 'requests'>('friends');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | MediaType | 'downloaded'>('all');
  const [draft, setDraft] = useState('');
  const [pickedUri, setPickedUri] = useState<string>();
  const [pickedType, setPickedType] = useState<'photos' | 'videos'>('photos');
  const [preview, setPreview] = useState<Post | null>(null);
  const [selectedFriend, setSelectedFriend] = useState<Friend | null>(null);
  const [chatFriend, setChatFriend] = useState<Friend | null>(null);
  const [messages, setMessages] = useState<Record<string, Message[]>>(INITIAL_MESSAGES);
  const [chatDraft, setChatDraft] = useState('');
  const [commentPostId, setCommentPostId] = useState<string | null>(null);
  const [commentDraft, setCommentDraft] = useState('');
  const [profileName, setProfileName] = useState('فؤاد طه');
  const [profileHandle, setProfileHandle] = useState('@tanra_user');
  const [bio, setBio] = useState('أهلاً بكم في حسابي');
  const [city, setCity] = useState('الرياض');
  const [avatar, setAvatar] = useState('');
  const [editProfile, setEditProfile] = useState(false);
  const [settings, setSettings] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [privateAccount, setPrivateAccount] = useState(false);
  const [callVisible, setCallVisible] = useState(false);
  const [callMode, setCallMode] = useState<'voice' | 'video'>('voice');

  const friends = useMemo(() => users.filter(u => u.status === 'friend'), [users]);
  const requests = useMemo(() => users.filter(u => u.status === 'pending_incoming'), [users]);
  const visibleUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter(u => !q || `${u.name} ${u.handle} ${u.bio}`.toLowerCase().includes(q));
  }, [users, search]);
  const visiblePosts = useMemo(() => posts.filter(p => {
    if (filter === 'all') return true;
    if (filter === 'downloaded') return p.downloaded;
    return p.type === filter;
  }), [posts, filter]);
  const activeMessages = chatFriend ? (messages[chatFriend.id] || []) : [];
  const currentCommentPost = posts.find(p => p.id === commentPostId) || null;

  const pickMedia = async (kind: 'photos' | 'videos') => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('إذن مطلوب', 'اسمح للتطبيق بالوصول إلى الصور والفيديوهات.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: kind === 'videos'
          ? ImagePicker.MediaTypeOptions.Videos
          : ImagePicker.MediaTypeOptions.Images,
        allowsEditing: kind === 'photos',
        quality: 0.85,
      });
      if (!result.canceled && result.assets?.[0]) {
        setPickedUri(result.assets[0].uri);
        setPickedType(kind);
      }
    } catch {
      Alert.alert('تعذر الفتح', 'لم نتمكن من فتح معرض الهاتف.');
    }
  };

  const pickAvatar = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('إذن مطلوب', 'اسمح للتطبيق بالوصول إلى الصور.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true, aspect: [1, 1], quality: 0.85,
      });
      if (!result.canceled && result.assets?.[0]) setAvatar(result.assets[0].uri);
    } catch {
      Alert.alert('خطأ', 'تعذر اختيار الصورة.');
    }
  };

  const publish = () => {
    if (!draft.trim() && !pickedUri) {
      Alert.alert('تنبيه', 'اكتب منشوراً أو اختر صورة أو فيديو أولاً.');
      return;
    }
    const item: Post = {
      id: String(Date.now()), author: profileName, handle: profileHandle,
      timeAgo: 'الآن', type: pickedUri ? pickedType : 'posts',
      content: draft.trim() || (pickedType === 'videos' ? 'فيديو جديد' : 'صورة جديدة'),
      mediaUri: pickedUri, downloaded: false, liked: false, likes: 0, comments: [],
    };
    setPosts(old => [item, ...old]);
    setDraft(''); setPickedUri(undefined); setFilter('all'); setTab('home');
  };

  const toggleLike = (id: string) => setPosts(old => old.map(p =>
    p.id === id ? { ...p, liked: !p.liked, likes: Math.max(0, p.likes + (p.liked ? -1 : 1)) } : p
  ));

  const addComment = () => {
    const value = commentDraft.trim();
    if (!value || !commentPostId) return;
    const comment: Comment = { id: String(Date.now()), author: profileName, text: value };
    setPosts(old => old.map(p => p.id === commentPostId ? { ...p, comments: [...p.comments, comment] } : p));
    setCommentDraft('');
  };

  const sendMessage = () => {
    const value = chatDraft.trim();
    if (!value || !chatFriend) return;
    const msg: Message = { id: String(Date.now()), sender: 'me', text: value, time: 'الآن' };
    setMessages(old => ({ ...old, [chatFriend.id]: [...(old[chatFriend.id] || []), msg] }));
    setChatDraft('');
  };

  const setFriendStatus = (id: string, status: FriendStatus) =>
    setUsers(old => old.map(u => u.id === id ? { ...u, status } : u));

  const openChat = (friend: Friend) => { setChatFriend(friend); setTab('chats'); };
  const downloadPost = (id: string) => {
    setPosts(old => old.map(p => p.id === id ? { ...p, downloaded: true } : p));
    Alert.alert('تم', 'أضيف المنشور إلى قائمة المحفوظات داخل التطبيق. لم يُنزّل الملف إلى معرض الهاتف.');
  };

  const Avatar = ({ uri, label, size = 42 }: { uri?: string; label: string; size?: number }) => (
    uri ? <Image source={{ uri }} style={{ width: size, height: size, borderRadius: size / 2 }} /> :
    <View style={[s.avatar, { width: size, height: size, borderRadius: size / 2 }]}><Text style={s.avatarText}>{label.slice(0, 1)}</Text></View>
  );

  const UserRow = ({ person, mode }: { person: Friend; mode: 'search' | 'friends' | 'requests' }) => (
    <View style={s.userRow}>
      <TouchableOpacity
      onPress={() => { try { localStorage.clear(); } catch (e) {} if (supabase && supabase.auth && supabase.auth.signOut) { supabase.auth.signOut(); } }}
      style={{backgroundColor:"#312E81",padding:14,borderRadius:12,alignItems:"center",marginBottom:10}}
    >
      <Text style={{color:"#E0E7FF",fontSize:15,fontWeight:"bold"}}>فتح بوابة الدخول (تسجيل الخروج)</Text>
    </TouchableOpacity>
  </View>
);
}

export const WexoHomeScreen = AforaHomeScreen;
export default AforaHomeScreen;
