import React from 'react';
import { useAccessibility } from '../context/AccessibilityContext';
import { PageRoute } from '../types';
import { 
  Navigation, 
  Scan, 
  Mic, 
  MapPin, 
  AlertOctagon, 
  History, 
  Settings, 
  User, 
  Battery, 
  Wifi, 
  CheckCircle2, 
  Volume2, 
  ArrowUpRight,
  ShieldAlert,
  Zap
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { setCurrentPage, user, speak, batteryLevel, userCoords, realLocationAddress, isLiveGpsActive } = useAccessibility();

  const handleNavigate = (page: PageRoute, label: string) => {
    setCurrentPage(page);
    speak(`Opening ${label}.`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10 text-left">
      
      {/* Top Banner Status */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 border-2 border-slate-700/80 rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        
        <div className="space-y-2">
          <div className="flex items-center space-x-3">
            <span className="w-3 h-3 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-xs font-black uppercase text-emerald-400 tracking-wider">
              System Active • Sensors & Camera Online
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white">
            Hello, {user.name} 👋
          </h1>
          <p className="text-slate-300 text-base">
            Where would you like to navigate today? Voice controls are active.
          </p>
          <div className="pt-1 flex items-center space-x-2 text-xs font-extrabold text-blue-300">
            <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Live GPS Address: <span className="text-white">{realLocationAddress}</span> ({userCoords.lat.toFixed(4)}° N, {userCoords.lng.toFixed(4)}° W)</span>
          </div>
        </div>

        {/* Quick Hardware Status Cluster */}
        <div className="flex flex-wrap items-center gap-3 bg-slate-950/80 border border-slate-800 p-4 rounded-2xl text-xs font-bold text-slate-200">
          <div className="flex items-center space-x-2 text-emerald-400">
            <Wifi className="w-4 h-4 animate-pulse" />
            <span>GPS HD Lock</span>
          </div>
          <div className="h-4 w-px bg-slate-700" />
          <div className="flex items-center space-x-2 text-blue-400">
            <Zap className="w-4 h-4" />
            <span>Smart Cane v2</span>
          </div>
          <div className="h-4 w-px bg-slate-700" />
          <div className="flex items-center space-x-2 text-slate-200">
            <Battery className="w-4 h-4 text-emerald-400" />
            <span>{batteryLevel}% Battery</span>
          </div>
        </div>

      </div>

      {/* Main Feature Cards Grid */}
      <div className="space-y-4">
        <h2 className="text-2xl font-black text-white flex items-center">
          <span className="w-2.5 h-8 bg-blue-500 rounded-full mr-3" />
          Quick Navigation Actions
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* Card 1: Start Navigation */}
          <div
            onClick={() => handleNavigate('live-navigation', 'Live Route Navigation')}
            className="group cursor-pointer p-7 rounded-3xl bg-gradient-to-br from-blue-900/60 to-slate-900 border-2 border-blue-500/60 hover:border-blue-400 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-xl space-y-4 relative overflow-hidden"
            role="button"
            tabIndex={0}
            aria-label="Start Live Navigation"
          >
            <div className="flex items-center justify-between">
              <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-600/40">
                <Navigation className="w-8 h-8" />
              </div>
              <ArrowUpRight className="w-6 h-6 text-blue-400 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
            </div>
            <div>
              <h3 className="text-2xl font-black text-white">Start Navigation</h3>
              <p className="text-slate-300 text-sm mt-1 font-medium">
                Live GPS route guidance, crosswalk audio alerts, and step-by-step turns.
              </p>
            </div>
            <div className="pt-2 flex items-center text-xs font-bold text-blue-300 space-x-1">
              <span>Launch Route Mode</span>
              <span>→</span>
            </div>
          </div>

          {/* Card 2: Live Camera Object Detection */}
          <div
            onClick={() => handleNavigate('object-detection', 'Camera Object Detection')}
            className="group cursor-pointer p-7 rounded-3xl bg-gradient-to-br from-indigo-900/60 to-slate-900 border-2 border-indigo-500/60 hover:border-indigo-400 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-xl space-y-4 relative overflow-hidden"
            role="button"
            tabIndex={0}
            aria-label="Live Camera Detection"
          >
            <div className="flex items-center justify-between">
              <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-600/40">
                <Scan className="w-8 h-8" />
              </div>
              <ArrowUpRight className="w-6 h-6 text-indigo-400 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
            </div>
            <div>
              <h3 className="text-2xl font-black text-white">Live Camera Detection</h3>
              <p className="text-slate-300 text-sm mt-1 font-medium">
                Detect obstacles, curbs, doors, stairs, and pedestrians with confidence scores.
              </p>
            </div>
            <div className="pt-2 flex items-center text-xs font-bold text-indigo-300 space-x-1">
              <span>Open Camera Scanner</span>
              <span>→</span>
            </div>
          </div>

          {/* Card 3: Voice Assistant */}
          <div
            onClick={() => handleNavigate('voice-assistant', 'Voice AI Assistant')}
            className="group cursor-pointer p-7 rounded-3xl bg-gradient-to-br from-cyan-900/60 to-slate-900 border-2 border-cyan-500/60 hover:border-cyan-400 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-xl space-y-4 relative overflow-hidden"
            role="button"
            tabIndex={0}
            aria-label="Open Voice AI Assistant"
          >
            <div className="flex items-center justify-between">
              <div className="w-14 h-14 rounded-2xl bg-cyan-600 text-white flex items-center justify-center shadow-lg shadow-cyan-600/40">
                <Mic className="w-8 h-8" />
              </div>
              <ArrowUpRight className="w-6 h-6 text-cyan-400 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
            </div>
            <div>
              <h3 className="text-2xl font-black text-white">Voice Assistant</h3>
              <p className="text-slate-300 text-sm mt-1 font-medium">
                Talk to Gemini AI to describe surroundings or ask directional questions.
              </p>
            </div>
            <div className="pt-2 flex items-center text-xs font-bold text-cyan-300 space-x-1">
              <span>Speak Commands</span>
              <span>→</span>
            </div>
          </div>

          {/* Card 4: Nearby Safe Places */}
          <div
            onClick={() => handleNavigate('nearby-services', 'Nearby Safe Places')}
            className="group cursor-pointer p-7 rounded-3xl bg-gradient-to-br from-emerald-900/60 to-slate-900 border-2 border-emerald-500/60 hover:border-emerald-400 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-xl space-y-4 relative overflow-hidden"
            role="button"
            tabIndex={0}
            aria-label="Nearby Safe Places and Services"
          >
            <div className="flex items-center justify-between">
              <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-lg shadow-emerald-600/40">
                <MapPin className="w-8 h-8" />
              </div>
              <ArrowUpRight className="w-6 h-6 text-emerald-400 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
            </div>
            <div>
              <h3 className="text-2xl font-black text-white">Nearby Safe Places</h3>
              <p className="text-slate-300 text-sm mt-1 font-medium">
                Hospitals, accessible restrooms, bus hubs, ATMs with tactile keys.
              </p>
            </div>
            <div className="pt-2 flex items-center text-xs font-bold text-emerald-300 space-x-1">
              <span>View Map Services</span>
              <span>→</span>
            </div>
          </div>

          {/* Card 5: Emergency SOS */}
          <div
            onClick={() => handleNavigate('emergency-sos', 'Emergency SOS Center')}
            className="group cursor-pointer p-7 rounded-3xl bg-gradient-to-br from-red-950 to-slate-900 border-2 border-red-500/80 hover:border-red-400 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-xl space-y-4 relative overflow-hidden"
            role="button"
            tabIndex={0}
            aria-label="Emergency SOS Page"
          >
            <div className="flex items-center justify-between">
              <div className="w-14 h-14 rounded-2xl bg-red-600 text-white flex items-center justify-center shadow-lg shadow-red-600/40 animate-pulse">
                <AlertOctagon className="w-8 h-8" />
              </div>
              <ArrowUpRight className="w-6 h-6 text-red-400 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
            </div>
            <div>
              <h3 className="text-2xl font-black text-white">Emergency SOS</h3>
              <p className="text-slate-300 text-sm mt-1 font-medium">
                One-tap emergency broadcast, live coordinates, caregiver auto-call.
              </p>
            </div>
            <div className="pt-2 flex items-center text-xs font-bold text-red-300 space-x-1">
              <span>Open Emergency Center</span>
              <span>→</span>
            </div>
          </div>

          {/* Card 6: Accessibility Settings */}
          <div
            onClick={() => handleNavigate('accessibility-settings', 'Accessibility Settings')}
            className="group cursor-pointer p-7 rounded-3xl bg-gradient-to-br from-slate-800 to-slate-900 border-2 border-slate-700 hover:border-blue-400 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-xl space-y-4 relative overflow-hidden"
            role="button"
            tabIndex={0}
            aria-label="Accessibility Settings Page"
          >
            <div className="flex items-center justify-between">
              <div className="w-14 h-14 rounded-2xl bg-slate-700 text-white flex items-center justify-center shadow-lg">
                <Settings className="w-8 h-8" />
              </div>
              <ArrowUpRight className="w-6 h-6 text-slate-400 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
            </div>
            <div>
              <h3 className="text-2xl font-black text-white">Accessibility Settings</h3>
              <p className="text-slate-300 text-sm mt-1 font-medium">
                High contrast, text scaling, speech speed rate, vibration haptics.
              </p>
            </div>
            <div className="pt-2 flex items-center text-xs font-bold text-slate-300 space-x-1">
              <span>Customize Options</span>
              <span>→</span>
            </div>
          </div>

        </div>
      </div>

      {/* Quick Stats & Connected Devices Overview */}
      <div className="grid md:grid-cols-2 gap-6 pt-4">
        
        {/* Connected Hardware Devices */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center justify-between">
            <span>Paired Hardware Devices</span>
            <button 
              onClick={() => handleNavigate('user-profile', 'User Profile')}
              className="text-xs text-blue-400 hover:underline font-bold"
            >
              Manage
            </button>
          </h3>

          <div className="space-y-3">
            {user.pairedDevices.map((dev) => (
              <div key={dev.name} className="flex items-center justify-between p-3.5 bg-slate-950 border border-slate-800 rounded-2xl">
                <div className="flex items-center space-x-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <div>
                    <p className="text-sm font-bold text-white">{dev.name}</p>
                    <p className="text-xs text-slate-400 capitalize">{dev.type}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-emerald-400">{dev.batteryLevel}% Battery</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Navigation Summary */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center justify-between">
            <span>Recent Commute Summary</span>
            <span className="text-xs text-slate-400 font-bold">3 Trips Today</span>
          </h3>

          <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Last Destination</span>
              <span className="text-blue-400 font-bold">10:15 AM</span>
            </div>
            <p className="text-base font-bold text-white">St. Jude Community Hospital</p>
            <div className="flex items-center space-x-4 text-xs text-slate-300 font-semibold">
              <span>📍 0.45 km walked</span>
              <span>⏱️ 7 minutes</span>
              <span className="text-emerald-400">✓ 3 obstacles avoided</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
