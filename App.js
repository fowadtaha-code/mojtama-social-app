import React, { useState, useMemo } from 'react';
import LiveStudioModal from './LiveStudioModal';
import { SafeAreaView, ScrollView, View, Text, TextInput, TouchableOpacity, StyleSheet, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const STORIES = [
  { id: '1', name: 'أحمد', letter: 'أ', status: 'متصل الآن' },
  { id: '2', name: 'سارة', letter: 'س', status: 'محتوى جديد' },
  { id: '3', name: 'محمد', letter: 'م', status: 'نشط' },
  { id: '4', name: 'ليلى', letter: 'ل', status: 'حالة صوتية' },
  { id: '5', name: 'فؤاد', letter: 'ف', status: 'متصل' },
];

const INIT_POSTS = [
  { id: '1', author: 'أحمد الشمري', handle: '@ahmed_shg', avatar: 'أ', type: 'image', text: 'أحياناً كل ما نحتاجه هو لحظة هدوء. 💜', likes: 24, views: '370', liked: false, saved: false, comments: [{ id: 'c1', user: 'سارة', text: 'لقطة مريحة جداً!' }] },
  { id: '2', author: 'سارة المنصور', handle: '@sara_m', avatar: 'س', type: 'video', text: 'مقتطف سريع من تجربة واجهة TANRA الجديدة.', likes: 54, views: '1.1K', liked: true, saved: true, comments: [{ id: 'c2', user: 'أحمد', text: 'الواجهة سلسة وسريعة.' }] },
  { id: '3', author: 'فؤاد', handle: '@fooow2', avatar: 'ف', type: 'post', text: 'الشاي أم القهوة؟ شاركوني رأيكم اليوم.', likes: 19, views: '215', liked: false, saved: false, comments: [] },
];

export default function App() {
  const [profileModal, setProfileModal] = useState(null);
  const [followedUsers, setFollowedUsers] = useState({});
  const [tab, setTab] = useState('home');
  const [filter, setFilter] = useState('all');
  const [posts, setPosts] = useState(INIT_POSTS);
  const [text, setText] = useState('');
  const [mediaType, setMediaType] = useState('post');
  const [q, setQ] = useState('');
  const [friends, setFriends] = useState([
    { id: 'f1', name: 'أحمد الشمري', handle: '@ahmed_shg', follow: true },
    { id: 'f2', name: 'سارة المنصور', handle: '@sara_m', follow: true },
    { id: 'f3', name: 'محمد العتيبي', handle: '@m_otaibi', follow: false },
  ]);

  const [openedChatFriend, setOpenedChatFriend] = useState(null);
  const [chats, setChats] = useState({
    'أحمد الشمري': [{ id: 'm1', sender: 'أحمد الشمري', body: 'التحديث الجديد ممتاز!', time: 'الآن' }],
    'سارة المنصور': [{ id: 'm2', sender: 'سارة المنصور', body: 'وصلتني الفكرة الجديدة.', time: '12 د' }],
    'محمد العتيبي': [{ id: 'm3', sender: 'محمد العتيبي', body: 'أهلاً بك، متى نلتقي؟', time: '30 د' }],
  });
  const [msgInput, setMsgInput] = useState('');
  const [callState, setCallState] = useState(null);
  const [muted, setMuted] = useState(false);

  const [commentPostId, setCommentPostId] = useState(null);
  const [commentInput, setCommentInput] = useState('');

  const [loggedIn, setLoggedIn] = useState(true);
  const [authMode, setAuthMode] = useState('login');
  const [emailInput, setEmailInput] = useState('fuad@tanra.app');
  const [passInput, setPassInput] = useState('123456');
  const [authBanner, setAuthBanner] = useState('');

  const [name, setName] = useState('فؤاد');
  const [handle, setHandle] = useState('@fooow2');
  const [bio, setBio] = useState('أهلاً بك في ملفي على TANRA • محتوى اجتماعي وتقني.');
  const [pTab, setPTab] = useState('grid');
  const [editOpen, setEditOpen] = useState(false);
  const [dName, setDName] = useState('فؤاد');
  const [dBio, setDBio] = useState('أهلاً بك في ملفي على TANRA • محتوى اجتماعي وتقني.');
  const [story, setStory] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [noteModal, setNoteModal] = useState(null);
  const [liveModal, setLiveModal] = useState(null);
  const [liveMsg, setLiveMsg] = useState('');
  const [liveTitleInput, setLiveTitleInput] = useState('');
  const [liveMode, setLiveMode] = useState('camera');
  const [liveCamFront, setLiveCamFront] = useState(true);
  const [liveBeauty, setLiveBeauty] = useState(true);
  const [liveEffects, setLiveEffects] = useState(false);
  const [liveStarted, setLiveStarted] = useState(false);
  const [liveChatList, setLiveChatList] = useState(['مرحباً بالجميع في بث TANRA المباشر!', 'أهلاً وسهلاً 👋']);
  const [liveNotice, setLiveNotice] = useState('تابع التقدم واحصل على تجربة البث الكاملة');
  const [liveComments, setLiveComments] = useState([
    { id: 'c1', user: 'سارة', text: 'بث رائع جداً!' },
    { id: 'c2', user: 'خالد', text: 'أهلاً بالجميع في TANRA' },
  ]);
  const [viewedUser, setViewedUser] = useState(null);

<View style={[s.card, s.mb10]}>
  <View style={[s.rowBetween, s.mb10]}>
          <TouchableOpacity style={s.chip} onPress={function () { handleFriendStoriesPress(0); }}>
      <Text style={s.capW}>بدء بث</Text>
    </TouchableOpacity>
    <View style={s.row}>
      <Text style={s.boldW}>البث المباشر</Text>
      <Ionicons name="radio-outline" size={18} color="#ef4444" />
    </View>
  </View>
  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
    {TANRA_LIVES.map((lv) => (
      <TouchableOpacity key={lv.id} style={[s.card, { width: 150, marginRight: 8, padding: 10 }]} onPress={() => { setLiveModal(lv); setLiveMsg(''); }}>
        <View style={[s.rowBetween, s.mb10]}>
          <Text style={[s.muted, { color: '#f87171' }]}>{lv.viewers} مشاهد</Text>
          <Text style={[s.capW, { backgroundColor: '#dc2626', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 }]}>{lv.tag}</Text>
        </View>
        <Text style={[s.boldW, s.mb10]} numberOfLines={1}>{lv.host}</Text>
        <Text style={s.muted} numberOfLines={2}>{lv.title}</Text>
      </TouchableOpacity>
    ))}
  </ScrollView>
</View>
  const savedList = useMemo(() => posts.filter((p) => p.saved), [posts]);
  const shownPosts = useMemo(() => {
    if (filter === 'saved') return savedList;
    if (filter === 'all') return posts;
    return posts.filter((p) => p.type === filter);
  }, [posts, filter, savedList]);

  const activeCommentPost = useMemo(
    () => posts.find((p) => p.id === commentPostId) || null,
    [posts, commentPostId]
  );

  const requireAuth = (action) => {
    if (!loggedIn) {
      setAuthBanner('سجّل دخولك أولاً لتفعيل هذه الميزة.');
      setTab('auth');
      return false;
    }
    action();
    return true;
  };

  const handleAuthSubmit = () => {
    if (!emailInput.trim() || !passInput.trim()) {
      setAuthBanner('أدخل البريد وكلمة المرور.');
      return;
    }
    const cleanUser = emailInput.trim().split('@')[0] || 'tanra_user';
    if (authMode === 'signup') {
      setName(cleanUser);
      setHandle(`@${cleanUser.replace(/[^a-zA-Z0-9_]/g, '') || 'tanra'}`);
    }
    setLoggedIn(true);
    setAuthBanner('');
    setTab('home');
  };

  const addPost = () =>
    requireAuth(() => {
      if (!text.trim()) return;
      setPosts([
        { id: String(Date.now()), author: name, handle, avatar: name[0] || 'T', type: mediaType, text: text.trim(), likes: 1, views: '1', liked: true, saved: false, comments: [] },
        ...posts,
      ]);
      setText('');
      setMediaType('post');
    });

  const toggleLike = (id) =>
    requireAuth(() =>
      setPosts(posts.map((p) => (p.id === id ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 } : p)))
    );

  const toggleSave = (id) =>
    requireAuth(() =>
      setPosts(posts.map((p) => (p.id === id ? { ...p, saved: !p.saved } : p)))
    );

  const addComment = () =>
    requireAuth(() => {
      const cText = commentInput.trim();
      if (!cText || !commentPostId) return;
      setPosts(
        posts.map((p) =>
          p.id === commentPostId
            ? { ...p, comments: [...(p.comments || []), { id: String(Date.now()), user: name, text: cText }] }
            : p
        )
      );
      setCommentInput('');
    });

  const toggleFollow = (id) =>
    requireAuth(() =>
      setFriends(friends.map((f) => (f.id === id ? { ...f, follow: !f.follow } : f)))
    );

  const openFriendChat = (friendName) => {
    setOpenedChatFriend(friendName);
    setTab('msgs');
  };

  const sendMsg = () =>
    requireAuth(() => {
      if (!msgInput.trim() || !openedChatFriend) return;
      const prevList = chats[openedChatFriend] || [];
      setChats({
        ...chats,
        [openedChatFriend]: [
          ...prevList,
          { id: String(Date.now()), sender: name, body: msgInput.trim(), time: 'الآن' },
        ],
      });
      setMsgInput('');
    });

  const startCall = (type) =>
    requireAuth(() => {
      if (!openedChatFriend) return;
      setMuted(false);
      setCallState({ type, target: openedChatFriend });
    });

  const card = (p) => (
    <View key={p.id} style={s.card}>
      <View style={s.rowBetween}>
        <View style={s.row}><View style={s.miniAv}><Text style={s.boldW}>{p.avatar}</Text></View><View><TouchableOpacity onPress={() => openPersonProfile(p.author, setViewedUser, typeof posts !== 'undefined' ? posts : [])}><TouchableOpacity onPress={() => openPersonProfile(p.author, setViewedUser, typeof posts !== 'undefined' ? posts : [])}><Text style={s.boldW}>{p.author}</Text></TouchableOpacity></TouchableOpacity><Text style={s.muted}>{p.handle}</Text></View></View>
        <Ionicons name="ellipsis-horizontal" size={18} color="#a1a1aa" />
      </View>
      <Text style={s.bodyTxt}>{p.text}</Text>
      {p.type !== 'post' && <TouchableOpacity style={s.media} onPress={function () { handleFriendVideoPress({ title: (p && p.text) || 'مقتطف سريع من تجربة واجهة TANRA الجديدة', friendName: (p && p.author) || 'سارة المنصور', handle: (p && p.handle) || '@sara_m' }); }}><Ionicons name={p.type === 'video' ? 'play-circle' : 'image'} size={28} color="#e9d5ff" /><Text style={s.mediaTxt}>{p.type === 'video' ? 'فيديو' : 'صورة'}</Text></TouchableOpacity>}
      <View style={s.footRow}>
        <TouchableOpacity onPress={() => toggleSave(p.id)}><Ionicons name={p.saved ? 'bookmark' : 'bookmark-outline'} size={18} color={p.saved ? '#a855f7' : '#a1a1aa'} /></TouchableOpacity>
        <View style={s.row}>
          <TouchableOpacity style={s.row} onPress={() => setCommentPostId(p.id)}>
            <Ionicons name="chatbubble-outline" size={18} color="#a1a1aa" />
            <Text style={s.muted}>{(p.comments || []).length}</Text>
          </TouchableOpacity>
          <Text style={s.muted}>{p.views}</Text>
          <TouchableOpacity style={s.row} onPress={() => toggleLike(p.id)}>
            <Ionicons name={p.liked ? 'heart' : 'heart-outline'} size={18} color={p.liked ? '#a855f7' : '#a1a1aa'} />
            <Text style={s.muted}>{p.likes}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const profileGrid = pTab === 'saved' ? savedList : pTab === 'likes' ? posts.filter((p) => p.liked) : pTab === 'private' ? [] : posts;
  const currentThread = openedChatFriend ? chats[openedChatFriend] || [] : [];

  
  function handleOpenUserProfile(authorName, handleText) {
    const cleanName = String(authorName || 'مستخدم TANRA').trim();
    const cleanHandle = String(handleText || '').trim();
    const baseFollowers = cleanName.includes('سارة') ? 1480 : cleanName.includes('أحمد') ? 920 : 540;
    const baseFollowing = cleanName.includes('سارة') ? 215 : cleanName.includes('أحمد') ? 180 : 120;
    const isFollowed = !!followedUsers[cleanName];
    setProfileModal({
      name: cleanName,
      handle: cleanHandle,
      followers: baseFollowers + (isFollowed ? 1 : 0),
      following: baseFollowing,
      followersList: ['فؤاد @foocow2', 'خالد @khaled_t', 'نورة @noura_k'],
      followingList: ['TANRA الرسمي @tanra_app', 'سارة المنصور @sara_m', 'أحمد الشمري @ahmed_shg'],
    });
  }

  
  var tanraFriendStories = [
    { id: 'fs1', friendName: 'سارة المنصور', handle: '@sara_m', uploadedLabel: 'حمّلها الصديق سارة المنصور', time: 'منذ 10 دقائق', text: 'مقتطف فيديو وحالة جديدة حمّلتها سارة على TANRA ✨' },
    { id: 'fs2', friendName: 'أحمد الشمري', handle: '@ahmed_shg', uploadedLabel: 'حمّلها الصديق أحمد الشمري', time: 'منذ 25 دقيقة', text: 'لقطة مصورة حمّلها أحمد لأصدقائه في TANRA 🌿' },
    { id: 'fs3', friendName: 'فؤاد', handle: '@foocow2', uploadedLabel: 'حمّلها الصديق فؤاد', time: 'منذ 40 دقيقة', text: 'مشاركة سريعة حمّلها فؤاد مع الأصدقاء 🔥' },
  ];

  function handleFriendVideoPress(info) {
    var d = info || {};
    setVideoPlayerModal({
      title: d.title || 'فيديو حمّله أحد الأصدقاء',
      friendName: d.friendName || 'سارة المنصور',
      handle: d.handle || '@sara_m',
      uploadedByFriendText: 'حمّله الصديق: ' + (d.friendName || 'سارة المنصور'),
      playing: true,
    });
  }

  function handleFriendStoriesPress(startIdx) {
    var idx = typeof startIdx === 'number' ? startIdx : 0;
    setStoryIndex(idx);
    setStoriesModal(tanraFriendStories);
  }

  return (
    <SafeAreaView style={s.root}>
      <View style={s.frame}>
        <ScrollView style={s.flex1} contentContainerStyle={s.pad} showsVerticalScrollIndicator={false}>
          {tab === 'auth' && (
            <View style={s.card}>
              <Text style={s.h1}>{authMode === 'login' ? 'تسجيل الدخول إلى TANRA' : 'إنشاء حساب جديد'}</Text>
              {!!authBanner && <Text style={[s.capW, s.purp, s.mb10]}>{authBanner}</Text>}
              <View style={[s.row, s.mb10]}>
                <TouchableOpacity style={[s.pill, authMode === 'login' && s.pillOn]} onPress={() => setAuthMode('login')}><Text style={authMode === 'login' ? s.boldW : s.muted}>دخول</Text></TouchableOpacity>
                <TouchableOpacity style={[s.pill, authMode === 'signup' && s.pillOn]} onPress={() => setAuthMode('signup')}><Text style={authMode === 'signup' ? s.boldW : s.muted}>حساب جديد</Text></TouchableOpacity>
              </View>
              <TextInput style={[s.input, s.mb10]} value={emailInput} onChangeText={setEmailInput} placeholder="البريد الإلكتروني" placeholderTextColor="#71717a" />
              <TextInput style={[s.input, s.mb10]} value={passInput} onChangeText={setPassInput} placeholder="كلمة المرور" placeholderTextColor="#71717a" secureTextEntry />
              <TouchableOpacity style={s.pubBtn} onPress={handleAuthSubmit}><Text style={s.boldW}>{authMode === 'login' ? 'تأكيد الدخول' : 'إنشاء وتفعيل الحساب'}</Text></TouchableOpacity>
            </View>
          )}
          {tab === 'home' && (
            <>
              <View style={s.rowBetween}>
                <TouchableOpacity style={s.iconBtn} onPress={() => { setOpenedChatFriend(null); setTab('msgs'); }}><Ionicons name="notifications-outline" size={19} color="#fff" /></TouchableOpacity>
                <View style={s.row}><Text style={s.brand}>TANRA</Text><View style={s.badge}><Text style={s.boldW}>T</Text></View></View>
                <TouchableOpacity style={s.dot} onPress={() => setTab(loggedIn ? 'profile' : 'auth')}><Text style={s.boldW}>{loggedIn ? name[0] : 'د'}</Text></TouchableOpacity>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.my10}>
                {STORIES.map((st) => (
                  <TouchableOpacity key={st.id} style={s.story} onPress={() => setStory(st)}>
                    <View style={s.ring}><Text style={s.boldW}>{st.letter}</Text></View>
                    <TouchableOpacity onPress={() => openPersonProfile(st.name, setViewedUser, typeof posts !== 'undefined' ? posts : [])}><Text style={s.cap}>{st.name}</Text></TouchableOpacity>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <View style={s.card}>
                <View style={s.row}><View style={s.miniAv}><Text style={s.boldW}>{name[0]}</Text></View><TextInput style={s.input} placeholder="بم تفكر الآن؟" placeholderTextColor="#71717a" value={text} onChangeText={setText} /></View>
                <View style={[s.rowBetween, s.mt8]}>
                              <TouchableOpacity style={[s.chip, { backgroundColor: '#dc2626', marginRight: 6 }]} onPress={() => { setLiveModal({ host: (typeof name !== 'undefined' && name) ? name : 'أنا', title: 'بث مباشر جديد على TANRA', viewers: '1', isOwn: true }); setLiveMsg(''); }}>
              <Text style={s.capW}>بث مباشر</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.pubBtn} onPress={addPost}><Text style={s.boldW}>نشر</Text></TouchableOpacity>
                  <View style={s.row}><TouchableOpacity style={[s.chip, mediaType === 'video' && s.chipOn]} onPress={() => setMediaType(mediaType === 'video' ? 'post' : 'video')}><Text style={s.capW} onPress={function () { handleFriendVideoPress({ title: 'فيديو من الأصدقاء', friendName: 'سارة المنصور', handle: '@sara_m' }); }}>فيديو</Text></TouchableOpacity><TouchableOpacity style={[s.chip, mediaType === 'image' && s.chipOn]} onPress={() => setMediaType(mediaType === 'image' ? 'post' : 'image')}><Text style={s.capW}>صورة</Text></TouchableOpacity></View>
                </View>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.my10}>
                {[['all', 'الكل'], ['post', 'المنشورات'], ['image', 'الصور'], ['video', 'الفيديوهات'], ['saved', 'المحفوظات']].map(([k, l]) => (
                  <TouchableOpacity key={k} style={[s.pill, filter === k && s.pillOn]} onPress={() => setFilter(k)}><Text style={filter === k ? s.boldW : s.muted}>{l}</Text></TouchableOpacity>
                ))}
              </ScrollView>
              {shownPosts.map(card)}
            </>
          )}
          {tab === 'search' && (
            <>
              <Text style={s.h1}>بحث</Text>
              <TextInput style={[s.input, s.mb10]} placeholder="ابحث في المنشورات..." placeholderTextColor="#71717a" value={q} onChangeText={setQ} />
              {q.trim().length > 0 && Array.isArray(friends) && friends.filter(function (f) { var s = q.trim().toLowerCase(); return (((f && (f.name || f.title)) || '').toLowerCase().includes(s)) || (((f && f.handle) || '').toLowerCase().includes(s)); }).length > 0 && (<View style={{ marginBottom: 12, gap: 8 }}><Text style={{ color: '#a855f7', fontWeight: '700' }}>نتائج الأصدقاء</Text>{friends.filter(function (f) { var s = q.trim().toLowerCase(); return (((f && (f.name || f.title)) || '').toLowerCase().includes(s)) || (((f && f.handle) || '').toLowerCase().includes(s)); }).map(function (f, i) { var fname = (f && (f.name || f.title)) || 'صديق'; var fhandle = (f && f.handle) || ''; return (<TouchableOpacity key={(f && f.id) || ('fr_' + i)} onPress={function () { if (typeof handleOpenUserProfile === 'function') { handleOpenUserProfile(fname, fhandle); } else if (typeof openPersonProfile === 'function') { openPersonProfile(fname, setViewedUser, posts); } }} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#16161c', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#2c2c38' }}><View><Text style={{ color: '#ffffff', fontWeight: '700' }}>{fname}</Text>{!!fhandle && <Text style={{ color: '#a1a1aa', fontSize: 12 }}>{fhandle}</Text>}</View><Text style={{ color: '#a855f7', fontSize: 12 }}>الملف</Text></TouchableOpacity>); })}</View>)}
      {posts.filter((p) => !q.trim() || p.text.includes(q.trim()) || p.author.includes(q.trim())).map(card)}
            </>
          )}
          {tab === 'friends' && (
            <>
              <Text style={s.h1}>الأصدقاء</Text>
              {friends.map((f) => (
                <View key={f.id} style={[s.card, s.rowBetween]}>
                  <View><TouchableOpacity onPress={() => openPersonProfile(f.name, setViewedUser, typeof posts !== 'undefined' ? posts : [])}><Text style={s.boldW}>{f.name}</Text></TouchableOpacity><Text style={s.muted}>{f.handle}</Text></View>
                  <View style={s.row}>
                    <TouchableOpacity style={s.chip} onPress={() => openFriendChat(f.name)}><Text style={s.capW}>دردشة</Text></TouchableOpacity>
                    <TouchableOpacity style={[s.pubBtn, f.follow && s.grayBtn]} onPress={() => toggleFollow(f.id)}><Text style={s.boldW}>{f.follow ? 'متابَع' : 'متابعة'}</Text></TouchableOpacity>
                  </View>
                </View>
              ))}
            </>
          )}
          {tab === 'msgs' && !openedChatFriend && (
            <>
              <Text style={s.h1}>الرسائل والدردشات</Text>
              {friends.map((f) => {
                const list = chats[f.name] || [];
                const last = list[list.length - 1];
                return (
                  <TouchableOpacity key={f.id} style={[s.card, s.rowBetween]} onPress={() => setOpenedChatFriend(f.name)}>
                    <View style={s.row}>
                      <View style={s.miniAv}><TouchableOpacity onPress={() => openPersonProfile(f.name[0], setViewedUser, typeof posts !== 'undefined' ? posts : [])}><Text style={s.boldW}>{f.name[0]}</Text></TouchableOpacity></View>
                      <View>
                        <TouchableOpacity onPress={() => openPersonProfile(f.name, setViewedUser, typeof posts !== 'undefined' ? posts : [])}><Text style={s.boldW}>{f.name}</Text></TouchableOpacity>
                        <Text style={s.muted}>{last ? last.body : 'اضغط لبدء الدردشة'}</Text>
                      </View>
                    </View>
                    <Text style={s.muted}>{last ? last.time : ''}</Text>
                  </TouchableOpacity>
                );
              })}
            </>
          )}
          {tab === 'msgs' && !!openedChatFriend && (
            <>
              <View style={[s.rowBetween, s.mb10]}>
                <View style={s.row}>
                  <TouchableOpacity style={s.iconBtn} onPress={() => startCall('video')}><Ionicons name="videocam" size={18} color="#fff" /></TouchableOpacity>
                  <TouchableOpacity style={s.iconBtn} onPress={() => startCall('voice')}><Ionicons name="call" size={18} color="#fff" /></TouchableOpacity>
                </View>
                <Text style={s.h1}>{openedChatFriend}</Text>
                <TouchableOpacity style={s.chip} onPress={() => setOpenedChatFriend(null)}><Text style={s.capW}>رجوع</Text></TouchableOpacity>
              </View>
              {currentThread.map((m) => (
                <View key={m.id} style={s.card}>
                  <View style={s.rowBetween}><TouchableOpacity onPress={() => openPersonProfile(m.sender, setViewedUser, typeof posts !== 'undefined' ? posts : [])}><Text style={s.boldW}>{m.sender}</Text></TouchableOpacity><Text style={s.muted}>{m.time}</Text></View>
                  <Text style={s.bodyTxt}>{m.body}</Text>
                </View>
              ))}
              <View style={[s.row, s.mt8]}>
                <TextInput style={s.input} placeholder={`اكتب رسالة إلى ${openedChatFriend}...`} placeholderTextColor="#71717a" value={msgInput} onChangeText={setMsgInput} />
                <TouchableOpacity style={s.pubBtn} onPress={sendMsg}><Text style={s.boldW}>إرسال</Text></TouchableOpacity>
              </View>
            </>
          )}
          {tab === 'profile' && (
            <>
              <View style={s.rowBetween}>
                <TouchableOpacity style={s.iconBtn} onPress={() => setMenuOpen(true)}><Ionicons name="menu" size={20} color="#fff" /></TouchableOpacity>
                <View style={s.row}>
                  <TouchableOpacity style={s.chip} onPress={() => { if (loggedIn) { setLoggedIn(false); setTab('auth'); } else { setTab('auth'); } }}><Text style={s.capW}>{loggedIn ? 'خروج' : 'دخول'}</Text></TouchableOpacity>
                  <TouchableOpacity style={s.iconBtn} onPress={() => { setOpenedChatFriend(null); setTab('msgs'); }}><Ionicons name="chatbubble-ellipses-outline" size={18} color="#fff" /></TouchableOpacity>
                </View>
              </View>
              <View style={s.center}>
                <View style={s.bigRing}><Text style={s.bigLet}>{name[0]}</Text><TouchableOpacity style={s.plus} onPress={() => setTab('home')}><Ionicons name="add" size={15} color="#fff" /></TouchableOpacity></View>
                <View style={[s.row, s.mt8]}><TouchableOpacity style={s.iconBtn} onPress={() => requireAuth(() => { setDName(name); setDBio(bio); setEditOpen(true); })}><Ionicons name="pencil" size={14} color="#fff" /></TouchableOpacity><Text style={s.pName}>{name}</Text></View>
                <Text style={s.muted}>{handle}</Text>
                <View style={s.stats}>
                  <View style={s.center}><Text style={s.statN}>{28 + posts.filter((p) => p.liked).length}</Text><Text style={s.cap}>الإعجابات</Text></View>
                  <View style={s.center}><Text style={s.statN}>324</Text><Text style={s.cap}>متابعين</Text></View>
                  <View style={s.center}><Text style={s.statN}>{56 + friends.filter((f) => f.follow).length}</Text><Text style={s.cap}>أتابعه</Text></View>
                </View>
                <TouchableOpacity style={s.bioBox} onPress={() => requireAuth(() => { setDName(name); setDBio(bio); setEditOpen(true); })}><Text style={s.capW}>{bio}</Text></TouchableOpacity>
              </View>
              <View style={s.subTabs}>
                {[['private', 'lock-closed-outline'], ['likes', 'heart-outline'], ['saved', 'bookmark-outline'], ['grid', 'grid-outline']].map(([k, ic]) => (
                  <TouchableOpacity key={k} style={[s.subTab, pTab === k && s.subTabOn]} onPress={() => setPTab(k)}><Ionicons name={ic} size={19} color={pTab === k ? '#a855f7' : '#a1a1aa'} /></TouchableOpacity>
                ))}
              </View>
              <View style={s.grid}>
                {profileGrid.map((item) => (<TouchableOpacity key={item.id} style={s.tile} onPress={function () { handleFriendVideoPress({ title: (item && item.text) || 'منشور وفيديو صديق', friendName: 'سارة المنصور', handle: '@sara_m' }); }}><Text style={s.capW} numberOfLines={3}>{item.text}</Text><Text style={s.muted}>▶ {item.views}</Text></TouchableOpacity>))}
              </View>
            </>
          )}
        </ScrollView>
        <View style={s.nav}>
          {[['profile', 'person', 'ملفي'], ['msgs', 'chatbubble', 'الرسائل'], ['friends', 'people', 'الأصدقاء'], ['search', 'search', 'بحث'], ['home', 'home', 'الرئيسية']].map(([k, ic, lbl]) => (
            <TouchableOpacity key={k} style={s.navItem} onPress={() => { if (k === 'msgs') setOpenedChatFriend(null); setTab(k); }}><Ionicons name={tab === k ? ic : `${ic}-outline`} size={20} color={tab === k ? '#a855f7' : '#a1a1aa'} /><Text style={[s.cap, tab === k && s.purp]}>{lbl}</Text></TouchableOpacity>
          ))}
        </View>
      </View>

      <Modal visible={!!commentPostId} transparent animationType="fade">
        <View style={s.backdrop}>
          <View style={s.modal}>
            <Text style={s.h1}>التعليقات ({(activeCommentPost?.comments || []).length})</Text>
            <ScrollView style={{ maxHeight: 180, marginBottom: 10 }}>
              {(activeCommentPost?.comments || []).map((c) => (
                <View key={c.id} style={[s.card, { marginBottom: 6, padding: 8 }]}>
                  <TouchableOpacity onPress={() => openPersonProfile(c.user, setViewedUser, typeof posts !== 'undefined' ? posts : [])}><Text style={s.boldW}>{c.user}</Text></TouchableOpacity>
                  <Text style={s.capW}>{c.text}</Text>
                </View>
              ))}
            </ScrollView>
            <View style={[s.row, s.mb10]}>
              <TextInput style={s.input} value={commentInput} onChangeText={setCommentInput} placeholder="اكتب تعليقك..." placeholderTextColor="#71717a" />
              <TouchableOpacity style={s.pubBtn} onPress={addComment}><Text style={s.boldW}>إرسال</Text></TouchableOpacity>
            </View>
            <TouchableOpacity style={[s.pubBtn, s.grayBtn]} onPress={() => setCommentPostId(null)}><Text style={s.boldW}>إغلاق</Text></TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={!!callState} transparent animationType="fade">
        <View style={s.backdrop}>
          <View style={[s.modal, s.center]}>
            <View style={s.bigRing}>
              <Ionicons name={callState?.type === 'video' ? 'videocam' : 'call'} size={30} color="#a855f7" />
            </View>
            <Text style={[s.h1, s.mt8]}>{callState?.target}</Text>
            <Text style={[s.muted, s.mb10]}>{callState?.type === 'video' ? 'مكالمة فيديو جارية...' : 'مكالمة صوتية جارية...'}</Text>
            <View style={s.row}>
              <TouchableOpacity style={[s.pubBtn, muted ? s.pillOn : s.grayBtn]} onPress={() => setMuted(!muted)}>
                <Text style={s.boldW}>{muted ? 'إلغاء الكتم' : 'كتم الصوت'}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.pubBtn} onPress={() => setCallState(null)}>
                <Text style={s.boldW}>إنهاء المكالمة</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={editOpen} transparent animationType="fade"><View style={s.backdrop}><View style={s.modal}><Text style={s.h1}>تعديل الملف</Text><TextInput style={[s.input, s.mb10]} value={dName} onChangeText={setDName} placeholder="الاسم" placeholderTextColor="#71717a" /><TextInput style={[s.input, s.mb10]} value={dBio} onChangeText={setDBio} placeholder="السيرة الذاتية" placeholderTextColor="#71717a" /><View style={s.row}><TouchableOpacity style={[s.pubBtn, s.grayBtn]} onPress={() => setEditOpen(false)}><Text style={s.boldW}>إلغاء</Text></TouchableOpacity><TouchableOpacity style={s.pubBtn} onPress={() => { if (dName.trim()) setName(dName.trim()); setBio(dBio.trim()); setEditOpen(false); }}><Text style={s.boldW}>حفظ</Text></TouchableOpacity></View></View></View></Modal>
      <Modal visible={!!story} transparent animationType="fade"><View style={s.backdrop}><View style={s.modal}><TouchableOpacity onPress={() => openPersonProfile(story?.name, setViewedUser, typeof posts !== 'undefined' ? posts : [])}><Text style={s.h1}>{story?.name}</Text></TouchableOpacity><Text style={[s.bodyTxt, s.mb10]}>{story?.status}</Text><TouchableOpacity style={s.pubBtn} onPress={() => setStory(null)}><Text style={s.boldW}>إغلاق</Text></TouchableOpacity></View></View></Modal>
          <Modal visible={menuOpen} transparent animationType="slide"><View style={s.backdrop}><View style={[s.modal,{maxHeight:'85%'}]}><View style={[s.rowBetween,s.mb10]}><TouchableOpacity style={s.chip} onPress={()=>setMenuOpen(false)}><Text style={s.capW}>إغلاق</Text></TouchableOpacity><Text style={s.h1}>قائمة الملف الشخصي</Text></View><ScrollView showsVerticalScrollIndicator={false}>{TANRA_MENU.map((sec,i)=>(<View key={i} style={s.mb10}>{!!sec.title&&<Text style={[s.muted,s.mb10]}>{sec.title}</Text>}{sec.items.map(it=>(<TouchableOpacity key={it.id} style={[s.card,s.rowBetween,{marginBottom:6,padding:10}]} onPress={()=>{if(it.openSet){setMenuOpen(false);setSettingsOpen(true);}else{setNoteModal({t:it.label,d:it.info});}}}><Ionicons name="chevron-back" size={16} color="#a1a1aa"/><View style={s.row}><Text style={s.boldW}>{it.label}</Text><Ionicons name={it.icon} size={18} color="#a855f7"/></View></TouchableOpacity>))}</View>))}</ScrollView></View></View></Modal>
      <Modal visible={settingsOpen} transparent animationType="slide"><View style={s.backdrop}><View style={[s.modal,{maxHeight:'88%'}]}><View style={[s.rowBetween,s.mb10]}><TouchableOpacity style={s.chip} onPress={()=>{setSettingsOpen(false);setMenuOpen(true);}}><Text style={s.capW}>رجوع</Text></TouchableOpacity><Text style={s.h1}>الإعدادات والخصوصية</Text></View><ScrollView showsVerticalScrollIndicator={false}>{TANRA_SETTINGS.map((sec,i)=>(<View key={i} style={s.mb10}>{!!sec.title&&<Text style={[s.muted,s.mb10]}>{sec.title}</Text>}{sec.items.map(it=>(<TouchableOpacity key={it.id} style={[s.card,s.rowBetween,{marginBottom:6,padding:10}]} onPress={()=>{if(it.act==='lo'){setSettingsOpen(false);setLoggedIn(false);setTab('auth');}else if(it.act==='sw'){setSettingsOpen(false);setAuthMode('login');setTab('auth');}else{setNoteModal({t:it.label,d:it.info});}}}><Ionicons name="chevron-back" size={16} color="#a1a1aa"/><View style={s.row}><Text style={s.boldW}>{it.label}</Text><Ionicons name={it.icon} size={18} color="#a855f7"/></View></TouchableOpacity>))}</View>))}</ScrollView></View></View></Modal>
      <Modal visible={!!noteModal} transparent animationType="fade"><View style={s.backdrop}><View style={s.modal}><Text style={s.h1}>{noteModal?.t}</Text><Text style={[s.bodyTxt,s.mb10]}>{noteModal?.d}</Text><TouchableOpacity style={s.pubBtn} onPress={()=>setNoteModal(null)}><Text style={s.boldW}>حسناً</Text></TouchableOpacity></View></View></Modal>
<LiveStudioModal liveModal={liveModal} onClose={() => setLiveModal(null)} />
      <Modal visible={!!viewedUser} transparent animationType="slide"><View style={s.backdrop}><View style={[s.modal,{maxHeight:'85%'}]}><View style={[s.rowBetween,s.mb10]}><TouchableOpacity style={s.chip} onPress={()=>setViewedUser(null)}><Text style={s.capW}>إغلاق</Text></TouchableOpacity><Text style={s.h1}>ملف الشخص</Text></View><View style={[s.row,s.mb10]}><View style={[s.bigRing,{justifyContent:'center',alignItems:'center',marginRight:10}]}><Text style={s.bigLet}>{(viewedUser?.name||'م').slice(0,1)}</Text></View><View style={{flex:1}}><Text style={s.pName}>{viewedUser?.name}</Text><Text style={s.muted}>{viewedUser?.bio}</Text></View></View><View style={[s.stats,s.mb10]}><View style={{alignItems:'center'}}><Text style={s.statN}>{viewedUser?.postsCount}</Text><Text style={s.muted}>منشورات</Text></View><View style={{alignItems:'center'}}><Text style={s.statN}>{viewedUser?.followers}</Text><Text style={s.muted}>متابعون</Text></View><View style={{alignItems:'center'}}><Text style={s.statN}>{viewedUser?.following}</Text><Text style={s.muted}>يتابع</Text></View></View><View style={s.row}><TouchableOpacity style={[s.pubBtn,{flex:1,marginRight:8}]} onPress={()=>{setNoteModal({t:'متابعة',d:'تمت متابعة '+(viewedUser?.name||'هذا الحساب')+' بنجاح.'});}}><Text style={s.boldW}>متابعة</Text></TouchableOpacity><TouchableOpacity style={[s.chip,{flex:1,alignItems:'center'}]} onPress={()=>{const target=viewedUser?.name;setViewedUser(null);if(target){setOpenedChatFriend(target);setTab('msgs');}}}><Text style={s.capW}>مراسلة</Text></TouchableOpacity></View></View></View></Modal>
    
      {profileModal && (
        <Modal
          visible={!!profileModal}
          transparent={true}
          animationType="slide"
          onRequestClose={function () { setProfileModal(null); }}
        >
          <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.78)', justifyContent: 'center', padding: 16 }}>
            <View style={{ backgroundColor: '#16161c', borderRadius: 20, padding: 18, borderWidth: 1, borderColor: '#2c2c38', gap: 14 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <TouchableOpacity
                  onPress={function () { setProfileModal(null); }}
                  style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: '#262630', alignItems: 'center', justifyContent: 'center' }}
                >
                  <Ionicons name="close" size={18} color="#ffffff" />
                </TouchableOpacity>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={{ color: '#ffffff', fontSize: 17, fontWeight: '800' }}>{profileModal.name}</Text>
                  {!!profileModal.handle && (
                    <Text style={{ color: '#a1a1aa', fontSize: 12 }}>{profileModal.handle}</Text>
                  )}
                </View>
              </View>

              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1, backgroundColor: '#202029', borderRadius: 14, padding: 12, alignItems: 'center' }}>
                  <Text style={{ color: '#ffffff', fontSize: 16, fontWeight: '800' }}>{profileModal.followers}</Text>
                  <Text style={{ color: '#a1a1aa', fontSize: 12, marginTop: 2 }}>يتابعه (المتابعون)</Text>
                </View>
                <View style={{ flex: 1, backgroundColor: '#202029', borderRadius: 14, padding: 12, alignItems: 'center' }}>
                  <Text style={{ color: '#ffffff', fontSize: 16, fontWeight: '800' }}>{profileModal.following}</Text>
                  <Text style={{ color: '#a1a1aa', fontSize: 12, marginTop: 2 }}>من يتابع هو</Text>
                </View>
              </View>

              <TouchableOpacity
                onPress={function () {
                  const key = profileModal.name;
                  const nextVal = !followedUsers[key];
                  setFollowedUsers(function (prev) {
                    return Object.assign({}, prev, { [key]: nextVal });
                  });
                  setProfileModal(function (cur) {
                    if (!cur) return null;
                    return Object.assign({}, cur, {
                      followers: cur.followers + (nextVal ? 1 : -1),
                    });
                  });
                }}
                style={{
                  backgroundColor: followedUsers[profileModal.name] ? '#27272a' : '#7c3aed',
                  paddingVertical: 11,
                  borderRadius: 12,
                  alignItems: 'center',
                }}
              >
                <Text style={{ color: '#ffffff', fontWeight: '800', fontSize: 14 }}>
                  {followedUsers[profileModal.name] ? 'يتابع (إلغاء المتابعة)' : 'متابعة'}
                </Text>
              </TouchableOpacity>

              <View style={{ backgroundColor: '#1d1d24', borderRadius: 12, padding: 10, gap: 4 }}>
                <Text style={{ color: '#c4b5fd', fontSize: 12, fontWeight: '700', textAlign: 'right' }}>
                  أبرز من يتابعه:
                </Text>
                <Text style={{ color: '#d4d4d8', fontSize: 12, textAlign: 'right' }}>
                  {profileModal.followersList.join(' • ')}
                </Text>
                <Text style={{ color: '#f9a8d4', fontSize: 12, fontWeight: '700', textAlign: 'right', marginTop: 6 }}>
                  أبرز من يتابع هو:
                </Text>
                <Text style={{ color: '#d4d4d8', fontSize: 12, textAlign: 'right' }}>
                  {profileModal.followingList.join(' • ')}
                </Text>
              </View>
            </View>
          </View>
        </Modal>
      )}
</SafeAreaView>
  );
}

const TANRA_MENU = [
  { title: 'الأصول', items: [{ id: 'm_wallet', label: 'الرصيد', icon: 'wallet-outline', info: 'رصيد المحفظة الحالي: 0.00 ر.س' }] },
  { title: 'الأدوات الشخصية', items: [
    { id: 'm_act', label: 'مركز الأنشطة', icon: 'time-outline', info: 'سجل تفاعلاتك ونشاطك على TANRA.' },
    { id: 'm_off', label: 'فيديوهات دون اتصال بالإنترنت', icon: 'cloud-download-outline', info: 'إدارة الفيديوهات المحفوظة للمشاهدة بدون إنترنت.' },
    { id: 'm_qr', label: 'رمز QR لديك', icon: 'qr-code-outline', info: 'رمز QR الخاص بحسابك للمشاركة السريعة.' },
  ]},
  { title: 'أدوات الإبداع والأعمال', items: [
    { id: 'm_st', label: 'TANRA Studio', icon: 'stats-chart-outline', info: 'أدوات التحليل وإدارة المحتوى.' },
    { id: 'm_pr', label: 'الترويج', icon: 'flame-outline', info: 'تعزيز وصول منشوراتك.' },
  ]},
  { title: '', items: [{ id: 'm_set', label: 'الإعدادات والخصوصية', icon: 'settings-outline', openSet: true }] },
];

const TANRA_SETTINGS = [
  { title: '', items: [
    { id: 's_cp', label: 'تفضيلات المحتوى', icon: 'videocam-outline', info: 'تخصيص اهتمامات المحتوى.' },
    { id: 's_st', label: 'الوقت والرفاهية', icon: 'hourglass-outline', info: 'إدارة وقت استخدام التطبيق.' },
    { id: 's_fp', label: 'ربط الحسابات للعائلة', icon: 'home-outline', info: 'إعدادات الربط العائلي.' },
  ]},
  { title: 'الحساب', items: [
    { id: 's_ac', label: 'الحساب', icon: 'person-outline', info: 'بيانات الحساب والبريد والهاتف.' },
    { id: 's_pr', label: 'الخصوصية', icon: 'lock-closed-outline', info: 'التحكم في الخصوصية.' },
    { id: 's_se', label: 'الأمان والأذونات', icon: 'shield-checkmark-outline', info: 'إدارة الأمان والأذونات.' },
    { id: 's_sh', label: 'مشاركة الملف الشخصي', icon: 'share-social-outline', info: 'مشاركة رابط الملف الشخصي.' },
  ]},
  { title: 'المحتوى والعرض', items: [
    { id: 's_no', label: 'الإشعارات', icon: 'notifications-outline', info: 'إعدادات الإشعارات.' },
    { id: 's_lv', label: 'LIVE', icon: 'tv-outline', info: 'إعدادات البث المباشر.' },
    { id: 's_mu', label: 'موسيقى', icon: 'musical-notes-outline', info: 'إعدادات الصوت والموسيقى.' },
    { id: 's_in', label: 'صندوق الوارد والمراسلة', icon: 'chatbox-ellipses-outline', info: 'إعدادات المراسلة وصندوق الوارد.' },
    { id: 's_ax', label: 'صلاحية الوصول', icon: 'accessibility-outline', info: 'خيارات تسهيل الوصول.' },
  ]},
  { title: 'ذاكرة التخزين المؤقت والبيانات', items: [
    { id: 's_of', label: 'فيديوهات دون اتصال بالإنترنت', icon: 'cloud-download-outline', info: 'إدارة تنزيلات الأوفلاين.' },
    { id: 's_fr', label: 'تحرير المساحة', icon: 'trash-outline', info: 'مسح الملفات المؤقتة.' },
    { id: 's_ds', label: 'توفير البيانات', icon: 'leaf-outline', info: 'تقليل استهلاك البيانات.' },
    { id: 's_wp', label: 'الخلفية', icon: 'image-outline', info: 'تخصيص الخلفية.' },
  ]},
  { title: 'الدعم وحول التطبيق', items: [
    { id: 's_hp', label: 'مركز المساعدة', icon: 'headset-outline', info: 'الدعم والمساعدة.' },
    { id: 's_pc', label: 'مركز الخصوصية', icon: 'lock-closed-outline', info: 'سياسة الخصوصية.' },
    { id: 's_tm', label: 'الشروط والسياسات', icon: 'information-circle-outline', info: 'الشروط والسياسات.' },
  ]},
  { title: 'تسجيل الدخول', items: [
    { id: 's_sw', label: 'تبديل الحساب', icon: 'swap-horizontal-outline', act: 'sw' },
    { id: 's_lo', label: 'تسجيل الخروج', icon: 'log-out-outline', act: 'lo' },
  ]},
];


const TANRA_LIVES = [
  { id: 'l1', host: 'فؤاد', title: 'دردشة تقنية ومباشر TANRA', viewers: '148', tag: 'مباشر' },
  { id: 'l2', host: 'سارة', title: 'جولة سريعة وأسئلة المجتمع', viewers: '92', tag: 'مباشر' },
  { id: 'l3', host: 'خالد', title: 'مشاركة أفكار ومشاريع جديدة', viewers: '64', tag: 'مباشر' },
];

function openPersonProfile(personName, setViewedUser, posts) {
  const cleanName = (personName || 'مستخدم TANRA').trim();
  const userPosts = Array.isArray(posts)
    ? posts.filter((p) => (p.author || p.name || p.user) === cleanName)
    : [];
  setViewedUser({
    name: cleanName,
    bio: 'عضو في مجتمع TANRA • يتفاعل ويشارك اللحظات',
    postsCount: userPosts.length > 0 ? userPosts.length : 3,
    followers: '1.2K',
    following: '184',
    posts: userPosts,
  });
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0e0e10' },
  frame: { flex: 1, width: '100%', maxWidth: 480, alignSelf: 'center', backgroundColor: '#0e0e10' },
  flex1: { flex: 1 }, pad: { padding: 12, paddingBottom: 24 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  center: { alignItems: 'center' }, my10: { marginVertical: 10 }, mt8: { marginTop: 8 }, mb10: { marginBottom: 10 },
  iconBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: '#18181b', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#27272a' },
  brand: { color: '#fff', fontSize: 18, fontWeight: '800' },
  badge: { backgroundColor: '#7c3aed', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 },
  dot: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#7c3aed', alignItems: 'center', justifyContent: 'center' },
  story: { alignItems: 'center', marginRight: 12, width: 54 },
  ring: { width: 50, height: 50, borderRadius: 25, borderWidth: 2, borderColor: '#7c3aed', backgroundColor: '#18181b', alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  card: { backgroundColor: '#18181b', borderRadius: 14, padding: 12, borderWidth: 1, borderColor: '#27272a', marginBottom: 10 },
  miniAv: { width: 34, height: 34, borderRadius: 17, backgroundColor: '#7c3aed', alignItems: 'center', justifyContent: 'center' },
  input: { flex: 1, backgroundColor: '#0e0e10', color: '#fff', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: '#27272a', textAlign: 'right' },
  pubBtn: { backgroundColor: '#7c3aed', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 8, alignItems: 'center' },
  grayBtn: { backgroundColor: '#27272a' },
  chip: { backgroundColor: '#27272a', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  chipOn: { backgroundColor: '#5b21b6' },
  pill: { backgroundColor: '#18181b', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, marginRight: 8, borderWidth: 1, borderColor: '#27272a' },
  pillOn: { backgroundColor: '#7c3aed', borderColor: '#7c3aed' },
  bodyTxt: { color: '#e4e4e7', fontSize: 13, lineHeight: 20, marginVertical: 8, textAlign: 'right' },
  media: { height: 100, borderRadius: 10, backgroundColor: '#2e1065', alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  mediaTxt: { color: '#f3e8ff', fontSize: 12, marginTop: 4 },
  footRow: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: '#27272a', paddingTop: 8 },
  h1: { color: '#fff', fontSize: 18, fontWeight: '800', marginBottom: 10, textAlign: 'right' },
  bigRing: { width: 84, height: 84, borderRadius: 42, borderWidth: 2.5, borderColor: '#7c3aed', backgroundColor: '#18181b', alignItems: 'center', justifyContent: 'center', position: 'relative' },
  bigLet: { color: '#fff', fontSize: 28, fontWeight: '800' },
  plus: { position: 'absolute', bottom: 0, right: 0, width: 24, height: 24, borderRadius: 12, backgroundColor: '#7c3aed', alignItems: 'center', justifyContent: 'center' },
  pName: { color: '#fff', fontSize: 18, fontWeight: '800' },
  stats: { flexDirection: 'row', justifyContent: 'space-around', width: '100%', backgroundColor: '#18181b', padding: 12, borderRadius: 14, borderWidth: 1, borderColor: '#27272a', marginVertical: 10 },
  statN: { color: '#fff', fontSize: 16, fontWeight: '800' },
  bioBox: { backgroundColor: '#18181b', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: '#27272a' },
  subTabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#27272a', marginBottom: 10 },
  subTab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  subTabOn: { borderBottomColor: '#7c3aed' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 },
  tile: { width: '31.5%', minHeight: 105, backgroundColor: '#18181b', borderRadius: 10, padding: 8, justifyContent: 'space-between', borderWidth: 1, borderColor: '#27272a' },
  nav: { flexDirection: 'row', backgroundColor: '#18181b', borderTopWidth: 1, borderTopColor: '#27272a', paddingVertical: 8 },
  navItem: { flex: 1, alignItems: 'center', gap: 2 },
  cap: { color: '#a1a1aa', fontSize: 10 }, capW: { color: '#e4e4e7', fontSize: 12, textAlign: 'right' },
  muted: { color: '#a1a1aa', fontSize: 11 }, boldW: { color: '#fff', fontSize: 12, fontWeight: '700' }, purp: { color: '#a855f7', fontWeight: '700' },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'center', padding: 18 },
  modal: { backgroundColor: '#18181b', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#3f3f46' },
}
      
);
