import React from 'react';
import { useAccessibility } from '../context/AccessibilityContext';
import { 
  Settings, 
  Volume2, 
  Eye, 
  Type, 
  Vibrate, 
  Sliders, 
  Globe, 
  Sparkles, 
  Check, 
  ShieldCheck,
  RotateCcw
} from 'lucide-react';

export const AccessibilitySettingsPage: React.FC = () => {
  const { settings, updateSettings, speak, triggerVibration, playBeepAlert } = useAccessibility();

  const handleFontSizeChange = (size: 'normal' | 'large' | 'xlarge') => {
    updateSettings({ fontSize: size });
    speak(`Font size set to ${size}.`);
  };

  const handleVoiceSpeedChange = (speed: number) => {
    updateSettings({ voiceSpeed: speed });
    speak(`Voice speed set to ${speed} times rate.`);
  };

  const handleToggleVibration = () => {
    const nextVal = !settings.enableVibration;
    updateSettings({ enableVibration: nextVal });
    if (nextVal) triggerVibration([200, 100, 200]);
    speak(nextVal ? 'Vibration feedback enabled.' : 'Vibration feedback disabled.');
  };

  const handleToggleVoiceGuidance = () => {
    const nextVal = !settings.enableVoiceGuidance;
    updateSettings({ enableVoiceGuidance: nextVal });
    if (nextVal) speak('Voice guidance enabled.');
  };

  const handleToggleHighContrast = () => {
    const nextVal = !settings.highContrast;
    updateSettings({ highContrast: nextVal });
    speak(nextVal ? 'High contrast mode turned on.' : 'High contrast mode turned off.');
  };

  const handleAlertDistanceChange = (meters: number) => {
    updateSettings({ alertDistanceMeters: meters });
    speak(`Obstacle alert buffer set to ${meters} meters.`);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8 text-left">
      
      {/* Header */}
      <div className="bg-slate-900 border-2 border-slate-700 rounded-3xl p-6 shadow-xl flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-white">Accessibility & Voice Settings</h1>
          <p className="text-slate-300 text-base">Customize audio rates, font sizes, high contrast themes, and haptic feedback.</p>
        </div>
        <Settings className="w-10 h-10 text-blue-400 shrink-0" />
      </div>

      {/* Settings Grid Sections */}
      <div className="space-y-6">
        
        {/* Section 1: Visual & High Contrast */}
        <div className="bg-slate-900 border-2 border-slate-700 rounded-3xl p-6 shadow-xl space-y-6">
          <h2 className="text-xl font-black text-white flex items-center">
            <Eye className="w-6 h-6 text-blue-400 mr-2" />
            Visual & Display Settings
          </h2>

          <div className="grid md:grid-cols-2 gap-6">
            
            {/* High Contrast Toggle */}
            <div className="p-5 bg-slate-950 border border-slate-800 rounded-2xl flex items-center justify-between">
              <div>
                <p className="font-extrabold text-white text-base">High Contrast Mode</p>
                <p className="text-xs text-slate-400">Maximum contrast black and yellow palette</p>
              </div>
              <button
                onClick={handleToggleHighContrast}
                className={`w-14 h-8 rounded-full p-1 transition-colors ${
                  settings.highContrast ? 'bg-yellow-400' : 'bg-slate-800'
                }`}
                aria-label="Toggle High Contrast Mode"
              >
                <div className={`w-6 h-6 rounded-full bg-slate-950 transition-transform ${
                  settings.highContrast ? 'translate-x-6 bg-slate-950' : 'translate-x-0 bg-slate-400'
                }`} />
              </button>
            </div>

            {/* Font Size Selector */}
            <div className="p-5 bg-slate-950 border border-slate-800 rounded-2xl space-y-3">
              <p className="font-extrabold text-white text-base flex items-center">
                <Type className="w-5 h-5 text-blue-400 mr-2" />
                Text Legibility Scale
              </p>
              <div className="grid grid-cols-3 gap-2">
                {(['normal', 'large', 'xlarge'] as const).map((sz) => (
                  <button
                    key={sz}
                    onClick={() => handleFontSizeChange(sz)}
                    className={`py-2 rounded-xl font-bold text-xs uppercase border transition-all ${
                      settings.fontSize === sz
                        ? 'bg-blue-600 text-white border-blue-400'
                        : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* Section 2: Audio Speech Rate & Language */}
        <div className="bg-slate-900 border-2 border-slate-700 rounded-3xl p-6 shadow-xl space-y-6">
          <h2 className="text-xl font-black text-white flex items-center">
            <Volume2 className="w-6 h-6 text-indigo-400 mr-2" />
            AI Voice Guidance & Speech Rates
          </h2>

          <div className="space-y-6">
            
            {/* Master Voice Switch */}
            <div className="p-5 bg-slate-950 border border-slate-800 rounded-2xl flex items-center justify-between">
              <div>
                <p className="font-extrabold text-white text-base">Enable Audio Voice Guidance</p>
                <p className="text-xs text-slate-400">Reads crosswalks, directions, and obstacles aloud</p>
              </div>
              <button
                onClick={handleToggleVoiceGuidance}
                className={`w-14 h-8 rounded-full p-1 transition-colors ${
                  settings.enableVoiceGuidance ? 'bg-blue-600' : 'bg-slate-800'
                }`}
                aria-label="Toggle Voice Guidance"
              >
                <div className={`w-6 h-6 rounded-full bg-white transition-transform ${
                  settings.enableVoiceGuidance ? 'translate-x-6' : 'translate-x-0'
                }`} />
              </button>
            </div>

            {/* Speech Rate Slider Buttons */}
            <div className="p-5 bg-slate-950 border border-slate-800 rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <p className="font-extrabold text-white text-base">Text-to-Speech Speed</p>
                <span className="text-xs font-bold text-indigo-400">{settings.voiceSpeed}x Speed</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {[0.75, 1.0, 1.25, 1.5].map((rate) => (
                  <button
                    key={rate}
                    onClick={() => handleVoiceSpeedChange(rate)}
                    className={`py-2.5 rounded-xl font-bold text-xs border transition-all ${
                      settings.voiceSpeed === rate
                        ? 'bg-indigo-600 text-white border-indigo-400'
                        : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                    }`}
                  >
                    {rate}x Speed
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* Section 3: Haptics & Distance Safety Buffer */}
        <div className="bg-slate-900 border-2 border-slate-700 rounded-3xl p-6 shadow-xl space-y-6">
          <h2 className="text-xl font-black text-white flex items-center">
            <Vibrate className="w-6 h-6 text-emerald-400 mr-2" />
            Haptics & Obstacle Safety Buffer
          </h2>

          <div className="grid md:grid-cols-2 gap-6">
            
            {/* Vibration Feedback */}
            <div className="p-5 bg-slate-950 border border-slate-800 rounded-2xl flex items-center justify-between">
              <div>
                <p className="font-extrabold text-white text-base">Haptic Vibration Alerts</p>
                <p className="text-xs text-slate-400">Pulses when approaching curbs or obstacles</p>
              </div>
              <button
                onClick={handleToggleVibration}
                className={`w-14 h-8 rounded-full p-1 transition-colors ${
                  settings.enableVibration ? 'bg-emerald-600' : 'bg-slate-800'
                }`}
                aria-label="Toggle Vibration Feedback"
              >
                <div className={`w-6 h-6 rounded-full bg-white transition-transform ${
                  settings.enableVibration ? 'translate-x-6' : 'translate-x-0'
                }`} />
              </button>
            </div>

            {/* Obstacle Alert Buffer */}
            <div className="p-5 bg-slate-950 border border-slate-800 rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <p className="font-extrabold text-white text-base">Obstacle Alert Buffer</p>
                <span className="text-xs font-bold text-emerald-400">{settings.alertDistanceMeters} Meters Buffer</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[2, 3, 5].map((dist) => (
                  <button
                    key={dist}
                    onClick={() => handleAlertDistanceChange(dist)}
                    className={`py-2 rounded-xl font-bold text-xs uppercase border transition-all ${
                      settings.alertDistanceMeters === dist
                        ? 'bg-emerald-600 text-white border-emerald-400'
                        : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                    }`}
                  >
                    {dist}m Buffer
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};
