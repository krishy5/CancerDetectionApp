import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const { height } = Dimensions.get('window');

export default function WelcomeScreen({ navigation }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 50, friction: 8, useNativeDriver: true }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.08, duration: 1500, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 1500, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <LinearGradient colors={['#0A1628', '#0D2B5E', '#1565C0']} style={styles.container}>
      <View style={styles.circle1} />
      <View style={styles.circle2} />

      <Animated.View style={[styles.content, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
        <Animated.View style={[styles.logoContainer, { transform: [{ scale: pulse }] }]}>
          <LinearGradient colors={['rgba(255,255,255,0.25)', 'rgba(255,255,255,0.08)']} style={styles.logoGlass}>
            <Ionicons name="scan" size={56} color="#fff" />
          </LinearGradient>
        </Animated.View>

        <Text style={styles.appName}>DermAI</Text>
        <Text style={styles.tagline}>Advanced Skin Cancer Detection{'\n'}Powered by Artificial Intelligence</Text>

        <View style={styles.pillRow}>
          <View style={styles.pill}><Text style={styles.pillText}>AI Powered</Text></View>
          <View style={[styles.pill, styles.pillMid]}><Text style={styles.pillText}>99% Accurate</Text></View>
          <View style={styles.pill}><Text style={styles.pillText}>Instant</Text></View>
        </View>

        <LinearGradient colors={['rgba(255,255,255,0.15)', 'rgba(255,255,255,0.05)']} style={styles.glassCard}>
          <View style={styles.illustrationRow}>
            <View style={styles.illustrationItem}>
              <View style={styles.illustrationIcon}><Ionicons name="camera" size={22} color="#64B5F6" /></View>
              <Text style={styles.illustrationLabel}>Capture</Text>
            </View>
            <Ionicons name="arrow-forward" size={16} color="rgba(255,255,255,0.4)" style={styles.arrow} />
            <View style={styles.illustrationItem}>
              <View style={styles.illustrationIcon}><Ionicons name="analytics" size={22} color="#64B5F6" /></View>
              <Text style={styles.illustrationLabel}>Analyze</Text>
            </View>
            <Ionicons name="arrow-forward" size={16} color="rgba(255,255,255,0.4)" style={styles.arrow} />
            <View style={styles.illustrationItem}>
              <View style={styles.illustrationIcon}><Ionicons name="document-text" size={22} color="#64B5F6" /></View>
              <Text style={styles.illustrationLabel}>Report</Text>
            </View>
          </View>
        </LinearGradient>

        <TouchableOpacity style={styles.primaryBtn} onPress={() => navigation.navigate('Auth', { mode: 'signup' })}>
          <LinearGradient colors={['#42A5F5', '#1565C0']} style={styles.btnGradient}>
            <Text style={styles.primaryBtnText}>Get Started</Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity style={styles.secondaryBtn} onPress={() => navigation.navigate('Auth', { mode: 'login' })}>
          <Text style={styles.secondaryBtnText}>Already have an account? </Text>
          <Text style={styles.secondaryBtnLink}>Sign In</Text>
        </TouchableOpacity>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  circle1: { position: 'absolute', width: 300, height: 300, borderRadius: 150, backgroundColor: 'rgba(66,165,245,0.08)', top: -80, right: -80 },
  circle2: { position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(66,165,245,0.06)', bottom: 100, left: -60 },
  content: { alignItems: 'center', paddingHorizontal: 28, width: '100%' },
  logoContainer: { marginBottom: 20 },
  logoGlass: { width: 100, height: 100, borderRadius: 30, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  appName: { fontSize: 42, fontWeight: '800', color: '#fff', marginBottom: 12 },
  tagline: { fontSize: 15, color: 'rgba(255,255,255,0.7)', textAlign: 'center', lineHeight: 22, marginBottom: 24 },
  pillRow: { flexDirection: 'row', marginBottom: 28 },
  pill: { backgroundColor: 'rgba(255,255,255,0.12)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  pillMid: { marginHorizontal: 8 },
  pillText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  glassCard: { borderRadius: 20, padding: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)', width: '100%', marginBottom: 36 },
  illustrationRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  illustrationItem: { alignItems: 'center' },
  illustrationIcon: { width: 48, height: 48, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  illustrationLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 11, fontWeight: '600' },
  arrow: { marginHorizontal: 8 },
  primaryBtn: { width: '100%', borderRadius: 16, overflow: 'hidden', marginBottom: 16 },
  btnGradient: { alignItems: 'center', justifyContent: 'center', paddingVertical: 18 },
  primaryBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  secondaryBtn: { flexDirection: 'row', alignItems: 'center' },
  secondaryBtnText: { color: 'rgba(255,255,255,0.6)', fontSize: 14 },
  secondaryBtnLink: { color: '#64B5F6', fontSize: 14, fontWeight: '700' },
});
