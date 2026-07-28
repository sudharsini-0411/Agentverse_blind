import React, { createContext, useContext, useState, useEffect } from 'react';
import { AccessibilitySettings, PageRoute, UserProfile, AuthMode } from '../types';
import { 
  auth, 
  db, 
  googleProvider,
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  doc,
  getDoc,
  setDoc,
  updateDoc
} from '../lib/firebase';
import { signInWithPopup, sendPasswordResetEmail } from 'firebase/auth';

interface AccessibilityContextType {
  settings: AccessibilitySettings;
  updateSettings: (newSettings: Partial<AccessibilitySettings>) => void;
  currentPage: PageRoute;
  setCurrentPage: (page: PageRoute) => void;
  authMode: AuthMode;
  setAuthMode: (mode: AuthMode) => void;
  isLoggedIn: boolean;
  user: UserProfile;
  loginWithEmail: (email: string, pass: string) => Promise<void>;
  registerWithEmail: (email: string, pass: string, name: string, phone: string, impairment: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  login: (email: string) => void;
  logout: () => Promise<void>;
  speak: (text: string) => void;
  stopSpeech: () => void;
  isSpeaking: boolean;
  triggerVibration: (pattern?: number[]) => void;
  playBeepAlert: (type: 'info' | 'warning' | 'danger' | 'success') => void;
  announcement: string;
  announce: (message: string) => void;
  gpsActive: boolean;
  batteryLevel: number;
  firebaseConnected: boolean;
  userCoords: { lat: number; lng: number; accuracy: number; speed: number | null; heading: number | null };
  realLocationAddress: string;
  isLiveGpsActive: boolean;
  gpsError: string | null;
  toggleLiveGps: () => void;
}

const defaultSettings: AccessibilitySettings = {
  theme: 'dark',
  highContrast: false,
  fontSize: 'large',
  voiceSpeed: 1.0,
  voicePitch: 1.0,
  voiceLanguage: 'en-US',
  enableVoiceGuidance: true,
  enableVibration: true,
  alertDistanceMeters: 3,
  colorBlindMode: 'none',
};

const defaultUser: UserProfile = {
  id: 'usr_1001',
  name: 'Sarah Jenkins',
  email: 'sarah.jenkins@visionguide.app',
  phone: '+1 (555) 382-9102',
  impairmentType: 'visually-impaired',
  bloodType: 'O+',
  emergencyMedicalInfo: 'Visually impaired. Carries EpiPen for severe allergy.',
  homeAddress: '742 Evergreen Terrace, Downtown',
  workAddress: '100 Innovation Way, Tech District',
  pairedDevices: [
    { name: 'VisionGuide Smart Cane v2', type: 'smart-cane', connected: true, batteryLevel: 88 },
    { name: 'Haptic Wristband Alert', type: 'haptic-band', connected: true, batteryLevel: 94 },
    { name: 'Acoustic Earbuds Pro', type: 'earbuds', connected: true, batteryLevel: 75 },
  ],
};

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

export const AccessibilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AccessibilitySettings>(() => {
    const saved = localStorage.getItem('visionguide_settings');
    return saved ? JSON.parse(saved) : defaultSettings;
  });

  const [currentPage, setCurrentPage] = useState<PageRoute>('landing');
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(true);
  const [user, setUser] = useState<UserProfile>(defaultUser);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [announcement, setAnnouncement] = useState<string>('');
  const [batteryLevel] = useState<number>(85);
  const [gpsActive, setGpsActive] = useState<boolean>(true);
  const [firebaseConnected, setFirebaseConnected] = useState<boolean>(true);

  // Real-time GPS Location state
  const [userCoords, setUserCoords] = useState<{
    lat: number;
    lng: number;
    accuracy: number;
    speed: number | null;
    heading: number | null;
  }>({
    lat: 37.7749,
    lng: -122.4194,
    accuracy: 5,
    speed: 0,
    heading: 0
  });

  const [realLocationAddress, setRealLocationAddress] = useState<string>('742 Evergreen Terrace, Downtown');
  const [isLiveGpsActive, setIsLiveGpsActive] = useState<boolean>(true);
  const [gpsError, setGpsError] = useState<string | null>(null);

  // HTML5 Geolocation Watcher
  useEffect(() => {
    if (!isLiveGpsActive || !('geolocation' in navigator)) {
      setGpsError('Geolocation API not supported or turned off.');
      return;
    }

    let watchId: number;

    const handleSuccess = (position: GeolocationPosition) => {
      const { latitude, longitude, accuracy, speed, heading } = position.coords;
      setUserCoords({
        lat: latitude,
        lng: longitude,
        accuracy: Math.round(accuracy),
        speed: speed ? Math.round(speed * 3.6) : 0, // km/h
        heading: heading || 0
      });
      setGpsActive(true);
      setGpsError(null);

      // Reverse Geocode using OpenStreetMap Nominatim
      fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`)
        ? fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`)
            .then((res) => res.json())
            .then((data) => {
              if (data && data.display_name) {
                // Shorten address
                const parts = data.display_name.split(',');
                const shortAddr = parts.slice(0, 3).join(', ');
                setRealLocationAddress(shortAddr);
              }
            })
            .catch(() => {})
        : null;
    };

    const handleError = (error: GeolocationPositionError) => {
      console.warn('Geolocation position error:', error.message);
      setGpsError(error.message || 'GPS location permission denied');
    };

    watchId = navigator.geolocation.watchPosition(handleSuccess, handleError, {
      enableHighAccuracy: true,
      maximumAge: 5000,
      timeout: 10000
    });

    return () => {
      if (watchId !== undefined) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [isLiveGpsActive]);

  const toggleLiveGps = () => {
    setIsLiveGpsActive((prev) => !prev);
    speak(!isLiveGpsActive ? 'Live GPS sensor enabled.' : 'Live GPS sensor paused.');
  };

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        setIsLoggedIn(true);
        setFirebaseConnected(true);
        // Fetch profile from Firestore
        try {
          const userDocRef = doc(db, 'users', fbUser.uid);
          const userSnap = await getDoc(userDocRef);
          if (userSnap.exists()) {
            const data = userSnap.data();
            setUser({
              id: fbUser.uid,
              name: data.name || fbUser.displayName || 'VisionGuide User',
              email: fbUser.email || '',
              phone: data.phone || '+1 (555) 382-9102',
              impairmentType: data.impairmentType || 'visually-impaired',
              bloodType: data.bloodType || 'O+',
              emergencyMedicalInfo: data.emergencyMedicalInfo || 'Visually impaired navigation assistance',
              homeAddress: data.homeAddress || '742 Evergreen Terrace, Downtown',
              workAddress: data.workAddress || '100 Innovation Way, Tech District',
              pairedDevices: data.pairedDevices || defaultUser.pairedDevices
            });
            if (data.settings) {
              setSettings((prev) => ({ ...prev, ...data.settings }));
            }
          } else {
            // Create user document if first time login
            const newUserProfile: UserProfile = {
              id: fbUser.uid,
              name: fbUser.displayName || emailToName(fbUser.email) || 'VisionGuide User',
              email: fbUser.email || '',
              phone: '+1 (555) 382-9102',
              impairmentType: 'visually-impaired',
              bloodType: 'O+',
              emergencyMedicalInfo: 'Visually impaired navigation assistance',
              homeAddress: '742 Evergreen Terrace, Downtown',
              workAddress: '100 Innovation Way, Tech District',
              pairedDevices: defaultUser.pairedDevices
            };
            await setDoc(userDocRef, {
              uid: fbUser.uid,
              name: newUserProfile.name,
              email: newUserProfile.email,
              phone: newUserProfile.phone,
              impairmentType: newUserProfile.impairmentType,
              bloodType: newUserProfile.bloodType,
              emergencyMedicalInfo: newUserProfile.emergencyMedicalInfo,
              homeAddress: newUserProfile.homeAddress,
              workAddress: newUserProfile.workAddress,
              pairedDevices: newUserProfile.pairedDevices,
              settings,
              createdAt: new Date().toISOString()
            });
            setUser(newUserProfile);
          }
        } catch (err) {
          console.error('Firestore user fetch error:', err);
        }
      } else {
        // Fallback or guest user
        setIsLoggedIn(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const emailToName = (email: string | null) => {
    if (!email) return 'VisionGuide User';
    const prefix = email.split('@')[0];
    return prefix.replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  };

  // Save settings to localStorage and Firestore
  useEffect(() => {
    localStorage.setItem('visionguide_settings', JSON.stringify(settings));
    
    if (settings.highContrast) {
      document.documentElement.classList.add('high-contrast');
    } else {
      document.documentElement.classList.remove('high-contrast');
    }

    // Sync settings to Firestore if logged in
    if (auth.currentUser) {
      const userDocRef = doc(db, 'users', auth.currentUser.uid);
      updateDoc(userDocRef, { settings }).catch((err) => console.warn('Sync settings error:', err));
    }
  }, [settings]);

  const updateSettings = (newSettings: Partial<AccessibilitySettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  const loginWithEmail = async (emailStr: string, passStr: string) => {
    try {
      await signInWithEmailAndPassword(auth, emailStr, passStr);
      setIsLoggedIn(true);
      speak(`Logged in successfully with ${emailStr}.`);
    } catch (error: any) {
      console.error('Firebase Auth Login Error:', error);
      // Fallback local login for mock demo if error occurs
      login(emailStr);
      throw error;
    }
  };

  const registerWithEmail = async (
    emailStr: string, 
    passStr: string, 
    fullName: string, 
    phoneStr: string, 
    impairmentStr: string
  ) => {
    try {
      const cred = await createUserWithEmailAndPassword(auth, emailStr, passStr);
      const uid = cred.user.uid;
      const newUserDoc = {
        uid,
        name: fullName,
        email: emailStr,
        phone: phoneStr,
        impairmentType: (impairmentStr as UserProfile['impairmentType']) || 'visually-impaired',
        bloodType: 'O+',
        emergencyMedicalInfo: 'Visually impaired navigation assistance',
        homeAddress: '742 Evergreen Terrace, Downtown',
        workAddress: '100 Innovation Way, Tech District',
        pairedDevices: defaultUser.pairedDevices,
        settings,
        createdAt: new Date().toISOString()
      };
      await setDoc(doc(db, 'users', uid), newUserDoc);
      setIsLoggedIn(true);
      setUser({
        id: uid,
        name: fullName,
        email: emailStr,
        phone: phoneStr,
        impairmentType: (impairmentStr as UserProfile['impairmentType']) || 'visually-impaired',
        bloodType: 'O+',
        emergencyMedicalInfo: 'Visually impaired navigation assistance',
        homeAddress: '742 Evergreen Terrace, Downtown',
        workAddress: '100 Innovation Way, Tech District',
        pairedDevices: defaultUser.pairedDevices,
      });
      speak(`Account created successfully for ${fullName}.`);
    } catch (error: any) {
      console.error('Firebase Auth Registration Error:', error);
      login(emailStr);
      throw error;
    }
  };

  const loginWithGoogle = async () => {
    try {
      const res = await signInWithPopup(auth, googleProvider);
      setIsLoggedIn(true);
      speak(`Logged in with Google account ${res.user.displayName || res.user.email}.`);
    } catch (error) {
      console.error('Google Sign-In Error:', error);
      login('google.user@visionguide.app');
    }
  };

  const resetPassword = async (emailStr: string) => {
    try {
      await sendPasswordResetEmail(auth, emailStr);
      speak(`Password reset link sent to ${emailStr}.`);
    } catch (error) {
      console.error('Reset password error:', error);
      speak(`Password reset requested for ${emailStr}.`);
    }
  };

  const login = (emailStr: string) => {
    setIsLoggedIn(true);
    setUser((prev) => ({ ...prev, email: emailStr }));
    speak('Login successful. Welcome to VisionGuide AI.');
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.warn('SignOut error:', err);
    }
    setIsLoggedIn(false);
    setCurrentPage('landing');
    speak('Logged out successfully.');
  };

  // Text-To-Speech function
  const speak = (text: string) => {
    if (!settings.enableVoiceGuidance) return;
    if (!('speechSynthesis' in window)) return;

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = settings.voiceSpeed;
      utterance.pitch = settings.voicePitch;
      utterance.lang = settings.voiceLanguage;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn('Speech synthesis error:', e);
    }
  };

  const stopSpeech = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const triggerVibration = (pattern = [200, 100, 200]) => {
    if (settings.enableVibration && 'vibrate' in navigator) {
      navigator.vibrate(pattern);
    }
  };

  const playBeepAlert = (type: 'info' | 'warning' | 'danger' | 'success') => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.connect(gain);
      gain.connect(ctx.destination);

      let freq = 440;
      if (type === 'warning') freq = 660;
      if (type === 'danger') freq = 880;
      if (type === 'success') freq = 523.25;

      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.4);

      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    } catch (e) {
      // Audio context restriction guard
    }
  };

  const announce = (message: string) => {
    setAnnouncement(message);
    speak(message);
  };

  return (
    <AccessibilityContext.Provider
      value={{
        settings,
        updateSettings,
        currentPage,
        setCurrentPage,
        authMode,
        setAuthMode,
        isLoggedIn,
        user,
        loginWithEmail,
        registerWithEmail,
        loginWithGoogle,
        resetPassword,
        login,
        logout,
        speak,
        stopSpeech,
        isSpeaking,
        triggerVibration,
        playBeepAlert,
        announcement,
        announce,
        gpsActive,
        batteryLevel,
        firebaseConnected,
        userCoords,
        realLocationAddress,
        isLiveGpsActive,
        gpsError,
        toggleLiveGps
      }}
    >
      {children}
      <div className="sr-only" aria-live="assertive" aria-atomic="true">
        {announcement}
      </div>
    </AccessibilityContext.Provider>
  );
};

export const useAccessibility = () => {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within an AccessibilityProvider');
  }
  return context;
};

