import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Image, ScrollView,
  Animated, ActivityIndicator, Dimensions, Alert
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import axios from 'axios';
import { useApp } from '../context/AppContext';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

const API_URL = 'http://192.168.1.12:8000/predict/';

const RISK_COLORS = {
  'High': { color: '#EF5350', bg: 'rgba(239,83,80,0.12)' },
  'Medium': { color: '#FFA726', bg: 'rgba(255,167,38,0.12)' },
  'Low': { color: '#66BB6A', bg: 'rgba(102,187,106,0.12)' },
  'Unknown': { color: '#42A5F5', bg: 'rgba(66,165,245,0.12)' }
};

export default function DetectionScreen({ navigation }) {
  const { addHistory, darkMode } = useApp();
  const [imageUri, setImageUri] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [reportLoading, setReportLoading] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const resultAnim = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const scanAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
  }, []);

  useEffect(() => {
    if (loading) {
      Animated.loop(
        Animated.timing(scanAnim, { toValue: 1, duration: 1500, useNativeDriver: true })
      ).start();
    } else {
      scanAnim.setValue(0);
    }
  }, [loading]);

  useEffect(() => {
    if (result && !result.error) {
      resultAnim.setValue(0);
      progressAnim.setValue(0);
      Animated.parallel([
        Animated.spring(resultAnim, { toValue: 1, tension: 50, friction: 8, useNativeDriver: true }),
        Animated.timing(progressAnim, { toValue: parseFloat(result.confidence) / 100, duration: 1400, useNativeDriver: false }),
      ]).start();
    }
  }, [result]);

  const pickImage = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 1 });
    if (!res.canceled) { setImageUri(res.assets[0].uri); setResult(null); }
  };

  const takePhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) { Alert.alert('Permission denied', 'Camera access is required.'); return; }
    const res = await ImagePicker.launchCameraAsync({ allowsEditing: true, aspect: [1, 1], quality: 1 });
    if (!res.canceled) { setImageUri(res.assets[0].uri); setResult(null); }
  };

  const analyze = async () => {
    if (!imageUri) return;
    setLoading(true); setResult(null);
    try {
      const formData = new FormData();
      const filename = imageUri.split('/').pop();
      const match = /\.(\w+)$/.exec(filename);
      formData.append('file', { uri: imageUri, name: filename, type: match ? `image/${match[1]}` : 'image/jpeg' });

      const response = await axios.post(API_URL, formData, { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 30000 });

      if (response.data.error) {
        setResult({ error: response.data.error });
      } else {
        const r = {
          predictedClass: response.data.predicted_class,
          confidence: (response.data.confidence * 100).toFixed(1),
          date: new Date().toLocaleDateString(),
          imageUri,
          aiReport: response.data.ai_report || 'No detailed report available.',
          riskLevel: response.data.risk_level || 'Unknown'
        };
        setResult(r);
        addHistory({ disease: r.predictedClass, confidence: r.confidence, date: r.date, imageUri, aiReport: r.aiReport, riskLevel: r.riskLevel });
      }
    } catch {
      setResult({ error: 'Failed to connect to server. Make sure backend is running.' });
    } finally {
      setLoading(false);
    }
  };

  const formatReport = (text) => {
    // Clean up markdown formatting for display
    return text
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .replace(/\*(.*?)\*/g, '$1')
      .replace(/#{1,3}\s/g, '')
      .trim();
  };

  const downloadReport = async () => {
    if (!result || result.error) return;
    setReportLoading(true);
    const riskStyle = RISK_COLORS[result.riskLevel] || RISK_COLORS['Unknown'];
    const formattedReport = (result.aiReport || '')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br/>');

    const html = `
      <html><head><style>
        body { font-family: Arial, sans-serif; padding: 30px; color: #1a1a2e; margin: 0; }
        .header { background: linear-gradient(135deg, #0A1628, #1565C0); padding: 32px; border-radius: 16px; color: white; text-align: center; margin-bottom: 24px; }
        .header h1 { margin: 0; font-size: 28px; letter-spacing: 2px; }
        .header p { margin: 8px 0 0; opacity: 0.8; }
        .badge { display: inline-block; background: rgba(255,255,255,0.2); padding: 4px 14px; border-radius: 20px; font-size: 11px; margin-top: 8px; }
        .section { background: #f8f9ff; border-radius: 12px; padding: 20px; margin-bottom: 16px; }
        .section.highlight { border-left: 4px solid #1565C0; }
        .section.ai { border-left: 4px solid #42A5F5; background: #EFF6FF; }
        h2 { color: #1565C0; margin: 0 0 12px; font-size: 15px; }
        p { margin: 6px 0; font-size: 13px; line-height: 1.7; color: #333; }
        .risk { color: ${riskStyle.color}; font-weight: bold; }
        .conf-bar { background: #e0e0e0; border-radius: 6px; height: 10px; margin: 8px 0; }
        .conf-fill { background: ${riskStyle.color}; height: 10px; border-radius: 6px; width: ${result.confidence}%; }
        .footer { text-align: center; font-size: 10px; color: #999; margin-top: 24px; padding-top: 16px; border-top: 1px solid #eee; }
      </style></head><body>
        <div class="header">
          <h1>DermAI</h1>
          <p>AI Skin Cancer Detection Report</p>
          <span class="badge">${result.date}</span>
        </div>
        <div class="section highlight">
          <h2>Diagnosis</h2>
          <p><strong>Condition:</strong> ${result.predictedClass}</p>
          <p><strong>Confidence:</strong> ${result.confidence}%</p>
          <div class="conf-bar"><div class="conf-fill"></div></div>
          <p><strong>Risk:</strong> <span class="risk">${result.riskLevel}</span></p>
        </div>
        <div class="section ai">
          <h2>🤖 AI Medical Report (Powered by Gemini)</h2>
          <p>${formattedReport}</p>
        </div>
        <div class="section">
          <h2>⚠️ Disclaimer</h2>
          <p>This is an AI-generated report. It does NOT constitute medical advice. Consult a dermatologist.</p>
        </div>
        <div class="footer">DermAI • Powered by Gemini AI • ${result.date}</div>
      </body></html>`;

    const { uri } = await Print.printToFileAsync({ html });
    setReportLoading(false);
    await Sharing.shareAsync(uri, { mimeType: 'application/pdf' });
  };

  const bg = darkMode ? '#070C15' : '#F4F7FC';
  const cardBg = darkMode ? 'rgba(255,255,255,0.04)' : '#fff';
  const textColor = darkMode ? '#fff' : '#0F2646';
  const subColor = darkMode ? 'rgba(255,255,255,0.5)' : '#607D8B';
  const riskStyle = result && !result.error ? (RISK_COLORS[result.riskLevel] || RISK_COLORS['Unknown']) : null;

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <LinearGradient colors={['#0A1628', '#103F78']} style={styles.header}>
        <View style={styles.headerCircle} />
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerTextWrap}>
          <Text style={styles.headerTitle}>Skin Cancer Detection</Text>
          <Text style={styles.headerSub}>AI-powered analysis</Text>
        </View>
        <View style={{ width: 40 }} />
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Animated.View style={{ opacity: fadeAnim }}>

          {/* Image Card */}
          <View style={[styles.imageCard, { backgroundColor: cardBg }]}>
            {imageUri ? (
              <>
                <Image source={{ uri: imageUri }} style={styles.image} />
                {loading && (
                  <View style={styles.scanOverlay}>
                    <Animated.View style={[styles.scanLine, {
                      transform: [{ translateY: scanAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 260] }) }]
                    }]} />
                    <Text style={styles.scanText}>Analyzing...</Text>
                  </View>
                )}
              </>
            ) : (
              <LinearGradient colors={['rgba(21,101,192,0.08)', 'rgba(66,165,245,0.04)']} style={styles.imagePlaceholder}>
                <LinearGradient colors={['rgba(66,165,245,0.2)', 'rgba(21,101,192,0.1)']} style={styles.placeholderIcon}>
                  <Ionicons name="scan" size={40} color="#42A5F5" />
                </LinearGradient>
                <Text style={[styles.placeholderText, { color: textColor }]}>No Image Selected</Text>
                <Text style={[styles.placeholderSub, { color: subColor }]}>Upload or capture a skin lesion photo</Text>
              </LinearGradient>
            )}
          </View>

          {/* Upload buttons */}
          <View style={styles.btnRow}>
            <TouchableOpacity style={styles.uploadBtn} onPress={pickImage}>
              <LinearGradient colors={['rgba(21,101,192,0.12)', 'rgba(66,165,245,0.08)']} style={styles.uploadGradient}>
                <Ionicons name="images-outline" size={22} color="#42A5F5" style={{ marginRight: 8 }} />
                <Text style={styles.uploadBtnText}>Gallery</Text>
              </LinearGradient>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.uploadBtn, { marginRight: 0, marginLeft: 12 }]} onPress={takePhoto}>
              <LinearGradient colors={['rgba(21,101,192,0.12)', 'rgba(66,165,245,0.08)']} style={styles.uploadGradient}>
                <Ionicons name="camera-outline" size={22} color="#42A5F5" style={{ marginRight: 8 }} />
                <Text style={styles.uploadBtnText}>Camera</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Analyze */}
          <TouchableOpacity style={[styles.analyzeBtn, (!imageUri || loading) && styles.analyzeBtnDisabled]} onPress={analyze} disabled={!imageUri || loading}>
            <LinearGradient colors={imageUri && !loading ? ['#42A5F5', '#1565C0'] : ['#90A4AE', '#78909C']} style={styles.analyzeGradient}>
              {loading ? (
                <>
                  <ActivityIndicator color="#fff" style={{ marginRight: 10 }} />
                  <Text style={styles.analyzeBtnText}>Analyzing with AI...</Text>
                </>
              ) : (
                <>
                  <Ionicons name="scan" size={22} color="#fff" style={{ marginRight: 10 }} />
                  <Text style={styles.analyzeBtnText}>Analyze Image</Text>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>

          {/* Result */}
          {result && (
            <Animated.View style={[{ opacity: resultAnim, transform: [{ scale: resultAnim }] }]}>
              {result.error ? (
                <View style={[styles.errorCard, { backgroundColor: cardBg }]}>
                  <Ionicons name="alert-circle" size={32} color="#EF5350" style={{ marginBottom: 10 }} />
                  <Text style={styles.errorText}>{result.error}</Text>
                </View>
              ) : (
                <View style={[styles.resultCard, { backgroundColor: cardBg }]}>
                  {/* Success header */}
                  <LinearGradient colors={['rgba(102,187,106,0.15)', 'rgba(102,187,106,0.05)']} style={styles.resultHeaderBg}>
                    <Ionicons name="checkmark-circle" size={26} color="#66BB6A" style={{ marginRight: 10 }} />
                    <Text style={[styles.resultTitle, { color: textColor }]}>Analysis Complete</Text>
                  </LinearGradient>

                  {/* Disease + Risk */}
                  <View style={styles.diseaseRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.diseaseLabel, { color: textColor }]}>{result.predictedClass}</Text>
                      <Text style={[styles.diseaseDate, { color: subColor }]}>{result.date}</Text>
                    </View>
                    <View style={[styles.riskBadge, { backgroundColor: riskStyle.bg }]}>
                      <View style={[styles.riskDot, { backgroundColor: riskStyle.color }]} />
                      <Text style={[styles.riskText, { color: riskStyle.color }]}>{result.riskLevel} Risk</Text>
                    </View>
                  </View>

                  {/* Confidence */}
                  <View style={styles.confSection}>
                    <View style={styles.confLabelRow}>
                      <Text style={[styles.confLabel, { color: subColor }]}>Confidence Score</Text>
                      <Text style={[styles.confValue, { color: riskStyle.color }]}>{result.confidence}%</Text>
                    </View>
                    <View style={styles.progressBg}>
                      <Animated.View style={[styles.progressFill, {
                        width: progressAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
                        backgroundColor: riskStyle.color,
                      }]} />
                    </View>
                  </View>

                  {/* AI Report Section - Prominent display */}
                  <View style={[styles.aiReportSection, { backgroundColor: darkMode ? 'rgba(66,165,245,0.08)' : '#EFF6FF' }]}>
                    <View style={styles.aiReportHeader}>
                      <LinearGradient colors={['#42A5F5', '#1565C0']} style={styles.aiReportBadge}>
                        <Ionicons name="sparkles" size={14} color="#fff" />
                        <Text style={styles.aiReportBadgeText}>AI REPORT</Text>
                      </LinearGradient>
                    </View>
                    <Text style={[styles.aiReportText, { color: darkMode ? 'rgba(255,255,255,0.85)' : '#334155' }]}>
                      {formatReport(result.aiReport)}
                    </Text>
                  </View>

                  {/* Download */}
                  <TouchableOpacity style={styles.reportBtn} onPress={downloadReport} disabled={reportLoading}>
                    <LinearGradient colors={['#42A5F5', '#1565C0']} style={styles.reportGradient}>
                      {reportLoading ? (
                        <>
                          <ActivityIndicator color="#fff" style={{ marginRight: 10 }} />
                          <Text style={styles.reportBtnText}>Generating PDF...</Text>
                        </>
                      ) : (
                        <>
                          <Ionicons name="download-outline" size={20} color="#fff" style={{ marginRight: 8 }} />
                          <Text style={styles.reportBtnText}>Download PDF Report</Text>
                        </>
                      )}
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              )}
            </Animated.View>
          )}
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 55, paddingBottom: 18, paddingHorizontal: 20, overflow: 'hidden' },
  headerCircle: { position: 'absolute', width: 160, height: 160, borderRadius: 80, backgroundColor: 'rgba(66,165,245,0.08)', top: -50, right: -30 },
  backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  headerTextWrap: { alignItems: 'center' },
  headerTitle: { color: '#fff', fontSize: 17, fontWeight: '800' },
  headerSub: { color: 'rgba(255,255,255,0.6)', fontSize: 11, marginTop: 2 },
  scroll: { padding: 20, paddingBottom: 100 },
  imageCard: { borderRadius: 24, overflow: 'hidden', marginBottom: 16, elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 10, borderWidth: 1, borderColor: 'rgba(0,0,0,0.03)' },
  image: { width: '100%', height: 280 },
  scanOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.4)', alignItems: 'center', justifyContent: 'center' },
  scanLine: { position: 'absolute', top: 0, left: 0, right: 0, height: 2, backgroundColor: '#42A5F5' },
  scanText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  imagePlaceholder: { height: 240, alignItems: 'center', justifyContent: 'center' },
  placeholderIcon: { width: 80, height: 80, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  placeholderText: { fontSize: 17, fontWeight: '700', marginBottom: 6 },
  placeholderSub: { fontSize: 13 },
  btnRow: { flexDirection: 'row', marginBottom: 14 },
  uploadBtn: { flex: 1, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(66,165,245,0.25)', marginRight: 12 },
  uploadGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 15 },
  uploadBtnText: { color: '#42A5F5', fontWeight: '700', fontSize: 15 },
  analyzeBtn: { borderRadius: 18, overflow: 'hidden', marginBottom: 20, elevation: 6, shadowColor: '#1565C0', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 10 },
  analyzeBtnDisabled: { elevation: 0, shadowOpacity: 0 },
  analyzeGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 18 },
  analyzeBtnText: { color: '#fff', fontSize: 17, fontWeight: '800' },
  errorCard: { borderRadius: 20, padding: 28, alignItems: 'center', elevation: 3, borderWidth: 1, borderColor: 'rgba(0,0,0,0.03)' },
  errorText: { color: '#EF5350', fontSize: 14, textAlign: 'center', lineHeight: 20 },
  resultCard: { borderRadius: 24, overflow: 'hidden', elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 10, borderWidth: 1, borderColor: 'rgba(0,0,0,0.03)' },
  resultHeaderBg: { flexDirection: 'row', alignItems: 'center', padding: 18 },
  resultTitle: { fontSize: 17, fontWeight: '800' },
  diseaseRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, paddingBottom: 16 },
  diseaseLabel: { fontSize: 20, fontWeight: '800', marginBottom: 4 },
  diseaseDate: { fontSize: 12 },
  riskBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20 },
  riskDot: { width: 7, height: 7, borderRadius: 4, marginRight: 6 },
  riskText: { fontWeight: '700', fontSize: 13 },
  confSection: { paddingHorizontal: 18, paddingBottom: 16 },
  confLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  confLabel: { fontSize: 13, fontWeight: '600' },
  confValue: { fontSize: 15, fontWeight: '800' },
  progressBg: { height: 8, backgroundColor: 'rgba(0,0,0,0.08)', borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4 },
  aiReportSection: { marginHorizontal: 18, marginBottom: 16, borderRadius: 18, padding: 18, borderWidth: 1, borderColor: 'rgba(66,165,245,0.15)' },
  aiReportHeader: { marginBottom: 12 },
  aiReportBadge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  aiReportBadgeText: { color: '#fff', fontSize: 10, fontWeight: '900', letterSpacing: 1, marginLeft: 6 },
  aiReportText: { fontSize: 14, lineHeight: 24, fontWeight: '500' },
  reportBtn: { margin: 18, borderRadius: 16, overflow: 'hidden', elevation: 4, shadowColor: '#1565C0', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 8 },
  reportGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16 },
  reportBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
