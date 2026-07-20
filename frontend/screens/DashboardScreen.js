import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Animated, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 56) / 2;

const CARDS = [
  { icon: 'scan', label: 'New Scan', sub: 'AI skin analysis', color: ['#1565C0', '#42A5F5'], screen: 'Detection' },
  { icon: 'time', label: 'History', sub: 'Past reports', color: ['#6A1B9A', '#AB47BC'], screen: 'History' },
  { icon: 'medkit', label: 'Consult', sub: 'Talk to doctor', color: ['#E65100', '#FFA726'], screen: 'Consult' },
  { icon: 'person', label: 'Profile', sub: 'Your account', color: ['#00695C', '#26A69A'], screen: 'Profile' },
];

function AnimatedCard({ item, index, navigation }) {
  const anim = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(anim, { toValue: 1, duration: 500, delay: index * 100, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, tension: 60, friction: 8, delay: index * 100, useNativeDriver: true }),
    ]).start();
  }, []);

  const onPress = () => {
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.93, duration: 80, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, tension: 80, friction: 6, useNativeDriver: true }),
    ]).start(() => {
      if (item.screen === 'Consult') {
        navigation.navigate('Main', { screen: 'Consult' });
      } else if (item.screen === 'Profile') {
        navigation.navigate('Main', { screen: 'Profile' });
      } else if (item.screen === 'History') {
        navigation.navigate('Main', { screen: 'History' });
      } else {
        navigation.navigate(item.screen);
      }
    });
  };

  return (
    <Animated.View style={[styles.cardWrap, { opacity: anim, transform: [{ scale }] }]}>
      <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={{ flex: 1 }}>
        <LinearGradient colors={item.color} style={styles.card} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
          <View style={styles.cardIconWrap}>
            <Ionicons name={item.icon} size={26} color="#fff" />
          </View>
          <Text style={styles.cardLabel}>{item.label}</Text>
          <Text style={styles.cardSub}>{item.sub}</Text>
          <View style={styles.cardArrow}>
            <Ionicons name="arrow-forward-outline" size={16} color="rgba(255,255,255,0.7)" />
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function DashboardScreen({ navigation }) {
  const { user, history, darkMode } = useApp();
  const headerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(headerAnim, { toValue: 1, duration: 700, useNativeDriver: true }).start();
  }, []);

  const bg = darkMode ? '#070C15' : '#F4F7FC';
  const textColor = darkMode ? '#fff' : '#0F2646';
  const subColor = darkMode ? 'rgba(255,255,255,0.5)' : '#607D8B';
  const sectionBg = darkMode ? 'rgba(255,255,255,0.04)' : '#fff';

  // Calculate real stats
  const now = new Date();
  const thisWeekCount = history.filter(h => {
    const d = new Date(h.date);
    return (now.getTime() - d.getTime()) < 7 * 24 * 60 * 60 * 1000;
  }).length;

  // Calculate average confidence from history
  const avgConfidence = history.length > 0
    ? (history.reduce((sum, h) => sum + parseFloat(h.confidence || 0), 0) / history.length).toFixed(0)
    : '--';

  const getRiskColor = (risk) => {
    if (risk === 'High') return '#EF5350';
    if (risk === 'Medium') return '#FFA726';
    if (risk === 'Low') return '#66BB6A';
    return '#42A5F5';
  };

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      {/* Header */}
      <LinearGradient colors={['#0A1628', '#103F78']} style={styles.header}>
        <View style={styles.circle1} />
        <View style={styles.circle2} />
        <Animated.View style={[styles.headerContent, { opacity: headerAnim }]}>
          <View>
            <Text style={styles.greeting}>Welcome back,</Text>
            <Text style={styles.userName}>{user?.name || 'User'} 👋</Text>
          </View>
          <TouchableOpacity style={styles.profileBtn} onPress={() => navigation.navigate('Main', { screen: 'Profile' })}>
            <Ionicons name="person-outline" size={20} color="#fff" />
          </TouchableOpacity>
        </Animated.View>

        {/* Stats */}
        <View style={styles.statsBar}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{history.length}</Text>
            <Text style={styles.statLabel}>Total Scans</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{thisWeekCount}</Text>
            <Text style={styles.statLabel}>This Week</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{avgConfidence}%</Text>
            <Text style={styles.statLabel}>Avg Conf.</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* Skin Cancer Hero */}
        <TouchableOpacity style={styles.heroAction} onPress={() => navigation.navigate('Detection')} activeOpacity={0.9}>
          <LinearGradient colors={['#1565C0', '#42A5F5']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.heroGradient}>
            <View style={styles.heroLeft}>
              <View style={styles.heroBadge}><Text style={styles.heroBadgeText}>SKIN CANCER DETECTION</Text></View>
              <Text style={styles.heroTitle}>Start New AI Scan</Text>
              <Text style={styles.heroSub}>Detect Melanoma, BCC & SCC instantly</Text>
            </View>
            <View style={styles.heroIcon}>
              <Ionicons name="scan-outline" size={34} color="#1565C0" />
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* Supported cancers */}
        <View style={styles.cancerRow}>
          {[
            { name: 'Melanoma', risk: 'High Risk', color: '#EF5350' },
            { name: 'BCC', risk: 'Medium', color: '#FFA726' },
            { name: 'SCC', risk: 'Medium', color: '#FFA726' },
          ].map((c, i) => (
            <View key={i} style={[styles.cancerChip, { borderColor: c.color + '40' }]}>
              <View style={[styles.cancerDot, { backgroundColor: c.color }]} />
              <View>
                <Text style={[styles.cancerName, { color: textColor }]}>{c.name}</Text>
                <Text style={[styles.cancerRisk, { color: c.color }]}>{c.risk}</Text>
              </View>
            </View>
          ))}
        </View>

        <Text style={[styles.sectionTitle, { color: textColor }]}>Quick Access</Text>

        {/* Fixed grid */}
        <View style={styles.grid}>
          {CARDS.map((item, i) => (
            <AnimatedCard key={i} item={item} index={i} navigation={navigation} />
          ))}
        </View>

        {/* Recent Reports */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: textColor, marginBottom: 0 }]}>Recent Reports</Text>
          {history.length > 0 && (
            <TouchableOpacity onPress={() => navigation.navigate('Main', { screen: 'History' })}>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          )}
        </View>

        {history.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: sectionBg }]}>
            <Ionicons name="document-text-outline" size={42} color="#90CAF9" />
            <Text style={[styles.emptyText, { color: textColor }]}>No reports yet</Text>
            <Text style={[styles.emptySub, { color: subColor }]}>Your AI medical reports will appear here</Text>
          </View>
        ) : (
          history.slice(0, 3).map((item, i) => {
            let actualRisk = item.riskLevel;
            if (!actualRisk || actualRisk === 'Unknown') {
              const d = (item.disease || '').toLowerCase();
              if (d.includes('melanoma')) actualRisk = 'High';
              else if (d.includes('bcc') || d.includes('basal')) actualRisk = 'Medium';
              else if (d.includes('scc') || d.includes('squamous')) actualRisk = 'Medium';
              else actualRisk = 'Unknown';
            }
            return (
              <View key={i} style={[styles.historyItem, { backgroundColor: sectionBg }]}>
                <View style={[styles.historyIcon, { backgroundColor: getRiskColor(actualRisk) + '18' }]}>
                  <Ionicons name="document-text" size={20} color={getRiskColor(actualRisk)} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.historyDisease, { color: textColor }]} numberOfLines={1}>{item.disease}</Text>
                  <Text style={[styles.historyDate, { color: subColor }]}>{item.date}</Text>
                </View>
                <View style={styles.historyRight}>
                  <Text style={[styles.historyConf, { color: getRiskColor(actualRisk) }]}>{item.confidence}%</Text>
                  <View style={[styles.historyRiskBadge, { backgroundColor: getRiskColor(actualRisk) + '18' }]}>
                    <Text style={[styles.historyRiskText, { color: getRiskColor(actualRisk) }]}>{actualRisk}</Text>
                  </View>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Floating AI Chat Button */}
      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('Chat')} activeOpacity={0.85}>
        <LinearGradient colors={['#42A5F5', '#1565C0']} style={styles.fabGradient}>
          <Ionicons name="chatbubble-ellipses" size={26} color="#fff" />
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 60, paddingBottom: 25, paddingHorizontal: 24, overflow: 'hidden', borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  circle1: { position: 'absolute', width: 250, height: 250, borderRadius: 125, backgroundColor: 'rgba(255,255,255,0.03)', top: -80, right: -60 },
  circle2: { position: 'absolute', width: 150, height: 150, borderRadius: 75, backgroundColor: 'rgba(255,255,255,0.04)', bottom: -40, left: 10 },
  headerContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 25 },
  greeting: { color: 'rgba(255,255,255,0.7)', fontSize: 14, marginBottom: 2 },
  userName: { color: '#fff', fontSize: 24, fontWeight: '800' },
  profileBtn: { width: 44, height: 44, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  statsBar: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 18, paddingVertical: 18, justifyContent: 'space-around', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  statItem: { alignItems: 'center', flex: 1 },
  statValue: { color: '#fff', fontSize: 22, fontWeight: '800' },
  statLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 11, marginTop: 4, fontWeight: '600' },
  statDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.12)' },
  scroll: { padding: 20, paddingBottom: 100 },
  heroAction: { borderRadius: 24, overflow: 'hidden', marginBottom: 18, elevation: 8, shadowColor: '#1565C0', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.35, shadowRadius: 14 },
  heroGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 24 },
  heroLeft: { flex: 1 },
  heroBadge: { backgroundColor: 'rgba(255,255,255,0.2)', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, marginBottom: 10 },
  heroBadgeText: { color: '#fff', fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  heroTitle: { color: '#fff', fontSize: 20, fontWeight: '800', marginBottom: 6 },
  heroSub: { color: 'rgba(255,255,255,0.85)', fontSize: 13 },
  heroIcon: { width: 65, height: 65, borderRadius: 20, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', elevation: 4 },
  cancerRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
  cancerChip: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 10, borderRadius: 14, borderWidth: 1, marginHorizontal: 3 },
  cancerDot: { width: 8, height: 8, borderRadius: 4, marginRight: 8 },
  cancerName: { fontSize: 12, fontWeight: '800' },
  cancerRisk: { fontSize: 10, fontWeight: '700' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  sectionTitle: { fontSize: 18, fontWeight: '800', marginBottom: 14 },
  seeAllText: { color: '#1565C0', fontWeight: '700', fontSize: 14 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 24 },
  cardWrap: { width: CARD_WIDTH, marginBottom: 15 },
  card: { borderRadius: 22, padding: 20, minHeight: 150, elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 10, flex: 1 },
  cardIconWrap: { width: 46, height: 46, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  cardLabel: { color: '#fff', fontSize: 16, fontWeight: '800', marginBottom: 4 },
  cardSub: { color: 'rgba(255,255,255,0.75)', fontSize: 12, marginBottom: 8 },
  cardArrow: { marginTop: 'auto', alignItems: 'flex-end' },
  emptyCard: { borderRadius: 22, padding: 36, alignItems: 'center', elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8, borderWidth: 1, borderColor: 'rgba(0,0,0,0.03)' },
  emptyText: { fontSize: 17, fontWeight: '800', marginTop: 14 },
  emptySub: { fontSize: 14, marginTop: 6, textAlign: 'center' },
  historyItem: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 18, marginBottom: 12, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8, borderWidth: 1, borderColor: 'rgba(0,0,0,0.03)' },
  historyIcon: { width: 44, height: 44, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  historyDisease: { fontSize: 15, fontWeight: '800', marginBottom: 4 },
  historyDate: { fontSize: 12, fontWeight: '500' },
  historyRight: { alignItems: 'flex-end' },
  historyConf: { fontWeight: '800', fontSize: 16, marginBottom: 4 },
  historyRiskBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  historyRiskText: { fontSize: 10, fontWeight: '800' },
  fab: { position: 'absolute', bottom: 24, right: 20, borderRadius: 30, elevation: 10, shadowColor: '#1565C0', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 14 },
  fabGradient: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
});
