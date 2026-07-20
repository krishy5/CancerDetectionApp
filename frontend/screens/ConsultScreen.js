import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Animated, TextInput, KeyboardAvoidingView, Platform, Alert, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';

const DOCTORS = [
  { id: 1, name: 'Dr. Sarah Smith', specialty: 'Dermatologist', initials: 'SS', color: ['#1565C0', '#42A5F5'], exp: '12 yrs', rating: '4.9' },
  { id: 2, name: 'Dr. James Wilson', specialty: 'Oncologist', initials: 'JW', color: ['#6A1B9A', '#AB47BC'], exp: '8 yrs', rating: '4.8' },
  { id: 3, name: 'Dr. Emily Chen', specialty: 'Skin Surgeon', initials: 'EC', color: ['#00695C', '#26A69A'], exp: '15 yrs', rating: '4.9' },
];

export default function ConsultScreen({ navigation }) {
  const { isPro, upgradeToPro, darkMode, history } = useApp();
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [showReportPicker, setShowReportPicker] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scrollRef = useRef(null);

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
  }, [isPro, selectedDoc]);

  const bg = darkMode ? '#070C15' : '#F4F7FC';
  const cardBg = darkMode ? 'rgba(255,255,255,0.04)' : '#fff';
  const textColor = darkMode ? '#fff' : '#0F2646';
  const subColor = darkMode ? 'rgba(255,255,255,0.5)' : '#607D8B';

  const handlePurchase = () => {
    Alert.alert('DermAI Pro', 'Unlock unlimited doctor consultations for ₹799/month?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Subscribe Now', onPress: () => { upgradeToPro(); Alert.alert('Welcome to Pro! 🎉', 'You now have access to all doctor consultations.'); } },
    ]);
  };

  const selectDoctor = (doc) => {
    setSelectedDoc(doc);
    setMessages([{ id: 1, text: `Hello! I'm ${doc.name}. How can I help you today? Feel free to share any skin concerns or AI reports.`, isDoc: true }]);
  };

  const startVideoCall = () => {
    Alert.alert('Video Call', `Starting secure video connection with ${selectedDoc.name}...`);
  };

  const sendMessage = (text, isReport) => {
    const msg = text || input.trim();
    if (!msg) return;
    setInput('');
    setMessages(p => [...p, { id: Date.now(), text: msg, isDoc: false, isReport }]);
    setTimeout(() => {
      const replies = isReport
        ? [`I've received your AI report. Let me review the findings carefully. Based on what I see, I'd recommend scheduling an in-person examination.`]
        : [
          `Thank you for sharing that. Could you describe how long you've noticed this?`,
          `I understand your concern. Based on what you're describing, I'd suggest keeping the area clean and monitoring for changes.`,
          `That's helpful information. Have you noticed any changes in size, color, or shape recently?`,
        ];
      const reply = replies[Math.floor(Math.random() * replies.length)];
      setMessages(p => [...p, { id: Date.now() + 1, text: reply, isDoc: true }]);
    }, 1500);
  };

  const sendReport = (item) => {
    setShowReportPicker(false);
    const reportText = `📋 AI Scan Report\n━━━━━━━━━━━━━━━━━\nDiagnosis: ${item.disease}\nConfidence: ${item.confidence}%\nRisk Level: ${item.riskLevel || 'Unknown'}\nDate: ${item.date}`;
    sendMessage(reportText, true);
  };

  // PAYWALL
  if (!isPro) {
    return (
      <View style={[styles.container, { backgroundColor: bg }]}>
        <LinearGradient colors={['#0A1628', '#103F78']} style={styles.paywallHeader}>
          <View style={styles.paywallCircle} />
          <View style={styles.diamondWrap}>
            <LinearGradient colors={['#FFA726', '#E65100']} style={styles.diamondIcon}>
              <Ionicons name="diamond" size={40} color="#fff" />
            </LinearGradient>
          </View>
          <Text style={styles.paywallTitle}>DermAI Pro</Text>
          <Text style={styles.paywallSub}>Expert dermatologist consultations at your fingertips</Text>
        </LinearGradient>

        <ScrollView contentContainerStyle={styles.paywallScroll}>
          <Animated.View style={{ opacity: fadeAnim }}>
            {[
              { icon: 'chatbubbles', title: 'Unlimited Chat', desc: 'Message certified dermatologists 24/7', color: '#42A5F5' },
              { icon: 'videocam', title: 'Video Consultations', desc: 'Face-to-face appointments from home', color: '#66BB6A' },
              { icon: 'document-text', title: 'Share AI Reports', desc: 'Send your scan results directly to doctors', color: '#AB47BC' },
              { icon: 'shield-checkmark', title: 'Priority Support', desc: 'Get responses within 30 minutes', color: '#FFA726' },
            ].map((b, i) => (
              <View key={i} style={[styles.benefitCard, { backgroundColor: cardBg }]}>
                <View style={[styles.benefitIcon, { backgroundColor: b.color + '18' }]}>
                  <Ionicons name={b.icon} size={22} color={b.color} />
                </View>
                <View style={styles.benefitTextWrap}>
                  <Text style={[styles.benefitTitle, { color: textColor }]}>{b.title}</Text>
                  <Text style={[styles.benefitSub, { color: subColor }]}>{b.desc}</Text>
                </View>
              </View>
            ))}

            <TouchableOpacity style={styles.purchaseBtn} onPress={handlePurchase}>
              <LinearGradient colors={['#E65100', '#FFA726']} style={styles.purchaseGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
                <Ionicons name="diamond" size={20} color="#fff" style={{ marginRight: 10 }} />
                <Text style={styles.purchaseBtnText}>Upgrade to Pro — ₹799/mo</Text>
              </LinearGradient>
            </TouchableOpacity>
            <Text style={[styles.trialText, { color: subColor }]}>7-day free trial • Cancel anytime</Text>
          </Animated.View>
        </ScrollView>
      </View>
    );
  }

  // DOCTOR SELECTION
  if (!selectedDoc) {
    return (
      <View style={[styles.container, { backgroundColor: bg }]}>
        <LinearGradient colors={['#0A1628', '#103F78']} style={styles.docHeader}>
          <Text style={styles.docHeaderTitle}>Consult a Doctor</Text>
          <Text style={styles.docHeaderSub}>Choose a specialist for your consultation</Text>
        </LinearGradient>

        <ScrollView contentContainerStyle={styles.docScroll}>
          <Animated.View style={{ opacity: fadeAnim }}>
            {DOCTORS.map((doc) => (
              <TouchableOpacity key={doc.id} style={[styles.docCard, { backgroundColor: cardBg }]} onPress={() => selectDoctor(doc)} activeOpacity={0.85}>
                <LinearGradient colors={doc.color} style={styles.docAvatar}>
                  <Text style={styles.docAvatarText}>{doc.initials}</Text>
                </LinearGradient>
                <View style={styles.docInfo}>
                  <Text style={[styles.docName, { color: textColor }]}>{doc.name}</Text>
                  <Text style={[styles.docSpecialty, { color: subColor }]}>{doc.specialty} • {doc.exp} exp</Text>
                  <View style={styles.docRating}>
                    <Ionicons name="star" size={14} color="#FFA726" />
                    <Text style={styles.docRatingText}>{doc.rating}</Text>
                    <View style={styles.onlineBadge}><Text style={styles.onlineBadgeText}>Online</Text></View>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={22} color={subColor} />
              </TouchableOpacity>
            ))}
          </Animated.View>
        </ScrollView>
      </View>
    );
  }

  // CHAT
  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <LinearGradient colors={['#0A1628', '#103F78']} style={styles.chatHeader}>
        <TouchableOpacity onPress={() => setSelectedDoc(null)} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={styles.chatDocInfo}>
          <LinearGradient colors={selectedDoc.color} style={styles.chatDocAvatar}>
            <Text style={styles.chatDocAvatarText}>{selectedDoc.initials}</Text>
          </LinearGradient>
          <View>
            <Text style={styles.chatDocName}>{selectedDoc.name}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={styles.chatOnline} />
              <Text style={styles.chatDocStatus}>{selectedDoc.specialty} • Online</Text>
            </View>
          </View>
        </View>
        <TouchableOpacity onPress={startVideoCall} style={styles.videoBtn}>
          <Ionicons name="videocam" size={20} color="#fff" />
        </TouchableOpacity>
      </LinearGradient>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView ref={scrollRef} onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })} contentContainerStyle={styles.chatScroll} showsVerticalScrollIndicator={false}>
          {messages.map((m) => (
            <View key={m.id} style={[styles.msgRow, m.isDoc ? styles.docRow : styles.userRow]}>
              <View style={[styles.bubble, m.isDoc ? [styles.docBubble, { backgroundColor: cardBg }] : styles.userBubble, m.isReport && styles.reportBubble]}>
                {m.isReport && (
                  <View style={styles.reportLabel}>
                    <Ionicons name="document-text" size={12} color="#fff" />
                    <Text style={styles.reportLabelText}>AI Report</Text>
                  </View>
                )}
                <Text style={[styles.bubbleText, { color: m.isDoc ? textColor : '#fff' }]}>{m.text}</Text>
              </View>
            </View>
          ))}
        </ScrollView>

        {showReportPicker && (
          <View style={[styles.reportPicker, { backgroundColor: cardBg }]}>
            <View style={styles.pickerHeader}>
              <Text style={[styles.pickerTitle, { color: textColor }]}>Share a Report</Text>
              <TouchableOpacity onPress={() => setShowReportPicker(false)}>
                <Ionicons name="close" size={20} color={subColor} />
              </TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {history.length === 0
                ? <Text style={{ color: '#888', padding: 20 }}>No reports found. Run a scan first.</Text>
                : history.map((h, i) => (
                  <TouchableOpacity key={i} style={[styles.pickerItem, { backgroundColor: darkMode ? 'rgba(255,255,255,0.06)' : '#F0F7FF' }]} onPress={() => sendReport(h)}>
                    <LinearGradient colors={['#1565C0', '#42A5F5']} style={styles.pickerIcon}>
                      <Ionicons name="document-text" size={18} color="#fff" />
                    </LinearGradient>
                    <Text style={[styles.pickerText, { color: textColor }]} numberOfLines={1}>{h.disease}</Text>
                    <Text style={styles.pickerDate}>{h.date}</Text>
                  </TouchableOpacity>
                ))}
            </ScrollView>
          </View>
        )}

        <View style={[styles.inputContainer, { backgroundColor: cardBg }]}>
          <TouchableOpacity style={styles.attachBtn} onPress={() => setShowReportPicker(!showReportPicker)}>
            <Ionicons name="document-attach" size={24} color="#42A5F5" />
          </TouchableOpacity>
          <TextInput
            style={[styles.input, { color: textColor }]}
            placeholder="Type a message..."
            placeholderTextColor="#888"
            value={input}
            onChangeText={setInput}
            multiline
          />
          <TouchableOpacity style={styles.sendBtn} onPress={() => sendMessage()}>
            <LinearGradient colors={input.trim() ? ['#1565C0', '#42A5F5'] : ['#B0BEC5', '#90A4AE']} style={styles.sendGradient}>
              <Ionicons name="send" size={16} color="#fff" style={{ marginLeft: 2 }} />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  // Paywall
  paywallHeader: { paddingTop: 80, paddingBottom: 40, alignItems: 'center', borderBottomLeftRadius: 30, borderBottomRightRadius: 30, overflow: 'hidden' },
  paywallCircle: { position: 'absolute', width: 300, height: 300, borderRadius: 150, backgroundColor: 'rgba(255,255,255,0.03)', top: -100, right: -80 },
  diamondWrap: { marginBottom: 18 },
  diamondIcon: { width: 80, height: 80, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  paywallTitle: { color: '#fff', fontSize: 30, fontWeight: '900', marginBottom: 8 },
  paywallSub: { color: 'rgba(255,255,255,0.75)', fontSize: 15, textAlign: 'center', paddingHorizontal: 30 },
  paywallScroll: { padding: 24 },
  benefitCard: { flexDirection: 'row', alignItems: 'center', padding: 20, borderRadius: 20, marginBottom: 14, elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.06, shadowRadius: 10, borderWidth: 1, borderColor: 'rgba(0,0,0,0.03)' },
  benefitIcon: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  benefitTextWrap: { marginLeft: 16, flex: 1 },
  benefitTitle: { fontSize: 16, fontWeight: '800', marginBottom: 4 },
  benefitSub: { fontSize: 13, lineHeight: 18 },
  purchaseBtn: { borderRadius: 22, overflow: 'hidden', marginTop: 20, elevation: 8, shadowColor: '#E65100', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 12 },
  purchaseGradient: { flexDirection: 'row', paddingVertical: 20, alignItems: 'center', justifyContent: 'center' },
  purchaseBtnText: { color: '#fff', fontSize: 17, fontWeight: '800' },
  trialText: { textAlign: 'center', fontSize: 13, marginTop: 12 },
  // Doctor Select
  docHeader: { paddingTop: 65, paddingBottom: 28, paddingHorizontal: 24, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  docHeaderTitle: { color: '#fff', fontSize: 24, fontWeight: '800', marginBottom: 6 },
  docHeaderSub: { color: 'rgba(255,255,255,0.7)', fontSize: 14 },
  docScroll: { padding: 20 },
  docCard: { flexDirection: 'row', alignItems: 'center', padding: 18, borderRadius: 22, marginBottom: 14, elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.06, shadowRadius: 10, borderWidth: 1, borderColor: 'rgba(0,0,0,0.03)' },
  docAvatar: { width: 56, height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  docAvatarText: { color: '#fff', fontWeight: '800', fontSize: 18 },
  docInfo: { flex: 1, marginLeft: 16 },
  docName: { fontSize: 16, fontWeight: '800', marginBottom: 4 },
  docSpecialty: { fontSize: 13, marginBottom: 6 },
  docRating: { flexDirection: 'row', alignItems: 'center' },
  docRatingText: { color: '#FFA726', fontWeight: '800', fontSize: 13, marginLeft: 4, marginRight: 10 },
  onlineBadge: { backgroundColor: 'rgba(76,175,80,0.15)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  onlineBadgeText: { color: '#4CAF50', fontSize: 10, fontWeight: '800' },
  // Chat
  chatHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 55, paddingBottom: 15, paddingHorizontal: 20 },
  backBtn: { width: 42, height: 42, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  chatDocInfo: { flexDirection: 'row', alignItems: 'center', flex: 1, marginLeft: 15 },
  chatDocAvatar: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  chatDocAvatarText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  chatOnline: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#4CAF50', marginRight: 5 },
  chatDocName: { color: '#fff', fontSize: 16, fontWeight: '800', marginLeft: 12 },
  chatDocStatus: { color: 'rgba(255,255,255,0.6)', fontSize: 11, marginLeft: 12, marginTop: 2 },
  videoBtn: { width: 42, height: 42, borderRadius: 14, backgroundColor: 'rgba(76,175,80,0.2)', alignItems: 'center', justifyContent: 'center' },
  chatScroll: { padding: 16, paddingBottom: 20 },
  msgRow: { flexDirection: 'row', marginBottom: 16 },
  docRow: { justifyContent: 'flex-start' },
  userRow: { justifyContent: 'flex-end' },
  bubble: { maxWidth: '80%', padding: 16, borderRadius: 20 },
  docBubble: { borderBottomLeftRadius: 4, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 6, borderWidth: 1, borderColor: 'rgba(0,0,0,0.03)' },
  userBubble: { backgroundColor: '#1565C0', borderBottomRightRadius: 4 },
  reportBubble: { backgroundColor: '#0D47A1', borderWidth: 1, borderColor: 'rgba(66,165,245,0.4)' },
  reportLabel: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, backgroundColor: 'rgba(255,255,255,0.15)', alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  reportLabelText: { color: '#fff', fontSize: 10, fontWeight: '800', marginLeft: 4 },
  bubbleText: { fontSize: 15, lineHeight: 22 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 10, borderTopWidth: 1, borderColor: 'rgba(0,0,0,0.04)' },
  attachBtn: { padding: 8, marginRight: 6 },
  input: { flex: 1, maxHeight: 100, fontSize: 16 },
  sendBtn: { marginLeft: 10, borderRadius: 20, overflow: 'hidden' },
  sendGradient: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  reportPicker: { padding: 16, borderTopWidth: 1, borderColor: 'rgba(0,0,0,0.04)' },
  pickerHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  pickerTitle: { fontSize: 15, fontWeight: '800' },
  pickerItem: { width: 120, padding: 14, borderRadius: 16, marginRight: 12, alignItems: 'center' },
  pickerIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  pickerText: { fontSize: 12, fontWeight: '700', textAlign: 'center', marginBottom: 4 },
  pickerDate: { fontSize: 11, color: '#888' },
});
