import React, { useMemo, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput,
  SafeAreaView, StatusBar, Modal, Image, Alert, Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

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

export default function WexoHomeScreen() {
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
      <TouchableOpacity style={s.userMain} onPress={() => setSelectedFriend(person)}>
        <Avatar label={person.name} />
        <View style={{ flex: 1 }}>
          <Text style={s.userName}>{person.name}</Text>
          <Text style={s.handle}>{person.handle}</Text>
          <Text style={s.muted} numberOfLines={1}>{person.bio}</Text>
        </View>
      </TouchableOpacity>
      {mode === 'requests' ? <View style={s.rowActions}>
        <TouchableOpacity style={s.greenBtn} onPress={() => setFriendStatus(person.id, 'friend')}><Text style={s.btnText}>قبول</Text></TouchableOpacity>
        <TouchableOpacity style={s.redBtn} onPress={() => setFriendStatus(person.id, 'none')}><Text style={s.btnText}>رفض</Text></TouchableOpacity>
      </View> : mode === 'friends' ?
        <TouchableOpacity style={s.grayBtn} onPress={() => setFriendStatus(person.id, 'none')}><Text style={s.btnText}>إزالة</Text></TouchableOpacity> :
        <TouchableOpacity style={person.status === 'friend' ? s.grayBtn : s.primaryBtn}
          onPress={() => setFriendStatus(person.id, person.status === 'friend' ? 'none' : 'friend')}>
          <Text style={s.btnText}>{person.status === 'friend' ? 'إلغاء' : 'إضافة'}</Text>
        </TouchableOpacity>}
    </View>
  );

  return (
    <SafeAreaView style={s.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0B0914" />
      <View style={s.header}>
        <TouchableOpacity onPress={() => { setFriendTab('requests'); setTab('friends'); }} style={s.headerIcon}>
          <Ionicons name="notifications-outline" size={23} color="#fff" />
          {requests.length > 0 && <View style={s.badge}><Text style={s.badgeText}>{requests.length}</Text></View>}
        </TouchableOpacity>
        <View style={s.brand}><View style={s.brandMark}><Text style={s.brandMarkText}>T</Text></View><Text style={s.brandName}>TANRA</Text></View>
        <TouchableOpacity onPress={() => setTab('profile')}><Avatar uri={avatar} label={profileName} size={32} /></TouchableOpacity>
      </View>

      {tab === 'home' && <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.stories}>
          {['قصتي', 'ليلى', 'محمد', 'سارة', 'أحمد'].map((name, i) =>
            <TouchableOpacity key={name} style={s.story} onPress={() => i === 0 ? pickMedia('photos') : Alert.alert('القصص', `قصة ${name} تجريبية.`)}>
              <View style={s.storyRing}><Avatar uri={i === 0 ? avatar : undefined} label={name} size={54} /></View>
              <Text style={s.muted}>{name}</Text>
            </TouchableOpacity>)}
        </ScrollView>
        <View style={s.card}>
          <View style={s.composeRow}><Avatar uri={avatar} label={profileName} /><TextInput value={draft} onChangeText={setDraft} placeholder="بم تفكر الآن؟" placeholderTextColor="#9CA3AF" style={s.composeInput} multiline /></View>
          {pickedUri ? <View style={s.picked}><Text style={s.muted}>{pickedType === 'videos' ? 'تم اختيار فيديو' : 'تم اختيار صورة'}</Text><TouchableOpacity onPress={() => setPickedUri(undefined)}><Ionicons name="close-circle" color="#F87171" size={20} /></TouchableOpacity></View> : null}
          <View style={s.actions}>
            <TouchableOpacity style={s.action} onPress={() => pickMedia('photos')}><Ionicons name="image-outline" color="#C084FC" size={19} /><Text style={s.muted}>صورة</Text></TouchableOpacity>
            <TouchableOpacity style={s.action} onPress={() => pickMedia('videos')}><Ionicons name="videocam-outline" color="#C084FC" size={19} /><Text style={s.muted}>فيديو</Text></TouchableOpacity>
            <TouchableOpacity style={s.primaryBtn} onPress={publish}><Text style={s.btnText}>نشر</Text></TouchableOpacity>
          </View>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.filters}>
          {([{ key: 'all', label: 'الكل' }, { key: 'posts', label: 'المنشورات' }, { key: 'photos', label: 'الصور' }, { key: 'videos', label: 'الفيديوهات' }, { key: 'downloaded', label: 'المحفوظات' }] as const).map(x =>
            <TouchableOpacity key={x.key} onPress={() => setFilter(x.key)} style={[s.filter, filter === x.key && s.filterOn]}><Text style={s.btnText}>{x.label}</Text></TouchableOpacity>)}
        </ScrollView>
        {visiblePosts.length === 0 ? <Text style={s.empty}>لا توجد منشورات في هذا القسم.</Text> : visiblePosts.map(post =>
          <View key={post.id} style={s.card}>
            <View style={s.postHead}><Avatar label={post.author} /><View style={{ flex: 1 }}><Text style={s.userName}>{post.author}</Text><Text style={s.muted}>{post.timeAgo} • {post.handle}</Text></View><Ionicons name="ellipsis-horizontal" color="#9CA3AF" size={20} /></View>
            <Text style={s.postText}>{post.content}</Text>
            {post.mediaUri ? <TouchableOpacity onPress={() => setPreview(post)}>
              {post.type === 'photos' ? <Image source={{ uri: post.mediaUri }} style={s.postImage} /> :
                <View style={s.videoPlaceholder}><Ionicons name="play-circle" size={48} color="#fff" /><Text style={s.btnText}>اضغط للمعاينة</Text><Text style={s.muted}>المعاينة الحالية صورة؛ تشغيل الفيديو يحتاج إضافة مشغل فيديو</Text></View>}
            </TouchableOpacity> : null}
            <View style={s.postActions}>
              <TouchableOpacity style={s.action} onPress={() => toggleLike(post.id)}><Ionicons name={post.liked ? 'heart' : 'heart-outline'} color={post.liked ? '#F43F5E' : '#E9D5FF'} size={20} /><Text style={s.muted}>{post.likes}</Text></TouchableOpacity>
              <TouchableOpacity style={s.action} onPress={() => { setCommentPostId(post.id); setCommentDraft(''); }}><Ionicons name="chatbubble-outline" color="#E9D5FF" size={19} /><Text style={s.muted}>{post.comments.length} تعليق</Text></TouchableOpacity>
              {post.mediaUri ? <TouchableOpacity style={s.action} onPress={() => downloadPost(post.id)}><Ionicons name="bookmark-outline" color="#E9D5FF" size={19} /><Text style={s.muted}>{post.downloaded ? 'محفوظ' : 'حفظ'}</Text></TouchableOpacity> : null}
            </View>
          </View>)}
      </ScrollView>}

      {tab === 'search' && <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled"><View style={s.card}>
        <Text style={s.sectionTitle}>البحث عن الأصدقاء</Text>
        <TextInput value={search} onChangeText={setSearch} placeholder="ابحث بالاسم أو المعرف..." placeholderTextColor="#9CA3AF" style={s.input} />
        {visibleUsers.map(person => <UserRow key={person.id} person={person} mode="search" />)}
      </View></ScrollView>}

      {tab === 'friends' && <ScrollView contentContainerStyle={s.page}><View style={s.card}>
        <View style={s.tabs}><TouchableOpacity onPress={() => setFriendTab('friends')} style={[s.tabBtn, friendTab === 'friends' && s.tabSelected]}><Text style={s.btnText}>الأصدقاء ({friends.length})</Text></TouchableOpacity><TouchableOpacity onPress={() => setFriendTab('requests')} style={[s.tabBtn, friendTab === 'requests' && s.tabSelected]}><Text style={s.btnText}>الطلبات ({requests.length})</Text></TouchableOpacity></View>
        {(friendTab === 'friends' ? friends : requests).length === 0 ? <Text style={s.empty}>لا توجد عناصر هنا حالياً.</Text> : (friendTab === 'friends' ? friends : requests).map(person => <UserRow key={person.id} person={person} mode={friendTab} />)}
      </View></ScrollView>}

      {tab === 'chats' && <View style={s.flex}>
        {!chatFriend ? <ScrollView contentContainerStyle={s.page}><View style={s.card}><Text style={s.sectionTitle}>المحادثات</Text>
          {friends.map(friend => <TouchableOpacity key={friend.id} style={s.userRow} onPress={() => setChatFriend(friend)}><View style={s.userMain}><Avatar label={friend.name} /><View><Text style={s.userName}>{friend.name}</Text><Text style={s.muted}>اضغط لفتح المحادثة</Text></View></View><Ionicons name="chevron-back" color="#fff" size={18} /></TouchableOpacity>)}
          {friends.length === 0 && <Text style={s.empty}>أضف أصدقاء لبدء محادثة.</Text>}
        </View></ScrollView> : <>
          <View style={s.chatHeader}><TouchableOpacity onPress={() => setChatFriend(null)}><Ionicons name="arrow-forward" size={22} color="#fff" /></TouchableOpacity><Avatar label={chatFriend.name} /><View style={{ flex: 1 }}><Text style={s.userName}>{chatFriend.name}</Text><Text style={s.muted}>محادثة تجريبية محلية</Text></View><TouchableOpacity onPress={() => { setCallMode('voice'); setCallVisible(true); }}><Ionicons name="call" color="#fff" size={20} /></TouchableOpacity><TouchableOpacity onPress={() => { setCallMode('video'); setCallVisible(true); }}><Ionicons name="videocam" color="#fff" size={22} /></TouchableOpacity></View>
          <ScrollView contentContainerStyle={s.messages}>{activeMessages.map(m => <View key={m.id} style={[s.bubble, m.sender === 'me' ? s.mine : s.theirs]}><Text style={s.btnText}>{m.text}</Text><Text style={s.muted}>{m.time}</Text></View>)}</ScrollView>
          <View style={s.chatInput}><TextInput value={chatDraft} onChangeText={setChatDraft} placeholder="اكتب رسالتك..." placeholderTextColor="#9CA3AF" style={[s.input, { flex: 1, marginBottom: 0 }]} /><TouchableOpacity style={s.send} onPress={sendMessage}><Ionicons name="send" color="#fff" size={19} /></TouchableOpacity></View>
        </>}
      </View>}

      {tab === 'profile' && <ScrollView contentContainerStyle={s.page}><View style={s.card}>
        <View style={s.profileTop}><Avatar uri={avatar} label={profileName} size={82} /><Text style={s.profileName}>{profileName}</Text><Text style={s.handle}>{profileHandle}</Text><Text style={s.muted}>{bio}</Text><Text style={s.muted}>المدينة: {city}</Text><Text style={s.muted}>الأصدقاء: {friends.length} • المنشورات: {posts.filter(p => p.author === profileName).length}</Text></View>
        <TouchableOpacity style={s.primaryBtn} onPress={() => setEditProfile(true)}><Text style={s.btnText}>تعديل الملف الشخصي</Text></TouchableOpacity>
        <TouchableOpacity style={s.secondaryBtn} onPress={pickAvatar}><Text style={s.btnText}>تغيير الصورة من الهاتف</Text></TouchableOpacity>
        <TouchableOpacity style={s.secondaryBtn} onPress={() => setSettings(true)}><Text style={s.btnText}>الإعدادات</Text></TouchableOpacity>
      </View></ScrollView>}

      <View style={s.bottomNav}>
        {([{ key: 'home', icon: 'home-outline', label: 'الرئيسية' }, { key: 'search', icon: 'search-outline', label: 'بحث' }, { key: 'friends', icon: 'people-outline', label: 'الأصدقاء' }, { key: 'chats', icon: 'chatbubble-ellipses-outline', label: 'الرسائل' }, { key: 'profile', icon: 'person-outline', label: 'ملفي' }] as const).map(item =>
          <TouchableOpacity key={item.key} style={s.navItem} onPress={() => { setTab(item.key); if (item.key !== 'chats') setChatFriend(null); }}>
            <Ionicons name={item.icon as any} size={21} color={tab === item.key ? '#C084FC' : '#9CA3AF'} />
            <Text style={[s.navLabel, tab === item.key && s.navActive]}>{item.label}</Text>
          </TouchableOpacity>)}
      </View>

      <Modal visible={!!selectedFriend} transparent animationType="slide" onRequestClose={() => setSelectedFriend(null)}>
        <View style={s.overlay}><View style={s.modalCard}>
          <TouchableOpacity style={s.close} onPress={() => setSelectedFriend(null)}><Ionicons name="close" size={23} color="#fff" /></TouchableOpacity>
          <Avatar label={selectedFriend?.name || 'ص'} size={72} />
          <Text style={s.profileName}>{selectedFriend?.name}</Text><Text style={s.handle}>{selectedFriend?.handle}</Text><Text style={s.muted}>{selectedFriend?.bio}</Text>
          {selectedFriend && <View style={s.rowActions}>
            <TouchableOpacity style={s.primaryBtn} onPress={() => { const f = selectedFriend; if (f.status !== 'friend') setFriendStatus(f.id, 'friend'); setSelectedFriend(null); }}><Text style={s.btnText}>{selectedFriend.status === 'friend' ? 'صديق' : 'إضافة صديق'}</Text></TouchableOpacity>
            <TouchableOpacity style={s.secondaryBtn} onPress={() => { const f = selectedFriend; setSelectedFriend(null); openChat(f); }}><Text style={s.btnText}>مراسلة</Text></TouchableOpacity>
          </View>}
        </View></View>
      </Modal>

      <Modal visible={!!commentPostId} transparent animationType="slide" onRequestClose={() => setCommentPostId(null)}>
        <View style={s.overlay}><View style={s.modalCard}>
          <View style={s.modalTitleRow}><Text style={s.sectionTitle}>التعليقات</Text><TouchableOpacity onPress={() => setCommentPostId(null)}><Ionicons name="close" color="#fff" size={22} /></TouchableOpacity></View>
          <ScrollView style={{ maxHeight: 260 }}>{currentCommentPost?.comments.map(c => <View key={c.id} style={s.comment}><Text style={s.userName}>{c.author}</Text><Text style={s.btnText}>{c.text}</Text></View>)}{!currentCommentPost?.comments.length && <Text style={s.empty}>لا توجد تعليقات بعد.</Text>}</ScrollView>
          <TextInput value={commentDraft} onChangeText={setCommentDraft} placeholder="اكتب تعليقك..." placeholderTextColor="#9CA3AF" style={s.input} />
          <TouchableOpacity style={s.primaryBtn} onPress={addComment}><Text style={s.btnText}>إرسال التعليق</Text></TouchableOpacity>
        </View></View>
      </Modal>

      <Modal visible={editProfile} transparent animationType="fade" onRequestClose={() => setEditProfile(false)}>
        <View style={s.overlay}><View style={s.modalCard}><Text style={s.sectionTitle}>تعديل الملف الشخصي</Text>
          <TextInput value={profileName} onChangeText={setProfileName} placeholder="الاسم" placeholderTextColor="#9CA3AF" style={s.input} />
          <TextInput value={profileHandle} onChangeText={setProfileHandle} placeholder="المعرف" placeholderTextColor="#9CA3AF" style={s.input} />
          <TextInput value={bio} onChangeText={setBio} placeholder="النبذة" placeholderTextColor="#9CA3AF" style={s.input} />
          <TextInput value={city} onChangeText={setCity} placeholder="المدينة" placeholderTextColor="#9CA3AF" style={s.input} />
          <TouchableOpacity style={s.primaryBtn} onPress={() => setEditProfile(false)}><Text style={s.btnText}>حفظ</Text></TouchableOpacity>
          <TouchableOpacity style={s.secondaryBtn} onPress={() => setEditProfile(false)}><Text style={s.btnText}>إلغاء</Text></TouchableOpacity>
          <TouchableOpacity style={s.secondaryBtn} onPress={pickAvatar}><Text style={s.btnText}>اختيار صورة</Text></TouchableOpacity>
        </View></View>
      </Modal>

      <Modal visible={settings} transparent animationType="fade" onRequestClose={() => setSettings(false)}>
        <View style={s.overlay}><View style={s.modalCard}><Text style={s.sectionTitle}>الإعدادات</Text>
          {[[ 'الوضع الداكن', darkMode, setDarkMode ], [ 'الإشعارات', notifications, setNotifications ], [ 'الحساب الخاص', privateAccount, setPrivateAccount ]].map(([label, value, setter]: any) =>
            <TouchableOpacity key={label} style={s.settingRow} onPress={() => setter(!value)}><Text style={s.btnText}>{label}</Text><Text style={s.handle}>{value ? 'مفعّل' : 'متوقف'}</Text></TouchableOpacity>)}
          <TouchableOpacity style={s.primaryBtn} onPress={() => setSettings(false)}><Text style={s.btnText}>إغلاق</Text></TouchableOpacity>
        </View></View>
      </Modal>

      <Modal visible={!!preview} transparent animationType="fade" onRequestClose={() => setPreview(null)}>
        <View style={s.overlay}><View style={s.modalCard}><View style={s.modalTitleRow}><Text style={s.sectionTitle}>{preview?.type === 'videos' ? 'معاينة الفيديو' : 'معاينة الصورة'}</Text><TouchableOpacity onPress={() => setPreview(null)}><Ionicons name="close" color="#fff" size={22} /></TouchableOpacity></View>
          {preview?.mediaUri && preview.type === 'photos' ? <Image source={{ uri: preview.mediaUri }} style={s.previewImage} resizeMode="contain" /> : <View style={s.videoPlaceholder}><Ionicons name="play-circle-outline" size={50} color="#fff" /><Text style={s.muted}>يتطلب تشغيل الفيديو إضافة مشغل فيديو متوافق مع إصدار Expo.</Text></View>}
          <Text style={s.btnText}>{preview?.content}</Text>
          <TouchableOpacity style={s.primaryBtn} onPress={() => { if (preview) downloadPost(preview.id); }}><Text style={s.btnText}>حفظ داخل التطبيق</Text></TouchableOpacity>
        </View></View>
      </Modal>

      <Modal visible={callVisible} transparent animationType="fade" onRequestClose={() => setCallVisible(false)}>
        <View style={s.overlay}><View style={s.modalCard}><Ionicons name={callMode === 'voice' ? 'call' : 'videocam'} size={42} color="#C084FC" /><Text style={s.profileName}>{callMode === 'voice' ? 'مكالمة صوتية تجريبية' : 'مكالمة فيديو تجريبية'}</Text><Text style={s.muted}>هذه شاشة شكلية فقط؛ الاتصال الحقيقي يحتاج خدمة اتصالات وخادماً.</Text><TouchableOpacity style={s.redBtn} onPress={() => setCallVisible(false)}><Text style={s.btnText}>إنهاء</Text></TouchableOpacity></View></View>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B0914', paddingTop: Platform.OS === 'android' ? 4 : 0 },
  flex: { flex: 1 }, header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 12, backgroundColor: '#110E1E', borderBottomWidth: 1, borderBottomColor: '#29213F' },
  headerIcon: { padding: 4 }, badge: { position: 'absolute', top: -2, right: -4, backgroundColor: '#EF4444', borderRadius: 9, minWidth: 17, alignItems: 'center' }, badgeText: { color: '#fff', fontSize: 10, fontWeight: '800' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 }, brandMark: { width: 28, height: 28, borderRadius: 8, backgroundColor: '#7C3AED', alignItems: 'center', justifyContent: 'center' }, brandMarkText: { color: '#fff', fontWeight: '900' }, brandName: { color: '#fff', fontWeight: '900', fontSize: 18, letterSpacing: 1 },
  page: { padding: 12, paddingBottom: 24, gap: 12 }, stories: { gap: 14, paddingVertical: 6 }, story: { alignItems: 'center', gap: 5 }, storyRing: { borderWidth: 2, borderColor: '#A855F7', borderRadius: 40, padding: 3 },
  card: { backgroundColor: '#161226', borderRadius: 16, borderWidth: 1, borderColor: '#2A2143', padding: 12, gap: 12 }, avatar: { backgroundColor: '#5B21B6', alignItems: 'center', justifyContent: 'center' }, avatarText: { color: '#fff', fontSize: 17, fontWeight: '800' },
  composeRow: { flexDirection: 'row', alignItems: 'center', gap: 10 }, composeInput: { flex: 1, color: '#fff', textAlign: 'right', minHeight: 42 }, picked: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#21193B', padding: 8, borderRadius: 8 },
  actions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#2A2143', paddingTop: 10 }, action: { flexDirection: 'row', alignItems: 'center', gap: 5, padding: 5 }, primaryBtn: { backgroundColor: '#7C3AED', borderRadius: 9, paddingVertical: 9, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center' }, secondaryBtn: { backgroundColor: '#312747', borderRadius: 9, padding: 10, alignItems: 'center', justifyContent: 'center' }, grayBtn: { backgroundColor: '#4B5563', borderRadius: 8, padding: 8 }, greenBtn: { backgroundColor: '#059669', borderRadius: 8, padding: 8 }, redBtn: { backgroundColor: '#DC2626', borderRadius: 8, padding: 9, alignItems: 'center' }, btnText: { color: '#fff', fontWeight: '700', fontSize: 12 },
  filters: { gap: 8 }, filter: { backgroundColor: '#21193B', borderRadius: 20, paddingVertical: 8, paddingHorizontal: 13 }, filterOn: { backgroundColor: '#7C3AED' },
  postHead: { flexDirection: 'row', alignItems: 'center', gap: 9 }, userName: { color: '#fff', fontWeight: '800', fontSize: 13 }, handle: { color: '#C084FC', fontSize: 11 }, muted: { color: '#9CA3AF', fontSize: 11 }, postText: { color: '#F3F4F6', textAlign: 'right', lineHeight: 22 }, postImage: { width: '100%', height: 210, borderRadius: 12 }, videoPlaceholder: { height: 190, backgroundColor: '#261D40', borderRadius: 12, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 12 }, postActions: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#2A2143', paddingTop: 8, gap: 16 },
  sectionTitle: { color: '#fff', fontSize: 16, fontWeight: '800', textAlign: 'right' }, input: { color: '#fff', backgroundColor: '#0E0B1A', borderWidth: 1, borderColor: '#352A54', borderRadius: 9, padding: 10, textAlign: 'right', marginBottom: 8 }, userRow: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#1D1733', padding: 9, borderRadius: 11, marginTop: 8 }, userMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 9 }, rowActions: { flexDirection: 'row', gap: 5 }, tabs: { flexDirection: 'row', gap: 8 }, tabBtn: { flex: 1, padding: 9, borderRadius: 9, backgroundColor: '#21193B', alignItems: 'center' }, tabSelected: { backgroundColor: '#7C3AED' }, empty: { color: '#9CA3AF', textAlign: 'center', padding: 18 },
  bottomNav: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', backgroundColor: '#110E1E', borderTopWidth: 1, borderTopColor: '#29213F', paddingVertical: 8 }, navItem: { alignItems: 'center', gap: 3, minWidth: 55 }, navLabel: { color: '#9CA3AF', fontSize: 10 }, navActive: { color: '#C084FC', fontWeight: '800' },
  chatHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#161226', padding: 12 }, messages: { padding: 12, gap: 9, flexGrow: 1 }, bubble: { maxWidth: '80%', padding: 10, borderRadius: 13, gap: 4 }, mine: { alignSelf: 'flex-start', backgroundColor: '#6D28D9' }, theirs: { alignSelf: 'flex-end', backgroundColor: '#29213F' }, chatInput: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 9, backgroundColor: '#161226' }, send: { backgroundColor: '#7C3AED', width: 42, height: 42, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  profileTop: { alignItems: 'center', gap: 7, padding: 10 }, profileName: { color: '#fff', fontSize: 18, fontWeight: '900' }, overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.82)', justifyContent: 'center', padding: 15 }, modalCard: { backgroundColor: '#161226', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#352A54', gap: 10, maxHeight: '85%' }, close: { alignSelf: 'flex-end' }, modalTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, comment: { backgroundColor: '#21193B', padding: 9, borderRadius: 8, marginVertical: 4 }, settingRow: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#21193B', padding: 12, borderRadius: 9 }, previewImage: { width: '100%', height: 260, backgroundColor: '#0B0914', borderRadius: 10 },
});
