import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Animated, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';

export default function AuthScreen({ navigation, route }) {
  const initMode = route?.params?.mode || 'login';
  const [mode, setMode] = useState(initMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useApp();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 60, friction: 10, useNativeDriver: true }),
    ]).start();
  }, [mode]);

  const switchMode = (m) => {
    fadeAnim.setValue(0);
    slideAnim.setValue(30);
    setMode(m);
    setError('');
  };

  const handleSubmit = async () => {
    setError('');
    if (!email || !password || (mode === 'signup' && !name)) {
      setError('Please fill in all fields.');
      return;
    }
    setLoading(true);
    await new Promise(r => setTimeout(r, 1000));
    login({ name: name || email.split('@')[0], email });
    setLoading(false);
    navigation.replace('Main');
  };

  return (
    <LinearGradient colors={['#0A1628', '#0D2B5E', '#1565C0']} style={styles.container}>
      <View style={styles.circle1} />
      <View style={styles.circle2} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1, width: '100%' }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>

          <Animated.View style={[styles.card, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            <LinearGradient colors={['rgba(255,255,255,0.12)', 'rgba(255,255,255,0.04)']} style={styles.glassCard}>
              {/* Header */}
              <View style={styles.logoRow}>
                <LinearGradient colors={['#42A5F5', '#1565C0']} style={styles.logoIcon}>
                  <Ionicons name="scan" size={28} color="#fff" />
                </LinearGradient>
                <Text style={styles.appName}>DermAI</Text>
              </View>

              <Text style={styles.title}>{mode === 'login' ? 'Welcome Back' : 'Create Account'}</Text>
              <Text style={styles.subtitle}>{mode === 'login' ? 'Sign in to continue' : 'Start your health journey'}</Text>

              {/* Tab switcher */}
              <View style={styles.tabRow}>
                {['login', 'signup'].map(m => (
                  <TouchableOpacity key={m} style={[styles.tab, mode === m && styles.tabActive]} onPress={() => switchMode(m)}>
                    <Text style={[styles.tabText, mode === m && styles.tabTextActive]}>{m === 'login' ? 'Sign In' : 'Sign Up'}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Fields */}
              {mode === 'signup' && (
                <View style={styles.inputWrap}>
                  <Ionicons name="person-outline" size={20} color="#64B5F6" style={styles.inputIcon} />
                  <TextInput style={styles.input} placeholder="Full Name" placeholderTextColor="rgba(255,255,255,0.4)" value={name} onChangeText={setName} />
                </View>
              )}

              <View style={styles.inputWrap}>
                <Ionicons name="mail-outline" size={20} color="#64B5F6" style={styles.inputIcon} />
                <TextInput style={styles.input} placeholder="Email Address" placeholderTextColor="rgba(255,255,255,0.4)" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
              </View>

              <View style={styles.inputWrap}>
                <Ionicons name="lock-closed-outline" size={20} color="#64B5F6" style={styles.inputIcon} />
                <TextInput style={[styles.input, { flex: 1 }]} placeholder="Password" placeholderTextColor="rgba(255,255,255,0.4)" value={password} onChangeText={setPassword} secureTextEntry={!showPass} />
                <TouchableOpacity onPress={() => setShowPass(p => !p)} style={{ paddingRight: 16 }}>
                  <Ionicons name={showPass ? 'eye-off-outline' : 'eye-outline'} size={20} color="rgba(255,255,255,0.5)" />
                </TouchableOpacity>
              </View>

              {error ? <Text style={styles.errorText}>{error}</Text> : null}

              <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={loading}>
                <LinearGradient colors={['#42A5F5', '#1565C0']} style={styles.submitGradient}>
                  {loading ? <ActivityIndicator color="#fff" /> : (
                    <>
                      <Text style={styles.submitText}>{mode === 'login' ? 'Sign In' : 'Create Account'}</Text>
                      <Ionicons name="arrow-forward" size={20} color="#fff" style={{ marginLeft: 8 }} />
                    </>
                  )}
                </LinearGradient>
              </TouchableOpacity>

              <View style={styles.switchRow}>
                <Text style={styles.switchText}>{mode === 'login' ? "Don't have an account? " : 'Already have an account? '}</Text>
                <TouchableOpacity onPress={() => switchMode(mode === 'login' ? 'signup' : 'login')}>
                  <Text style={styles.switchLink}>{mode === 'login' ? 'Sign Up' : 'Sign In'}</Text>
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  circle1: { position: 'absolute', width: 250, height: 250, borderRadius: 125, backgroundColor: 'rgba(66,165,245,0.08)', top: -60, right: -60 },
  circle2: { position: 'absolute', width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(66,165,245,0.06)', bottom: 80, left: -50 },
  scroll: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 60 },
  backBtn: { position: 'absolute', top: 0, left: 0, padding: 8 },
  card: { width: '100%' },
  glassCard: { borderRadius: 28, padding: 28, borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)' },
  logoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  logoIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  appName: { fontSize: 22, fontWeight: '800', color: '#fff', letterSpacing: 1 },
  title: { fontSize: 28, fontWeight: '800', color: '#fff', marginBottom: 6 },
  subtitle: { fontSize: 14, color: 'rgba(255,255,255,0.6)', marginBottom: 24 },
  tabRow: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 12, padding: 4, marginBottom: 24 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
  tabActive: { backgroundColor: 'rgba(66,165,245,0.3)' },
  tabText: { color: 'rgba(255,255,255,0.5)', fontWeight: '600', fontSize: 14 },
  tabTextActive: { color: '#fff' },
  inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', marginBottom: 14 },
  inputIcon: { paddingLeft: 16, paddingRight: 8 },
  input: { flex: 1, color: '#fff', fontSize: 15, paddingVertical: 16, paddingRight: 16 },
  errorText: { color: '#EF5350', fontSize: 13, marginBottom: 12, textAlign: 'center' },
  submitBtn: { borderRadius: 14, overflow: 'hidden', marginTop: 8, marginBottom: 20, elevation: 6, shadowColor: '#1565C0', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 10 },
  submitGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 17 },
  submitIcon: { marginLeft: 8 },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  switchRow: { flexDirection: 'row', justifyContent: 'center' },
  switchText: { color: 'rgba(255,255,255,0.5)', fontSize: 14 },
  switchLink: { color: '#64B5F6', fontSize: 14, fontWeight: '700' },
});
