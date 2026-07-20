import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const AppContext = createContext();
const FIREBASE_URL = 'https://skincancerdetection-fd1c3-default-rtdb.firebaseio.com';

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const [history, setHistory] = useState([]);
  const [isPro, setIsPro] = useState(false);

  // Helper to get a safe firebase key from email
  const getUserKey = (email) => {
    if (!email) return 'anonymous';
    return email.replace(/[.#$\[\]]/g, '_');
  };

  // Sync current state up to Firebase
  const syncToFirebase = async (currentUser, currentDark, currentHistory, currentPro) => {
    if (!currentUser || !currentUser.email) return;
    const userKey = getUserKey(currentUser.email);
    try {
      await axios.put(`${FIREBASE_URL}/users/${userKey}.json`, {
        user: currentUser,
        darkMode: currentDark,
        history: currentHistory,
        isPro: currentPro,
        lastSynced: new Date().toISOString()
      });
      console.log('Successfully synced to Firebase.');
    } catch (e) {
      console.log('Firebase sync error:', e);
    }
  };

  // Fetch from Firebase to restore cross-device
  const fetchFromFirebase = async (email) => {
    const userKey = getUserKey(email);
    try {
      const res = await axios.get(`${FIREBASE_URL}/users/${userKey}.json`);
      return res.data;
    } catch (e) {
      console.log('Firebase fetch error:', e);
      return null;
    }
  };

  // Load persisted local data on app start
  useEffect(() => {
    const loadData = async () => {
      try {
        const storedUser = await AsyncStorage.getItem('user');
        const storedDarkMode = await AsyncStorage.getItem('darkMode');
        const storedHistory = await AsyncStorage.getItem('history');
        const storedIsPro = await AsyncStorage.getItem('isPro');

        let u = null, d = false, h = [], p = false;
        if (storedUser) { u = JSON.parse(storedUser); setUser(u); }
        if (storedDarkMode) { d = JSON.parse(storedDarkMode); setDarkMode(d); }
        if (storedHistory) { h = JSON.parse(storedHistory); setHistory(h); }
        if (storedIsPro) { p = JSON.parse(storedIsPro); setIsPro(p); }

        // If we have a user locally, try to pull latest from Firebase silently
        if (u && u.email) {
          const remote = await fetchFromFirebase(u.email);
          if (remote) {
            setUser(remote.user || u);
            setDarkMode(remote.darkMode || d);
            setHistory(remote.history || h);
            setIsPro(remote.isPro || p);
            
            await AsyncStorage.setItem('user', JSON.stringify(remote.user || u));
            await AsyncStorage.setItem('darkMode', JSON.stringify(remote.darkMode || d));
            await AsyncStorage.setItem('history', JSON.stringify(remote.history || h));
            await AsyncStorage.setItem('isPro', JSON.stringify(remote.isPro || p));
          }
        }
      } catch (e) {
        console.log('Error loading data:', e);
      }
    };
    loadData();
  }, []);

  const login = async (userData) => {
    let finalUser = userData;
    let finalDark = darkMode;
    let finalHist = history;
    let finalPro = isPro;

    // Pull from firebase on fresh login
    const remote = await fetchFromFirebase(userData.email);
    if (remote) {
      finalUser = remote.user || userData;
      finalDark = remote.darkMode || false;
      finalHist = remote.history || [];
      finalPro = remote.isPro || false;
    }

    setUser(finalUser);
    setDarkMode(finalDark);
    setHistory(finalHist);
    setIsPro(finalPro);

    await AsyncStorage.setItem('user', JSON.stringify(finalUser));
    await AsyncStorage.setItem('darkMode', JSON.stringify(finalDark));
    await AsyncStorage.setItem('history', JSON.stringify(finalHist));
    await AsyncStorage.setItem('isPro', JSON.stringify(finalPro));

    if (!remote) {
      syncToFirebase(finalUser, finalDark, finalHist, finalPro);
    }
  };

  const logout = async () => {
    setUser(null);
    setIsPro(false);
    setHistory([]);
    await AsyncStorage.multiRemove(['user', 'isPro', 'history']);
  };

  const updateUser = async (updates) => {
    const updated = { ...user, ...updates };
    setUser(updated);
    await AsyncStorage.setItem('user', JSON.stringify(updated));
    syncToFirebase(updated, darkMode, history, isPro);
  };

  const toggleDark = async () => {
    const newVal = !darkMode;
    setDarkMode(newVal);
    await AsyncStorage.setItem('darkMode', JSON.stringify(newVal));
    syncToFirebase(user, newVal, history, isPro);
  };

  const addHistory = async (item) => {
    const updated = [item, ...history];
    setHistory(updated);
    await AsyncStorage.setItem('history', JSON.stringify(updated));
    syncToFirebase(user, darkMode, updated, isPro);
  };

  const clearHistory = async () => {
    setHistory([]);
    await AsyncStorage.removeItem('history');
    syncToFirebase(user, darkMode, [], isPro);
  };

  const upgradeToPro = async () => {
    setIsPro(true);
    await AsyncStorage.setItem('isPro', JSON.stringify(true));
    syncToFirebase(user, darkMode, history, true);
  };

  return (
    <AppContext.Provider value={{
      user, login, logout, updateUser,
      darkMode, toggleDark,
      history, addHistory, clearHistory,
      isPro, upgradeToPro,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
