export type PageRoute = 
  | 'landing' 
  | 'auth' 
  | 'dashboard' 
  | 'live-navigation' 
  | 'voice-assistant' 
  | 'object-detection' 
  | 'emergency-sos' 
  | 'nearby-services' 
  | 'accessibility-settings' 
  | 'user-profile';

export type AuthMode = 'login' | 'signup' | 'forgot-password';

export interface AccessibilitySettings {
  theme: 'dark' | 'light';
  highContrast: boolean;
  fontSize: 'normal' | 'large' | 'xlarge';
  voiceSpeed: number; // 0.5 to 2.0
  voicePitch: number; // 0.5 to 1.5
  voiceLanguage: string;
  enableVoiceGuidance: boolean;
  enableVibration: boolean;
  alertDistanceMeters: number; // e.g. 3m, 5m, 10m
  colorBlindMode: 'none' | 'protanopia' | 'deuteranopia' | 'tritanopia';
}

export interface DetectedObject {
  id: string;
  label: string;
  confidence: number; // 0-100
  distance: string; // e.g., "1.2m"
  severity: 'safe' | 'info' | 'warning' | 'danger';
  bbox?: number[]; // [ymin, xmin, ymax, xmax] in %
  speechDescription?: string;
  category: 'obstacle' | 'vehicle' | 'pedestrian' | 'sign' | 'structure';
}

export interface NearbyPlace {
  id: string;
  name: string;
  category: 'hospital' | 'pharmacy' | 'bus_stop' | 'railway' | 'atm' | 'restroom' | 'police';
  distanceMeters: number;
  formattedDistance: string;
  estimatedTimeMin: number;
  address: string;
  isOpenNow: boolean;
  phoneNumber?: string;
  rating?: number;
  lat: number;
  lng: number;
  accessibleFeatures: string[];
}

export interface EmergencyContact {
  id: string;
  name: string;
  relation: string;
  phone: string;
  isPrimary: boolean;
  avatarUrl?: string;
}

export interface NavigationHistoryItem {
  id: string;
  destination: string;
  startLocation: string;
  date: string;
  distanceKm: number;
  durationMinutes: number;
  status: 'completed' | 'canceled';
  obstaclesEncountered: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  impairmentType: 'visually-impaired' | 'hearing-impaired' | 'deafblind' | 'elderly-care';
  bloodType: string;
  emergencyMedicalInfo: string;
  homeAddress: string;
  workAddress: string;
  pairedDevices: {
    name: string;
    type: 'smart-cane' | 'haptic-band' | 'earbuds' | 'smart-glasses';
    connected: boolean;
    batteryLevel: number;
  }[];
}

export interface VoiceMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  speakableText?: string;
}
