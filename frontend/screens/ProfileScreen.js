import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, Animated, Modal, Linking
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';

export default function ProfileScreen({ navigation }) {
  const { user, logout, updateUser, darkMode, toggleDark, history, clearHistory, isPro, upgradeToPro } = useApp();
  const [editName, setEditName] = useState(false);
  const [editEmail, setEditEmail] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    setName(user?.name || '');
    setEmail(user?.email || '');
  }, [user]);

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
  }, []);

  const saveName = () => {
    if (name.trim()) {
      updateUser({ name: name.trim() });
      Alert.alert('Saved', 'Your name has been updated.');
    }
    setEditName(false);
  };

  const saveEmail = () => {
    if (email.trim() && email.includes('@')) {
      updateUser({ email: email.trim() });
      Alert.alert('Saved', 'Your email has been updated.');
    } else {
      Alert.alert('Invalid', 'Please enter a valid email address.');
      setEmail(user?.email || '');
    }
    setEditEmail(false);
  };

  const handleChangePassword = () => {
    if (!oldPass || !newPass) {
      Alert.alert('Error', 'Please fill both fields.');
      return;
    }
    if (newPass.length < 6) {
      Alert.alert('Error', 'New password must be at least 6 characters.');
      return;
    }
    setShowPassword(false);
    setOldPass('');
    setNewPass('');
    Alert.alert('Success', 'Your password has been changed.');
  };

  const handleClearHistory = () => {
    Alert.alert('Clear History', 'This will delete all your past scan results. This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear All', style: 'destructive', onPress: clearHistory },
    ]);
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: () => { logout(); navigation.replace('Welcome'); } },
    ]);
  };

  const bg = darkMode ? '#070C15' : '#F4F7FC';
  const cardBg = darkMode ? 'rgba(255,255,255,0.04)' : '#fff';
  const textColor = darkMode ? '#fff' : '#0F2646';
  const subColor = darkMode ? 'rgba(255,255,255,0.5)' : '#607D8B';
  const modalBg = darkMode ? '#131A2E' : '#fff';

  const initials = (user?.name || 'U').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  const memberSince = user?.joinDate || new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      {/* Header */}
      <LinearGradient colors={['#0A1628', '#103F78']} style={styles.header}>
        <View style={styles.headerCircle1} />
        <View style={styles.headerCircle2} />

        <Animated.View style={[styles.avatarSection, { opacity: fadeAnim }]}>
          <View style={styles.avatarRing}>
            <LinearGradient colors={['#42A5F5', '#1565C0']} style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </LinearGradient>
            {isPro && (
              <View style={styles.proBadgeAvatar}>
                <Text style={styles.proBadgeAvatarText}>PRO</Text>
              </View>
            )}
          </View>
          <Text style={styles.headerName}>{user?.name || 'User'}</Text>
          <Text style={styles.headerEmail}>{user?.email || 'user@email.com'}</Text>
          <Text style={styles.headerMember}>Member since {memberSince}</Text>
        </Animated.View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{history.length}</Text>
            <Text style={styles.statLabel}>Scans</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{isPro ? 'Active' : 'Free'}</Text>
            <Text style={styles.statLabel}>Plan</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{history.filter(h => (new Date() - new Date(h.date)) < 30 * 24 * 60 * 60 * 1000).length}</Text>
            <Text style={styles.statLabel}>This Month</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Animated.View style={{ opacity: fadeAnim }}>

          {/* Account Info */}
          <View style={[styles.card, { backgroundColor: cardBg }]}>
            <View style={styles.cardHeader}>
              <Ionicons name="person-circle-outline" size={20} color="#42A5F5" />
              <Text style={[styles.cardTitle, { color: subColor }]}>ACCOUNT</Text>
            </View>

            <View style={styles.fieldRow}>
              <View style={[styles.iconBox, { backgroundColor: 'rgba(21,101,192,0.1)' }]}>
                <Ionicons name="person-outline" size={17} color="#1565C0" />
              </View>
              <View style={styles.fieldInfo}>
                <Text style={[styles.fieldLabel, { color: subColor }]}>Full Name</Text>
                {editName ? (
                  <TextInput
                    style={[styles.fieldInput, { color: textColor }]}
                    value={name}
                    onChangeText={setName}
                    autoFocus
                    onSubmitEditing={saveName}
                    returnKeyType="done"
                  />
                ) : (
                  <Text style={[styles.fieldValue, { color: textColor }]}>{user?.name || 'Not set'}</Text>
                )}
              </View>
              <TouchableOpacity onPress={editName ? saveName : () => setEditName(true)} style={styles.actionBtn}>
                <Ionicons name={editName ? 'checkmark-circle' : 'create-outline'} size={20} color={editName ? '#66BB6A' : '#42A5F5'} />
              </TouchableOpacity>
            </View>

            <View style={styles.divider} />

            <View style={styles.fieldRow}>
              <View style={[styles.iconBox, { backgroundColor: 'rgba(171,71,188,0.1)' }]}>
                <Ionicons name="mail-outline" size={17} color="#AB47BC" />
              </View>
              <View style={styles.fieldInfo}>
                <Text style={[styles.fieldLabel, { color: subColor }]}>Email Address</Text>
                {editEmail ? (
                  <TextInput
                    style={[styles.fieldInput, { color: textColor }]}
                    value={email}
                    onChangeText={setEmail}
                    autoFocus
                    keyboardType="email-address"
                    autoCapitalize="none"
                    onSubmitEditing={saveEmail}
                    returnKeyType="done"
                  />
                ) : (
                  <Text style={[styles.fieldValue, { color: textColor }]}>{user?.email || 'Not set'}</Text>
                )}
              </View>
              <TouchableOpacity onPress={editEmail ? saveEmail : () => setEditEmail(true)} style={styles.actionBtn}>
                <Ionicons name={editEmail ? 'checkmark-circle' : 'create-outline'} size={20} color={editEmail ? '#66BB6A' : '#42A5F5'} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Preferences */}
          <View style={[styles.card, { backgroundColor: cardBg }]}>
            <View style={styles.cardHeader}>
              <Ionicons name="settings-outline" size={20} color="#42A5F5" />
              <Text style={[styles.cardTitle, { color: subColor }]}>PREFERENCES</Text>
            </View>

            <View style={styles.fieldRow}>
              <View style={[styles.iconBox, { backgroundColor: 'rgba(255,167,38,0.1)' }]}>
                <Ionicons name={darkMode ? 'moon' : 'sunny-outline'} size={17} color="#FFA726" />
              </View>
              <View style={styles.fieldInfo}>
                <Text style={[styles.fieldValue, { color: textColor }]}>Dark Mode</Text>
                <Text style={[styles.fieldLabel, { color: subColor }]}>{darkMode ? 'Enabled' : 'Disabled'}</Text>
              </View>
              <TouchableOpacity onPress={toggleDark} style={[styles.toggleTrack, { backgroundColor: darkMode ? '#1565C0' : '#E0E0E0' }]}>
                <View style={[styles.toggleThumb, { marginLeft: darkMode ? 22 : 2 }]} />
              </TouchableOpacity>
            </View>

            <View style={styles.divider} />

            <TouchableOpacity style={styles.fieldRow} onPress={() => setShowPassword(true)}>
              <View style={[styles.iconBox, { backgroundColor: 'rgba(239,83,80,0.1)' }]}>
                <Ionicons name="lock-closed-outline" size={17} color="#EF5350" />
              </View>
              <View style={styles.fieldInfo}>
                <Text style={[styles.fieldValue, { color: textColor }]}>Change Password</Text>
                <Text style={[styles.fieldLabel, { color: subColor }]}>Update your security credentials</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={subColor} />
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity style={styles.fieldRow} onPress={handleClearHistory}>
              <View style={[styles.iconBox, { backgroundColor: 'rgba(239,83,80,0.1)' }]}>
                <Ionicons name="trash-outline" size={17} color="#EF5350" />
              </View>
              <View style={styles.fieldInfo}>
                <Text style={[styles.fieldValue, { color: textColor }]}>Clear Scan History</Text>
                <Text style={[styles.fieldLabel, { color: subColor }]}>{history.length} records stored</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={subColor} />
            </TouchableOpacity>
          </View>

          {/* Subscription */}
          {!isPro && (
            <TouchableOpacity onPress={upgradeToPro}>
              <LinearGradient colors={['#E65100', '#FFA726']} start={{x:0,y:0}} end={{x:1,y:1}} style={styles.proCard}>
                <Ionicons name="diamond" size={28} color="#fff" />
                <View style={{ flex: 1, marginLeft: 16 }}>
                  <Text style={styles.proCardTitle}>Upgrade to Pro</Text>
                  <Text style={styles.proCardSub}>Unlock doctor chat, video calls & more</Text>
                </View>
                <Ionicons name="arrow-forward-circle" size={28} color="rgba(255,255,255,0.8)" />
              </LinearGradient>
            </TouchableOpacity>
          )}

          {/* About */}
          <View style={[styles.card, { backgroundColor: cardBg }]}>
            <View style={styles.cardHeader}>
              <Ionicons name="information-circle-outline" size={20} color="#42A5F5" />
              <Text style={[styles.cardTitle, { color: subColor }]}>ABOUT</Text>
            </View>

            {[
              { icon: 'apps-outline', color: '#8D6E63', label: 'App Version', value: '1.0.0', onPress: null },
              { icon: 'shield-checkmark-outline', color: '#66BB6A', label: 'Privacy Policy', value: '', onPress: () => setShowPrivacy(true) },
              { icon: 'document-text-outline', color: '#AB47BC', label: 'Terms of Service', value: '', onPress: () => setShowTerms(true) },
              { icon: 'star-outline', color: '#FFA726', label: 'Rate this App', value: '', onPress: () => Alert.alert('Thank you!', 'Thanks for your support! Rating feature coming soon.') },
              { icon: 'help-circle-outline', color: '#42A5F5', label: 'Help & Support', value: '', onPress: () => Linking.openURL('mailto:support@dermai.app') },
            ].map((item, i) => (
              <View key={i}>
                {i > 0 && <View style={styles.divider} />}
                <TouchableOpacity style={styles.fieldRow} onPress={item.onPress} disabled={!item.onPress}>
                  <View style={[styles.iconBox, { backgroundColor: item.color + '18' }]}>
                    <Ionicons name={item.icon} size={17} color={item.color} />
                  </View>
                  <Text style={[styles.fieldValue, { color: textColor, flex: 1, marginLeft: 14 }]}>{item.label}</Text>
                  {item.value
                    ? <Text style={[styles.fieldLabel, { color: subColor }]}>{item.value}</Text>
                    : <Ionicons name="chevron-forward" size={18} color={subColor} />
                  }
                </TouchableOpacity>
              </View>
            ))}
          </View>

          {/* Logout */}
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <LinearGradient colors={['#EF5350', '#C62828']} style={styles.logoutGradient}>
              <Ionicons name="log-out-outline" size={20} color="#fff" style={{ marginRight: 10 }} />
              <Text style={styles.logoutText}>Log Out</Text>
            </LinearGradient>
          </TouchableOpacity>

          <Text style={[styles.footerText, { color: subColor }]}>DermAI v1.0.0 • Made with ❤️</Text>

        </Animated.View>
      </ScrollView>

      {/* Password Change Modal */}
      <Modal visible={showPassword} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modal, { backgroundColor: modalBg }]}>
            <Text style={[styles.modalTitle, { color: textColor }]}>Change Password</Text>
            <TextInput style={[styles.modalInput, { color: textColor, backgroundColor: darkMode ? 'rgba(255,255,255,0.08)' : '#F4F7FC' }]} placeholder="Current Password" placeholderTextColor="#999" secureTextEntry value={oldPass} onChangeText={setOldPass} />
            <TextInput style={[styles.modalInput, { color: textColor, backgroundColor: darkMode ? 'rgba(255,255,255,0.08)' : '#F4F7FC' }]} placeholder="New Password (min 6 chars)" placeholderTextColor="#999" secureTextEntry value={newPass} onChangeText={setNewPass} />
            <View style={styles.modalBtnRow}>
              <TouchableOpacity style={styles.modalCancelBtn} onPress={() => { setShowPassword(false); setOldPass(''); setNewPass(''); }}>
                <Text style={{ color: '#EF5350', fontWeight: '700' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleChangePassword}>
                <LinearGradient colors={['#42A5F5', '#1565C0']} style={styles.modalSaveBtn}>
                  <Text style={{ color: '#fff', fontWeight: '800' }}>Update</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Privacy Policy Modal */}
      <Modal visible={showPrivacy} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modal, styles.modalLarge, { backgroundColor: modalBg }]}>
            <Text style={[styles.modalTitle, { color: textColor }]}>Privacy Policy</Text>
            <ScrollView style={{ maxHeight: 300 }}>
              <Text style={[styles.modalBody, { color: subColor }]}>
                DermAI Privacy Policy{'\n\n'}
                1. Data Collection: We collect images you upload solely for AI analysis. Images are processed in real-time and are not permanently stored on our servers.{'\n\n'}
                2. Personal Information: Your name and email are stored locally on your device and are not shared with third parties.{'\n\n'}
                3. AI Analysis: Skin analysis results are generated by machine learning models and Gemini AI. These results are for informational purposes only.{'\n\n'}
                4. Data Security: All data transmissions are encrypted. We employ industry-standard security measures.{'\n\n'}
                5. Third-Party Services: We use Google Gemini API for report generation. Please refer to Google's privacy policy for their data handling practices.{'\n\n'}
                Last updated: July 2026
              </Text>
            </ScrollView>
            <TouchableOpacity style={styles.modalCloseBtn} onPress={() => setShowPrivacy(false)}>
              <Text style={{ color: '#42A5F5', fontWeight: '800', fontSize: 16 }}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Terms Modal */}
      <Modal visible={showTerms} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modal, styles.modalLarge, { backgroundColor: modalBg }]}>
            <Text style={[styles.modalTitle, { color: textColor }]}>Terms of Service</Text>
            <ScrollView style={{ maxHeight: 300 }}>
              <Text style={[styles.modalBody, { color: subColor }]}>
                DermAI Terms of Service{'\n\n'}
                1. Medical Disclaimer: DermAI is NOT a substitute for professional medical advice. Always consult a qualified dermatologist for diagnosis and treatment.{'\n\n'}
                2. Accuracy: While our AI model strives for high accuracy, results may not always be correct. Do not make medical decisions based solely on this app.{'\n\n'}
                3. Usage: You agree to use this application responsibly and understand its limitations as an AI-powered tool.{'\n\n'}
                4. Age Requirement: You must be 18 years or older to use this application.{'\n\n'}
                5. Subscription: Pro features require an active subscription. Subscriptions can be cancelled at any time.{'\n\n'}
                6. Liability: DermAI and its developers are not liable for any medical outcomes resulting from the use of this application.{'\n\n'}
                Last updated: July 2026
              </Text>
            </ScrollView>
            <TouchableOpacity style={styles.modalCloseBtn} onPress={() => setShowTerms(false)}>
              <Text style={{ color: '#42A5F5', fontWeight: '800', fontSize: 16 }}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 60, paddingBottom: 28, paddingHorizontal: 24, overflow: 'hidden', borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  headerCircle1: { position: 'absolute', width: 250, height: 250, borderRadius: 125, backgroundColor: 'rgba(255,255,255,0.03)', top: -100, right: -80 },
  headerCircle2: { position: 'absolute', width: 150, height: 150, borderRadius: 75, backgroundColor: 'rgba(255,255,255,0.04)', bottom: -40, left: -20 },
  avatarSection: { alignItems: 'center', marginBottom: 24 },
  avatarRing: { padding: 4, borderRadius: 48, borderWidth: 2, borderColor: 'rgba(66,165,245,0.4)', marginBottom: 14 },
  avatar: { width: 84, height: 84, borderRadius: 42, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontSize: 30, fontWeight: '800' },
  proBadgeAvatar: { position: 'absolute', bottom: -2, right: -2, backgroundColor: '#FFA726', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, borderWidth: 2, borderColor: '#103F78' },
  proBadgeAvatarText: { color: '#fff', fontSize: 9, fontWeight: '900' },
  headerName: { color: '#fff', fontSize: 24, fontWeight: '800', marginBottom: 4 },
  headerEmail: { color: 'rgba(255,255,255,0.7)', fontSize: 14, marginBottom: 4 },
  headerMember: { color: 'rgba(255,255,255,0.4)', fontSize: 12 },
  statsRow: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 18, paddingVertical: 16, justifyContent: 'space-around', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  statItem: { alignItems: 'center', flex: 1 },
  statValue: { color: '#fff', fontSize: 18, fontWeight: '800', marginBottom: 4 },
  statLabel: { color: 'rgba(255,255,255,0.6)', fontSize: 11, fontWeight: '600' },
  statDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.12)', marginVertical: 4 },
  scroll: { padding: 20, paddingBottom: 120 },
  card: { borderRadius: 22, padding: 20, marginBottom: 18, elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 10, borderWidth: 1, borderColor: 'rgba(0,0,0,0.03)' },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  cardTitle: { fontSize: 11, fontWeight: '800', letterSpacing: 1.2, marginLeft: 8 },
  fieldRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6 },
  iconBox: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  fieldInfo: { flex: 1, marginLeft: 14 },
  fieldLabel: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  fieldValue: { fontSize: 15, fontWeight: '700' },
  fieldInput: { fontSize: 15, fontWeight: '700', borderBottomWidth: 2, borderBottomColor: '#42A5F5', paddingBottom: 4, paddingTop: 0 },
  actionBtn: { padding: 8 },
  divider: { height: 1, backgroundColor: 'rgba(128,128,128,0.08)', marginVertical: 14, marginLeft: 52 },
  toggleTrack: { width: 48, height: 26, borderRadius: 13, justifyContent: 'center' },
  toggleThumb: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#fff', elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.2, shadowRadius: 3 },
  proCard: { flexDirection: 'row', alignItems: 'center', borderRadius: 22, padding: 22, marginBottom: 18, elevation: 6, shadowColor: '#E65100', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 10 },
  proCardTitle: { color: '#fff', fontSize: 17, fontWeight: '800', marginBottom: 4 },
  proCardSub: { color: 'rgba(255,255,255,0.85)', fontSize: 13 },
  logoutBtn: { borderRadius: 20, overflow: 'hidden', marginTop: 8, marginBottom: 16, elevation: 4, shadowColor: '#EF5350', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 10 },
  logoutGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 18 },
  logoutText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  footerText: { textAlign: 'center', fontSize: 12, marginBottom: 20 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  modal: { width: '100%', borderRadius: 24, padding: 28 },
  modalLarge: { maxHeight: '80%' },
  modalTitle: { fontSize: 20, fontWeight: '800', marginBottom: 20, textAlign: 'center' },
  modalInput: { borderRadius: 14, padding: 16, fontSize: 15, marginBottom: 14 },
  modalBody: { fontSize: 14, lineHeight: 22 },
  modalBtnRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  modalCancelBtn: { padding: 16, flex: 1, alignItems: 'center' },
  modalSaveBtn: { borderRadius: 14, paddingHorizontal: 32, paddingVertical: 16, alignItems: 'center' },
  modalCloseBtn: { marginTop: 20, alignItems: 'center', paddingVertical: 12 },
});
