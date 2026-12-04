import React, { useState, useEffect } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function LiveStudioModal(props) {
  const liveModal = props.liveModal;
  const onClose = props.onClose;

  const [liveTitleInput, setLiveTitleInput] = useState('');
  const [liveMode, setLiveMode] = useState('camera');
  const [liveCamFront, setLiveCamFront] = useState(true);
  const [liveBeauty, setLiveBeauty] = useState(true);
  const [liveEffects, setLiveEffects] = useState(false);
  const [liveStarted, setLiveStarted] = useState(false);
  const [liveMsg, setLiveMsg] = useState('');
  const [liveNotice, setLiveNotice] = useState('تابع التقدم واحصل على تجربة البث الكاملة');
  const [liveChatList, setLiveChatList] = useState([
    'مرحباً بالجميع في بث TANRA المباشر!',
    'أهلاً وسهلاً 👋',
  ]);

  useEffect(function () {
    if (liveModal) {
      setLiveTitleInput(liveModal.title || '');
      setLiveStarted(false);
    }
  }, [liveModal]);

  function appendLog(t) {
    setLiveChatList(function (p) {
      return p.slice(-19).concat([t]);
    });
  }

  function handleToggleLive() {
    var next = !liveStarted;
    setLiveStarted(next);
    var title = (liveTitleInput || (liveModal && liveModal.title) || 'بث مباشر على TANRA').trim();
    appendLog(next ? ('🔴 بدأ البث: ' + title) : '⏹ تم إنهاء البث المباشر');
  }

  function handleSend() {
    var t = (liveMsg || '').trim();
    if (!t) return;
    appendLog(t);
    setLiveMsg('');
  }

  function handleClose() {
    setLiveStarted(false);
    setLiveMsg('');
    if (onClose) onClose();
  }

  var topTools = [
    {
      k: 'flip',
      lbl: 'قلب',
      ic: 'sync-outline',
      on: liveCamFront,
      act: function () {
        var n = !liveCamFront;
        setLiveCamFront(n);
        appendLog(n ? 'الكاميرا الأمامية مفعّلة' : 'الكاميرا الخلفية مفعّلة');
      },
    },
    {
      k: 'beauty',
      lbl: 'تجميل',
      ic: 'sparkles-outline',
      on: liveBeauty,
      act: function () {
        var n = !liveBeauty;
        setLiveBeauty(n);
        appendLog(n ? 'تم تفعيل التجميل' : 'تم إيقاف التجميل');
      },
    },
    {
      k: 'fx',
      lbl: 'المؤثرات',
      ic: 'color-wand-outline',
      on: liveEffects,
      act: function () {
        var n = !liveEffects;
        setLiveEffects(n);
        appendLog(n ? 'تم تفعيل المؤثرات' : 'تم إيقاف المؤثرات');
      },
    },
    {
      k: 'set',
      lbl: 'الإعدادات',
      ic: 'settings-outline',
      on: false,
      act: function () {
        appendLog('تم تحديث إعدادات البث');
      },
    },
  ];

  var bottomTools = [
    {
      k: 'srv',
      lbl: 'Service+',
      ic: 'headset-outline',
      act: function () {
        appendLog('دعم البث المباشر متاح');
      },
    },
    {
      k: 'fan',
      lbl: 'مجتمع المعجبين',
      ic: 'heart-outline',
      act: function () {
        appendLog('تم فتح مجتمع المعجبين');
      },
    },
    {
      k: 'int',
      lbl: 'التفاعل',
      ic: 'chatbubbles-outline',
      act: function () {
        appendLog('تم تفعيل التفاعل المباشر');
      },
    },
    {
      k: 'shr',
      lbl: 'مشاركة',
      ic: 'share-social-outline',
      act: function () {
        appendLog('تم تجهيز رابط البث للمشاركة');
      },
    },
  ];

  return (
    <Modal
      visible={!!liveModal}
      transparent={true}
      animationType="slide"
      onRequestClose={handleClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.topBar}>
            <TouchableOpacity style={styles.circleBtn} onPress={handleClose}>
              <Ionicons name="close" size={20} color="#ffffff" />
            </TouchableOpacity>
            <View style={styles.rewardBadge}>
              <Ionicons name="cash-outline" size={14} color="#fbbf24" />
              <Text style={styles.rewardText}>مكافآت البث المتزايدة</Text>
            </View>
            <TouchableOpacity
              style={styles.circleBtn}
              onPress={function () {
                setLiveMode(function (m) {
                  return m === 'camera' ? 'game' : 'camera';
                });
              }}
            >
              <Ionicons
                name={liveMode === 'camera' ? 'videocam-outline' : 'game-controller-outline'}
                size={18}
                color="#ffffff"
              />
            </TouchableOpacity>
          </View>

          {!!liveNotice && (
            <View style={styles.noticeBox}>
              <TouchableOpacity
                onPress={function () {
                  setLiveNotice('');
                }}
              >
                <Ionicons name="close" size={16} color="#a1a1aa" />
              </TouchableOpacity>
              <Text style={styles.noticeText} numberOfLines={1}>
                {liveNotice}
              </Text>
              <Ionicons name="paper-plane-outline" size={16} color="#fb7185" />
            </View>
          )}

          <View style={styles.toolsGrid}>
            {topTools.map(function (t) {
              return (
                <TouchableOpacity
                  key={t.k}
                  style={[styles.toolItem, t.on ? styles.toolItemActive : null]}
                  onPress={t.act}
                >
                  <Ionicons name={t.ic} size={20} color={t.on ? '#fb7185' : '#ffffff'} />
                  <Text style={[styles.toolLabel, t.on ? styles.toolLabelActive : null]}>
                    {t.lbl}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.toolsGrid}>
            {bottomTools.map(function (t) {
              return (
                <TouchableOpacity key={t.k} style={styles.toolItem} onPress={t.act}>
                  <Ionicons name={t.ic} size={20} color="#ffffff" />
                  <Text style={styles.toolLabel} numberOfLines={1}>
                    {t.lbl}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.titleCard}>
            <Text style={styles.fieldLabel}>عنوان البث المباشر</Text>
            <TextInput
              style={styles.input}
              value={liveTitleInput}
              onChangeText={setLiveTitleInput}
              placeholder="اكتب عنوان البث المباشر..."
              placeholderTextColor="#71717a"
            />
          </View>

          <TouchableOpacity
            style={[styles.startBtn, liveStarted ? styles.startBtnLive : null]}
            onPress={handleToggleLive}
          >
            <Text style={styles.startBtnText}>
              {liveStarted ? 'البث جارٍ (إيقاف)' : 'بدء LIVE'}
            </Text>
          </TouchableOpacity>

          <View style={styles.modeRow}>
            <TouchableOpacity
              style={[styles.modeChip, liveMode === 'camera' ? styles.modeChipActive : null]}
              onPress={function () {
                setLiveMode('camera');
              }}
            >
              <Text style={[styles.modeText, liveMode === 'camera' ? styles.modeTextActive : null]}>
                الكاميرا الخاصة بالجهاز
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modeChip, liveMode === 'game' ? styles.modeChipActive : null]}
              onPress={function () {
                setLiveMode('game');
              }}
            >
              <Text style={[styles.modeText, liveMode === 'game' ? styles.modeTextActive : null]}>
                ألعاب الهاتف المحمول
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.chatBox} nestedScrollEnabled={true}>
            {liveChatList.slice(-4).map(function (m, i) {
              return (
                <Text key={String(i)} style={styles.chatItem}>
                  {m}
                </Text>
              );
            })}
          </ScrollView>

          <View style={styles.chatInputRow}>
            <TextInput
              style={[styles.input, styles.chatInput]}
              value={liveMsg}
              onChangeText={setLiveMsg}
              placeholder="أرسل رسالة في البث..."
              placeholderTextColor="#71717a"
              onSubmitEditing={handleSend}
            />
            <TouchableOpacity style={styles.sendBtn} onPress={handleSend}>
              <Text style={styles.sendBtnText}>إرسال</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

var styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.78)',
    justifyContent: 'flex-end',
    padding: 12,
  },
  sheet: {
    backgroundColor: '#141418',
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: '#27272a',
    gap: 10,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  circleBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#27272a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rewardBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#27272a',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  rewardText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    backgroundColor: '#1f1f24',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
  },
  noticeText: {
    flex: 1,
    color: '#e4e4e7',
    fontSize: 12,
    textAlign: 'right',
  },
  toolsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  toolItem: {
    flex: 1,
    backgroundColor: '#222228',
    borderRadius: 12,
    paddingVertical: 9,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  toolItemActive: {
    backgroundColor: '#3b1824',
    borderWidth: 1,
    borderColor: '#f43f5e',
  },
  toolLabel: {
    color: '#d4d4d8',
    fontSize: 11,
  },
  toolLabelActive: {
    color: '#fda4af',
    fontWeight: '700',
  },
  titleCard: {
    backgroundColor: '#1c1c22',
    borderRadius: 12,
    padding: 10,
    gap: 6,
  },
  fieldLabel: {
    color: '#a1a1aa',
    fontSize: 12,
    textAlign: 'right',
  },
  input: {
    backgroundColor: '#0e0e12',
    color: '#ffffff',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    borderWidth: 1,
    borderColor: '#27272a',
  },
  startBtn: {
    backgroundColor: '#f43f5e',
    paddingVertical: 13,
    borderRadius: 999,
    alignItems: 'center',
  },
  startBtnLive: {
    backgroundColor: '#16a34a',
  },
  startBtnText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
  },
  modeRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
  },
  modeChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#222228',
  },
  modeChipActive: {
    backgroundColor: '#312e81',
  },
  modeText: {
    color: '#a1a1aa',
    fontSize: 12,
  },
  modeTextActive: {
    color: '#ffffff',
    fontWeight: '700',
  },
  chatBox: {
    maxHeight: 82,
    backgroundColor: '#18181d',
    borderRadius: 10,
    padding: 8,
  },
  chatItem: {
    color: '#d4d4d8',
    fontSize: 12,
    marginBottom: 3,
    textAlign: 'right',
  },
  chatInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chatInput: {
    flex: 1,
  },
  sendBtn: {
    backgroundColor: '#7c3aed',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  sendBtnText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 13,
  },
});
