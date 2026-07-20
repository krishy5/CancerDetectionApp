import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Image, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

const RISK_COLORS = {
  'High': '#EF5350',
  'Medium': '#FFA726',
  'Low': '#66BB6A',
  'Unknown': '#42A5F5'
};

export default function HistoryScreen({ navigation }) {
  const { history, darkMode, clearHistory } = useApp();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');

  const getHardcodedRisk = (disease) => {
    if (!disease) return 'Unknown';
    const d = disease.toLowerCase();
    if (d.includes('melanoma')) return 'High';
    if (d.includes('bcc') || d.includes('basal')) return 'Medium';
    if (d.includes('scc') || d.includes('squamous')) return 'Medium';
    return 'Unknown';
  };

  const getActualRisk = (item) => {
    if (item.riskLevel && item.riskLevel !== 'Unknown' && item.riskLevel.trim() !== '') return item.riskLevel;
    return getHardcodedRisk(item.disease);
  };

  let filtered = history.filter(h => h.disease.toLowerCase().includes(search.toLowerCase()));
  if (filter !== 'All') {
    filtered = filtered.filter(h => getActualRisk(h) === filter);
  }

  const bg = darkMode ? '#070C15' : '#F4F7FC';
  const cardBg = darkMode ? 'rgba(255,255,255,0.04)' : '#fff';
  const textColor = darkMode ? '#fff' : '#0F2646';
  const subColor = darkMode ? 'rgba(255,255,255,0.5)' : '#607D8B';

  const downloadReport = async (item) => {
    const actualRisk = getActualRisk(item);
    const riskColor = RISK_COLORS[actualRisk] || RISK_COLORS['Unknown'];
    const hasReport = item.aiReport && item.aiReport.length > 20 && !item.aiReport.includes("No AI report available");
    const formattedReport = hasReport
      ? item.aiReport.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br/>')
      : 'No AI report available for this scan.';

    const html = `
      <html><head><style>
        body { font-family: Arial; padding: 30px; color: #1a1a2e; }
        .header { background: linear-gradient(135deg, #0A1628, #1565C0); padding: 32px; border-radius: 16px; color: white; text-align: center; margin-bottom: 24px; }
        .header h1 { margin: 0; font-size: 28px; }
        .header p { margin: 8px 0 0; opacity: 0.8; }
        .section { background: #f8f9ff; border-radius: 12px; padding: 20px; margin-bottom: 16px; }
        .section.highlight { border-left: 4px solid #1565C0; }
        .section.ai { border-left: 4px solid #42A5F5; background: #EFF6FF; }
        h2 { color: #1565C0; margin: 0 0 12px; font-size: 15px; }
        p { margin: 6px 0; font-size: 13px; line-height: 1.7; color: #333; }
        .risk { color: ${riskColor}; font-weight: bold; }
        .footer { text-align: center; font-size: 10px; color: #999; margin-top: 24px; border-top: 1px solid #eee; padding-top: 16px; }
      </style></head><body>
        <div class="header"><h1>DermAI</h1><p>AI Skin Cancer Detection Report</p></div>
        <div class="section highlight">
          <h2>Diagnosis</h2>
          <p><strong>Condition:</strong> ${item.disease}</p>
          <p><strong>Confidence:</strong> ${item.confidence}%</p>
          <p><strong>Risk:</strong> <span class="risk">${actualRisk}</span></p>
          <p><strong>Date:</strong> ${item.date}</p>
        </div>
        <div class="section ai"><h2>🤖 AI Report</h2><p>${formattedReport}</p></div>
        <div class="section"><h2>⚠️ Disclaimer</h2><p>AI-generated. Not medical advice. Consult a dermatologist.</p></div>
        <div class="footer">DermAI • AI Analysis Report</div>
      </body></html>`;

    const { uri } = await Print.printToFileAsync({ html });
    await Sharing.shareAsync(uri, { mimeType: 'application/pdf' });
  };

  const handleClear = () => {
    Alert.alert('Clear All History', 'Delete all scan records? This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete All', style: 'destructive', onPress: clearHistory },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <LinearGradient colors={['#0A1628', '#103F78']} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={{ alignItems: 'center' }}>
          <Text style={styles.headerTitle}>Scan History</Text>
          <Text style={styles.headerSub}>{history.length} total records</Text>
        </View>
        {history.length > 0 ? (
          <TouchableOpacity onPress={handleClear} style={styles.clearBtn}>
            <Ionicons name="trash-outline" size={20} color="#EF5350" />
          </TouchableOpacity>
        ) : <View style={{ width: 40 }} />}
      </LinearGradient>

      {/* Search */}
      <View style={[styles.searchWrap, { backgroundColor: cardBg }]}>
        <Ionicons name="search-outline" size={20} color="#90CAF9" style={{ marginRight: 10 }} />
        <TextInput
          style={[styles.searchInput, { color: textColor }]}
          placeholder="Search by disease..."
          placeholderTextColor={subColor}
          value={search}
          onChangeText={setSearch}
        />
        {search ? <TouchableOpacity onPress={() => setSearch('')}><Ionicons name="close-circle" size={18} color={subColor} /></TouchableOpacity> : null}
      </View>

      {/* Filter chips */}
      <View style={styles.filterRow}>
        {['All', 'High', 'Medium', 'Low'].map(f => (
          <TouchableOpacity key={f} activeOpacity={1} style={[styles.filterChip, filter === f && styles.filterChipActive, { borderColor: filter === f ? '#1565C0' : (darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)') }]} onPress={() => setFilter(f)}>
            <Text style={[styles.filterText, { color: filter === f ? '#ffffff' : (darkMode ? '#B0BEC5' : '#455A64') }]}>{f}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {filtered.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="document-text-outline" size={52} color="#90CAF9" />
            <Text style={[styles.emptyText, { color: textColor }]}>{search || filter !== 'All' ? 'No matching results' : 'No scans yet'}</Text>
            <Text style={[styles.emptySub, { color: subColor }]}>Your AI skin cancer reports will appear here</Text>
          </View>
        ) : (
          filtered.map((item, i) => {
            const actualRisk = getActualRisk(item);
            const rColor = RISK_COLORS[actualRisk] || RISK_COLORS['Unknown'];
            const hasReport = item.aiReport && item.aiReport.length > 20 && !item.aiReport.includes("No AI report available") && !item.aiReport.includes("No detailed report generated");
            return (
              <View key={i} style={[styles.card, { backgroundColor: cardBg }]}>
                <View style={styles.cardTop}>
                  {item.imageUri ? (
                    <Image source={{ uri: item.imageUri }} style={styles.thumb} />
                  ) : (
                    <LinearGradient colors={['#1565C0', '#42A5F5']} style={styles.thumbPlaceholder}>
                      <Ionicons name="image-outline" size={22} color="#fff" />
                    </LinearGradient>
                  )}
                  <View style={styles.cardInfo}>
                    <Text style={[styles.disease, { color: textColor }]} numberOfLines={1}>{item.disease}</Text>
                    <View style={[styles.riskBadge, { backgroundColor: rColor + '18' }]}>
                      <View style={[styles.riskDot, { backgroundColor: rColor }]} />
                      <Text style={[styles.riskText, { color: rColor }]}>{actualRisk} Risk</Text>
                    </View>
                    <Text style={[styles.date, { color: subColor }]}>{item.date}</Text>
                  </View>
                  <View style={styles.confWrap}>
                    <Text style={[styles.conf, { color: rColor }]}>{item.confidence}%</Text>
                  </View>
                </View>

                {/* Expanded AI report */}
                {hasReport && (
                  <View style={[styles.reportPreview, { backgroundColor: darkMode ? 'rgba(66,165,245,0.08)' : '#EFF6FF', flexDirection: 'column', alignItems: 'flex-start' }]}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                      <Ionicons name="sparkles" size={14} color="#42A5F5" style={{ marginRight: 6 }} />
                      <Text style={{ color: '#42A5F5', fontSize: 12, fontWeight: '800' }}>AI REPORT</Text>
                    </View>
                    <Text style={[styles.reportPreviewText, { color: darkMode ? 'rgba(255,255,255,0.85)' : '#334155' }]} numberOfLines={6}>
                      {item.aiReport.replace(/\*\*/g, '').replace(/#{1,3}\s/g, '').trim()}
                    </Text>
                  </View>
                )}

                <View style={styles.progressBg}>
                  <View style={[styles.progressFill, { width: item.confidence + '%', backgroundColor: rColor }]} />
                </View>

                <TouchableOpacity style={styles.reportBtn} onPress={() => downloadReport(item)}>
                  <Ionicons name="download-outline" size={16} color="#42A5F5" style={{ marginRight: 6 }} />
                  <Text style={styles.reportBtnText}>Download PDF Report</Text>
                </TouchableOpacity>
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 55, paddingBottom: 18, paddingHorizontal: 20, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: '800' },
  headerSub: { color: 'rgba(255,255,255,0.6)', fontSize: 11, marginTop: 2 },
  clearBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(239,83,80,0.15)', alignItems: 'center', justifyContent: 'center' },
  searchWrap: { flexDirection: 'row', alignItems: 'center', margin: 16, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 14, elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, borderWidth: 1, borderColor: 'rgba(0,0,0,0.03)' },
  searchInput: { flex: 1, fontSize: 15 },
  filterRow: { flexDirection: 'row', paddingHorizontal: 12, paddingBottom: 12, justifyContent: 'space-between' },
  filterChip: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 8, borderRadius: 20, backgroundColor: 'rgba(128,128,128,0.08)', marginHorizontal: 4, borderWidth: 1, borderColor: 'rgba(0,0,0,0.04)' },
  filterChipActive: { backgroundColor: '#1565C0', borderColor: '#1565C0' },
  filterText: { fontSize: 13, fontWeight: '700' },
  scroll: { paddingHorizontal: 16, paddingBottom: 100 },
  empty: { alignItems: 'center', paddingTop: 60, gap: 10 },
  emptyText: { fontSize: 18, fontWeight: '800' },
  emptySub: { fontSize: 14 },
  card: { borderRadius: 22, padding: 18, marginBottom: 16, elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.06, shadowRadius: 10, borderWidth: 1, borderColor: 'rgba(0,0,0,0.03)' },
  cardTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  thumb: { width: 65, height: 65, borderRadius: 16, marginRight: 14 },
  thumbPlaceholder: { width: 65, height: 65, borderRadius: 16, marginRight: 14, alignItems: 'center', justifyContent: 'center' },
  cardInfo: { flex: 1, gap: 5 },
  disease: { fontSize: 16, fontWeight: '800' },
  riskBadge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  riskDot: { width: 6, height: 6, borderRadius: 3, marginRight: 6 },
  riskText: { fontSize: 11, fontWeight: '800' },
  date: { fontSize: 12, fontWeight: '500' },
  confWrap: { alignItems: 'flex-end' },
  conf: { fontSize: 20, fontWeight: '900' },
  reportPreview: { flexDirection: 'row', padding: 12, borderRadius: 12, marginBottom: 14 },
  reportPreviewText: { flex: 1, fontSize: 12, lineHeight: 18 },
  progressBg: { height: 5, backgroundColor: 'rgba(0,0,0,0.06)', borderRadius: 3, marginBottom: 14, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3 },
  reportBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(66,165,245,0.3)', backgroundColor: 'rgba(66,165,245,0.05)' },
  reportBtnText: { color: '#42A5F5', fontWeight: '800', fontSize: 14 },
});
