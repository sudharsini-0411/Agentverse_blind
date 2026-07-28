import React from 'react';
import { useAccessibility } from '../context/AccessibilityContext';
import { 
  Volume2, 
  VolumeX, 
  Type, 
  Eye, 
  AlertTriangle, 
  Battery, 
  Wifi, 
  Zap
} from 'lucide-react';

export const AccessibilityToolbar: React.FC = () => {
  const { 
    settings, 
    updateSettings, 
    speak, 
    stopSpeech, 
    isSpeaking, 
    setCurrentPage, 
    playBeepAlert,
    triggerVibration,
    batteryLevel
  } = useAccessibility();

  const handleToggleVoice = () => {
    const nextVal = !settings.enableVoiceGuidance;
    updateSettings({ enableVoiceGuidance: nextVal });
    if (nextVal) {
      speak('Voice guidance activated.');
    } else {
      stopSpeech();
    }
  };

  const handleCycleFontSize = () => {
    const sizes: ('normal' | 'large' | 'xlarge')[] = ['normal', 'large', 'xlarge'];
    const currentIdx = sizes.indexOf(settings.fontSize);
    const nextSize = sizes[(currentIdx + 1) % sizes.length];
    updateSettings({ fontSize: nextSize });
    
    const labels = {
      normal: 'Normal text size',
      large: 'Large text size',
      xlarge: 'Extra large text size',
    };
    speak(labels[nextSize]);
  };

  const handleToggleContrast = () => {
    const nextVal = !settings.highContrast;
    updateSettings({ highContrast: nextVal });
    speak(nextVal ? 'High contrast mode enabled' : 'Standard contrast mode restored');
  };

  const handleQuickSOS = () => {
    playBeepAlert('danger');
    triggerVibration([300, 100, 300, 100, 500]);
    setCurrentPage('emergency-sos');
    speak('Emergency SOS triggered. Opening Emergency Page now.');
  };

  return (
    <div 
      id="accessibility-toolbar"
      aria-label="Quick Accessibility Controls"
      className="bg-slate-950/90 backdrop-blur-md border-b border-slate-800 px-4 py-2 text-slate-200 sticky top-0 z-50 shadow-lg"
    >
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-sm">
        {/* Hardware Status Indicators */}
        <div className="flex items-center space-x-3 text-xs font-semibold text-slate-300">
          <span className="flex items-center text-emerald-400 bg-emerald-950/60 border border-emerald-800 px-2.5 py-1 rounded-full">
            <Wifi className="w-3.5 h-3.5 mr-1 animate-pulse" /> GPS Live
          </span>
          <span className="flex items-center text-blue-400 bg-blue-950/60 border border-blue-800 px-2.5 py-1 rounded-full">
            <Zap className="w-3.5 h-3.5 mr-1" /> Smart Cane Ready
          </span>
          <span className="flex items-center text-slate-300 bg-slate-900 border border-slate-700 px-2.5 py-1 rounded-full">
            <Battery className="w-3.5 h-3.5 mr-1 text-emerald-400" /> {batteryLevel}%
          </span>
          {/* Wake-word hint — visible guide for users */}
          <span className="hidden sm:flex items-center gap-1 text-yellow-300 bg-yellow-950/50 border border-yellow-700/60 px-2.5 py-1 rounded-full animate-pulse">
            <Volume2 className="w-3.5 h-3.5" />
            <span>Say: &quot;Hello Vision&quot;</span>
          </span>
        </div>

        {/* Accessibility Buttons */}
        <div className="flex items-center space-x-2">
          {/* Voice Guidance Toggle */}
          <button
            id="btn-voice-toggle"
            onClick={handleToggleVoice}
            className={`flex items-center px-3 py-1.5 rounded-lg font-bold border transition-colors ${
              settings.enableVoiceGuidance
                ? 'bg-blue-600 text-white border-blue-400 hover:bg-blue-500'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700'
            }`}
            title={settings.enableVoiceGuidance ? 'Disable Voice Guidance' : 'Enable Voice Guidance'}
            aria-label={settings.enableVoiceGuidance ? 'Disable Voice Guidance' : 'Enable Voice Guidance'}
          >
            {settings.enableVoiceGuidance ? (
              <>
                <Volume2 className={`w-4 h-4 mr-1.5 ${isSpeaking ? 'animate-bounce text-yellow-300' : ''}`} />
                <span>Voice ON</span>
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4 mr-1.5" />
                <span>Voice OFF</span>
              </>
            )}
          </button>

          {/* Font Size Selector */}
          <button
            id="btn-font-scale"
            onClick={handleCycleFontSize}
            className="flex items-center px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-slate-100 font-bold transition-colors"
            title="Change Text Size"
            aria-label={`Text size: ${settings.fontSize}. Click to change.`}
          >
            <Type className="w-4 h-4 mr-1.5 text-blue-400" />
            <span className="uppercase text-xs tracking-wider">{settings.fontSize}</span>
          </button>

          {/* High Contrast Toggle */}
          <button
            id="btn-contrast-toggle"
            onClick={handleToggleContrast}
            className={`flex items-center px-3 py-1.5 rounded-lg font-bold border transition-colors ${
              settings.highContrast
                ? 'bg-yellow-400 text-slate-950 border-yellow-300 hover:bg-yellow-300'
                : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
            }`}
            title="Toggle High Contrast Mode"
            aria-label="Toggle High Contrast Mode"
          >
            <Eye className="w-4 h-4 mr-1.5" />
            <span>Contrast</span>
          </button>

          {/* Direct Emergency SOS */}
          <button
            id="btn-quick-sos"
            onClick={handleQuickSOS}
            className="flex items-center px-3.5 py-1.5 bg-red-600 hover:bg-red-500 text-white font-extrabold rounded-lg border border-red-400 shadow-md transition-all active:scale-95"
            aria-label="Emergency SOS button"
          >
            <AlertTriangle className="w-4 h-4 mr-1.5 animate-bounce" />
            <span>SOS</span>
          </button>
        </div>
      </div>
    </div>
  );
};
