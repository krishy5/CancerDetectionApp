import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, KeyboardAvoidingView, Platform, Animated, ActivityIndicator
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import axios from 'axios';

const GEMINI_API_KEY = 'YOUR_GEMINI_API_KEY_HERE'; // Replace with your actual key
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;

const QUICK_QUESTIONS = [
  'What is melanoma?',
  'Signs of skin cancer?',
  'How to prevent skin cancer?',
  'When to see a doctor?',
  'Is my mole dangerous?',
  'SPF recommendations?',
];

const SYSTEM_PROMPT = `You are DermAI Assistant, an AI-powered dermatology health assistant inside a skin cancer detection mobile app called DermAI. Your role:

1. Answer questions about skin health, skin cancer types (Melanoma, Basal Cell Carcinoma, Squamous Cell Carcinoma), symptoms, precautions, and general dermatology.
2. Be empathetic, professional, and concise. Keep responses under 120 words.
3. Always remind users that you are NOT a substitute for professional medical advice when giving health-related answers.
4. If asked non-dermatology questions, politely redirect to skin health topics.
5. Use bullet points and clear formatting when listing symptoms or tips.
6. You can also help users understand how to use the DermAI app (upload images, view history, download reports, consult doctors with Pro subscription).`;

export default function ChatScreen({ navigation }) {
  const { darkMode, history } = useApp();
  const [messages, setMessages] = useState([
    { id: 1, text: "Hello! I'm your DermAI Assistant 👋\n\nI'm powered by Google Gemini AI and can help you with:\n\n• Skin health questions\n• Understanding your scan results\n• Precaution tips\n• App navigation help\n\nHow can I help you today?", isBot: true }
  ]);
  const [conversationHistory, setConversationHistory] = useState([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  }, []);

  const sendMessage = async (text) => {
    const msg = text || input.trim();
    if (!msg || typing) return;
    setInput('');

    const userMsg = { id: Date.now(), text: msg, isBot: false };
    setMessages(p => [...p, userMsg]);
    setTyping(true);

    // Build conversation with context
    const updatedHistory = [
      ...conversationHistory,
      { role: 'user', parts: [{ text: msg }] }
    ];

    try {
      // Add context about user's scan history if relevant
      let contextNote = '';
      if (history.length > 0) {
        const latest = history[0];
        contextNote = `\n\nContext: The user has ${history.length} past scan(s). Their most recent scan detected "${latest.disease}" with ${latest.confidence}% confidence on ${latest.date}.`;
      }

      const res = await axios.post(GEMINI_URL, {
        systemInstruction: {
          parts: [{ text: SYSTEM_PROMPT + contextNote }]
        },
        contents: updatedHistory,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 300,
          topP: 0.9,
        }
      }, { timeout: 15000 });

      const botText = res.data.candidates[0].content.parts[0].text;

      const botMsg = { id: Date.now() + 1, text: botText.trim(), isBot: true };
      setMessages(p => [...p, botMsg]);

      // Update conversation history for context
      setConversationHistory([
        ...updatedHistory,
        { role: 'model', parts: [{ text: botText.trim() }] }
      ]);
    } catch (e) {
      console.log('Gemini error:', e.response?.data || e.message);
      const errDetail = e.response?.data?.error?.message || e.message;
      const errorMsg = { id: Date.now() + 1, text: `API Error: ${errDetail}\n\nIt seems the Gemini API key is not valid or there is a network issue.`, isBot: true };
      setMessages(p => [...p, errorMsg]);
    } finally {
      setTyping(false);
    }
  };

  const clearChat = () => {
    setMessages([
      { id: Date.now(), text: "Chat cleared! How can I help you?", isBot: true }
    ]);
    setConversationHistory([]);
  };

  const bg = darkMode ? '#070C15' : '#F4F7FC';
  const cardBg = darkMode ? 'rgba(255,255,255,0.04)' : '#fff';
  const textColor = darkMode ? '#fff' : '#0F2646';

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      {/* Header */}
      <LinearGradient colors={['#0A1628', '#103F78']} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <LinearGradient colors={['#42A5F5', '#1565C0']} style={styles.botAvatar}>
            <Ionicons name="sparkles" size={18} color="#fff" />
          </LinearGradient>
          <View>
            <Text style={styles.headerTitle}>AI Assistant</Text>
            <View style={styles.poweredRow}>
              <View style={styles.onlineDot} />
              <Text style={styles.headerSub}>Powered by Gemini</Text>
            </View>
          </View>
        </View>
        <TouchableOpacity onPress={clearChat} style={styles.clearBtn}>
          <Ionicons name="refresh-outline" size={20} color="#fff" />
        </TouchableOpacity>
      </LinearGradient>

      <Animated.View style={[{ flex: 1 }, { opacity: fadeAnim }]}>
        <ScrollView
          ref={scrollRef}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.messagesContainer}
        >
          {/* Quick questions */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.quickRow} contentContainerStyle={{ paddingHorizontal: 16 }}>
            {QUICK_QUESTIONS.map((q, i) => (
              <TouchableOpacity key={i} style={styles.quickChip} onPress={() => sendMessage(q)}>
                <Text style={styles.quickChipText}>{q}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {messages.map((msg) => (
            <View key={msg.id} style={[styles.msgRow, msg.isBot ? styles.botRow : styles.userRow]}>
              {msg.isBot && (
                <LinearGradient colors={['#1565C0', '#42A5F5']} style={styles.botIcon}>
                  <Ionicons name="sparkles" size={12} color="#fff" />
                </LinearGradient>
              )}
              <View style={[
                styles.bubble,
                msg.isBot
                  ? [styles.botBubble, { backgroundColor: cardBg }]
                  : styles.userBubble
              ]}>
                <Text style={[styles.bubbleText, { color: msg.isBot ? textColor : '#fff' }]}>{msg.text}</Text>
              </View>
            </View>
          ))}

          {typing && (
            <View style={[styles.msgRow, styles.botRow]}>
              <LinearGradient colors={['#1565C0', '#42A5F5']} style={styles.botIcon}>
                <Ionicons name="sparkles" size={12} color="#fff" />
              </LinearGradient>
              <View style={[styles.bubble, styles.botBubble, { backgroundColor: cardBg }]}>
                <View style={styles.typingRow}>
                  <ActivityIndicator size="small" color="#42A5F5" />
                  <Text style={[styles.typingText, { color: textColor }]}>Thinking...</Text>
                </View>
              </View>
            </View>
          )}
        </ScrollView>

        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={[styles.inputBar, { backgroundColor: cardBg }]}>
            <TextInput
              style={[styles.input, { color: textColor }]}
              placeholder="Ask about skin health..."
              placeholderTextColor="rgba(128,128,128,0.6)"
              value={input}
              onChangeText={setInput}
              onSubmitEditing={() => sendMessage()}
              multiline
              editable={!typing}
            />
            <TouchableOpacity style={styles.sendBtn} onPress={() => sendMessage()} disabled={!input.trim() || typing}>
              <LinearGradient colors={input.trim() && !typing ? ['#42A5F5', '#1565C0'] : ['#90A4AE', '#78909C']} style={styles.sendGradient}>
                <Ionicons name="send" size={18} color="#fff" />
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 55, paddingBottom: 18, paddingHorizontal: 20 },
  backBtn: { width: 42, height: 42, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  headerCenter: { flexDirection: 'row', alignItems: 'center' },
  botAvatar: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  headerTitle: { color: '#fff', fontSize: 17, fontWeight: '800' },
  poweredRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  onlineDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#66BB6A', marginRight: 5 },
  headerSub: { color: 'rgba(255,255,255,0.6)', fontSize: 11, fontWeight: '600' },
  clearBtn: { width: 42, height: 42, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' },
  messagesContainer: { padding: 16, paddingBottom: 20 },
  quickRow: { marginBottom: 16, marginHorizontal: -16 },
  quickChip: { backgroundColor: 'rgba(66,165,245,0.12)', borderWidth: 1, borderColor: 'rgba(66,165,245,0.25)', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 20, marginRight: 8 },
  quickChipText: { color: '#42A5F5', fontSize: 13, fontWeight: '700' },
  msgRow: { flexDirection: 'row', marginBottom: 14, alignItems: 'flex-end' },
  botRow: { justifyContent: 'flex-start' },
  userRow: { justifyContent: 'flex-end' },
  botIcon: { width: 28, height: 28, borderRadius: 9, alignItems: 'center', justifyContent: 'center', marginRight: 8, marginBottom: 2 },
  bubble: { maxWidth: '78%', padding: 16, borderRadius: 20 },
  botBubble: { borderBottomLeftRadius: 6, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, borderWidth: 1, borderColor: 'rgba(0,0,0,0.03)' },
  userBubble: { backgroundColor: '#1565C0', borderBottomRightRadius: 6 },
  bubbleText: { fontSize: 14, lineHeight: 22 },
  typingRow: { flexDirection: 'row', alignItems: 'center' },
  typingText: { marginLeft: 10, fontSize: 14, fontWeight: '600' },
  inputBar: { flexDirection: 'row', alignItems: 'flex-end', margin: 12, borderRadius: 22, paddingHorizontal: 16, paddingVertical: 10, elevation: 6, shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.1, shadowRadius: 10, borderWidth: 1, borderColor: 'rgba(0,0,0,0.03)' },
  input: { flex: 1, fontSize: 15, maxHeight: 100, marginRight: 10 },
  sendBtn: { borderRadius: 16, overflow: 'hidden' },
  sendGradient: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
