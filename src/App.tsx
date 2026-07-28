import React from 'react';
import { AccessibilityProvider, useAccessibility } from './context/AccessibilityContext';
import { DetectionProvider } from './context/DetectionContext';
import { AccessibilityToolbar } from './components/AccessibilityToolbar';
import { Navbar } from './components/Navbar';
import { GlobalVoiceAssistant } from './components/GlobalVoiceAssistant';
import { LandingPage } from './pages/LandingPage';
import { AuthPages } from './pages/AuthPages';
import { DashboardPage } from './pages/DashboardPage';
import { LiveNavigationPage } from './pages/LiveNavigationPage';
import { VoiceAssistantPage } from './pages/VoiceAssistantPage';
import { ObjectDetectionPage } from './pages/ObjectDetectionPage';
import { EmergencySOSPage } from './pages/EmergencySOSPage';
import { NearbyServicesPage } from './pages/NearbyServicesPage';
import { AccessibilitySettingsPage } from './pages/AccessibilitySettingsPage';
import { UserProfilePage } from './pages/UserProfilePage';

const AppContent: React.FC = () => {
  const { currentPage, settings } = useAccessibility();

  const getFontScaleClass = () => {
    if (settings.fontSize === 'large') return 'font-scale-large';
    if (settings.fontSize === 'xlarge') return 'font-scale-xlarge';
    return 'font-scale-normal';
  };

  return (
    <div className={`min-h-screen bg-slate-950 text-slate-100 flex flex-col ${getFontScaleClass()}`}>
      
      {/* ══ GLOBAL ALWAYS-ON VOICE ASSISTANT ══
           Works on every page. Wake word: "Hello Vision"
           No button clicks needed — built for blind users. */}
      <GlobalVoiceAssistant />

      {/* Top Floating Accessibility Toolbar */}
      <AccessibilityToolbar />

      {/* Main Navigation Bar */}
      <Navbar />

      {/* Main Page View Routing */}
      <main className="flex-1 w-full">
        {currentPage === 'landing' && <LandingPage />}
        {currentPage === 'auth' && <AuthPages />}
        {currentPage === 'dashboard' && <DashboardPage />}
        {currentPage === 'live-navigation' && <LiveNavigationPage />}
        {currentPage === 'voice-assistant' && <VoiceAssistantPage />}
        {currentPage === 'object-detection' && <ObjectDetectionPage />}
        {currentPage === 'emergency-sos' && <EmergencySOSPage />}
        {currentPage === 'nearby-services' && <NearbyServicesPage />}
        {currentPage === 'accessibility-settings' && <AccessibilitySettingsPage />}
        {currentPage === 'user-profile' && <UserProfilePage />}
      </main>

      {/* Universal Footer */}
      <footer className="bg-slate-950 border-t border-slate-900 py-8 px-4 text-center text-slate-500 text-xs font-semibold space-y-2">
        <p className="text-slate-400 font-bold">
          VisionGuide AI • Assistive Navigation & Spatial Vision Assistant
        </p>
        <p>
          Built for visually and hearing-impaired accessibility. Say &quot;Hello Vision&quot; to start voice control.
        </p>
      </footer>

    </div>
  );
};

export default function App() {
  return (
    <AccessibilityProvider>
      <DetectionProvider>
        <AppContent />
      </DetectionProvider>
    </AccessibilityProvider>
  );
}
