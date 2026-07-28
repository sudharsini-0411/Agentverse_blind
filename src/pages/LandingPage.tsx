import React from 'react';
import { useAccessibility } from '../context/AccessibilityContext';
import { TESTIMONIALS } from '../data/mockData';
import { 
  Navigation, 
  Eye, 
  Mic, 
  ShieldAlert, 
  MapPin, 
  Sliders, 
  Volume2, 
  ArrowRight, 
  CheckCircle2, 
  Activity, 
  Smartphone, 
  Zap,
  Sparkles
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { setCurrentPage, speak, isLoggedIn } = useAccessibility();

  const handleStartDemo = () => {
    if (isLoggedIn) {
      setCurrentPage('live-navigation');
      speak('Starting live navigation demo.');
    } else {
      setCurrentPage('auth');
      speak('Please sign in or join to launch live navigation.');
    }
  };

  const handleTryVoiceAI = () => {
    setCurrentPage('voice-assistant');
    speak('Opening Voice AI Assistant.');
  };

  return (
    <div className="space-y-20 pb-16">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 bg-gradient-to-b from-slate-900 via-blue-950/30 to-slate-900 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Content Column */}
            <div className="lg:col-span-7 space-y-6 text-left">
              <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-400/30 text-blue-300 font-bold text-xs tracking-wider uppercase">
                <Sparkles className="w-4 h-4 text-yellow-400 animate-spin" />
                <span>Next-Gen Assistive AI Navigation</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight">
                Empowering Independent <br />
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-300 to-cyan-300">
                  Mobility & Freedom
                </span>
              </h1>

              <p className="text-lg sm:text-xl text-slate-300 leading-relaxed font-medium max-w-2xl">
                VisionGuide AI turns smartphones into real-time sensory navigation tools for visually and hearing-impaired individuals. Experience spatial voice directions, AI obstacle avoidance, and instant emergency alerts.
              </p>

              {/* Call to Actions */}
              <div className="flex flex-wrap items-center gap-4 pt-4">
                <button
                  id="btn-hero-start-demo"
                  onClick={handleStartDemo}
                  className="px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-black text-lg rounded-2xl shadow-xl shadow-blue-600/30 border border-blue-400 flex items-center space-x-3 transition-all hover:scale-105 active:scale-95 cursor-pointer"
                  aria-label="Launch Live Navigation Demo"
                >
                  <Navigation className="w-6 h-6" />
                  <span>Start Live Navigation</span>
                  <ArrowRight className="w-5 h-5 ml-1" />
                </button>

                <button
                  id="btn-hero-try-voice"
                  onClick={handleTryVoiceAI}
                  className="px-7 py-4 bg-slate-800 hover:bg-slate-700 text-slate-100 font-extrabold text-lg rounded-2xl border border-slate-700 flex items-center space-x-3 transition-all cursor-pointer"
                  aria-label="Try Voice AI Assistant"
                >
                  <Mic className="w-6 h-6 text-indigo-400" />
                  <span>Try Voice AI</span>
                </button>
              </div>

              {/* Feature Highlights Quick List */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-6 border-t border-slate-800/80 text-sm font-bold text-slate-300">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <span>Real-Time Radar</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <span>Spatial Audio Alerts</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <span>One-Tap SOS Alert</span>
                </div>
              </div>
            </div>

            {/* Right Graphic Preview Column */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-sm rounded-3xl bg-slate-950 p-4 border-2 border-slate-700 shadow-2xl shadow-blue-900/40">
                
                {/* Simulated Phone Screen View */}
                <div className="rounded-2xl bg-slate-900 overflow-hidden border border-slate-800 p-5 space-y-4 text-left">
                  
                  {/* Radar Status Header */}
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
                      <span className="text-xs font-black text-emerald-400 tracking-wider uppercase">
                        AI Vision Active
                      </span>
                    </div>
                    <span className="text-xs text-slate-400 font-bold">120 FPS Depth</span>
                  </div>

                  {/* Simulated Camera Obstacle Scanner Frame */}
                  <div className="relative h-48 rounded-xl bg-slate-800 overflow-hidden flex items-center justify-center border border-slate-700">
                    <img 
                      src="https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=600&auto=format&fit=crop&q=80" 
                      alt="Camera preview of pathway" 
                      className="w-full h-full object-cover opacity-60"
                    />
                    
                    {/* Obstacle Target Box 1 */}
                    <div className="absolute top-10 left-12 border-2 border-emerald-400 bg-emerald-950/60 p-1.5 rounded-lg text-emerald-300 text-xs font-bold shadow-lg animate-pulse">
                      Crosswalk • 2.0m ahead
                    </div>

                    {/* Obstacle Target Box 2 */}
                    <div className="absolute bottom-6 right-8 border-2 border-yellow-400 bg-yellow-950/60 p-1.5 rounded-lg text-yellow-300 text-xs font-bold shadow-lg">
                      Step Curb • 1.2m
                    </div>

                    {/* Central Radar Reticle */}
                    <div className="w-16 h-16 border-2 border-dashed border-blue-400 rounded-full animate-spin flex items-center justify-center">
                      <div className="w-3 h-3 bg-blue-500 rounded-full" />
                    </div>
                  </div>

                  {/* Audio Instruction Bubble */}
                  <div className="p-3 bg-blue-950/80 border border-blue-500/40 rounded-xl flex items-start space-x-3">
                    <Volume2 className="w-5 h-5 text-blue-400 shrink-0 mt-0.5 animate-bounce" />
                    <div>
                      <p className="text-xs text-blue-300 font-bold">Voice Guidance Audio</p>
                      <p className="text-sm font-semibold text-white">
                        "Crosswalk straight ahead in 2 meters. Curb step down in 1.2 meters."
                      </p>
                    </div>
                  </div>

                  {/* Quick Action Bar */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button 
                      onClick={() => setCurrentPage('emergency-sos')}
                      className="py-2.5 bg-red-600/90 text-white font-extrabold text-xs rounded-xl flex items-center justify-center space-x-1.5 border border-red-400"
                    >
                      <ShieldAlert className="w-4 h-4" />
                      <span>SOS Emergency</span>
                    </button>
                    <button 
                      onClick={() => setCurrentPage('voice-assistant')}
                      className="py-2.5 bg-indigo-600/90 text-white font-extrabold text-xs rounded-xl flex items-center justify-center space-x-1.5 border border-indigo-400"
                    >
                      <Mic className="w-4 h-4" />
                      <span>Ask AI</span>
                    </button>
                  </div>

                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Feature Grid Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-left">
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
            Designed Exclusively for Accessibility
          </h2>
          <p className="text-slate-300 text-lg">
            Every feature in VisionGuide AI is built from the ground up to solve daily navigation barriers for visually and hearing-impaired commuters.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          
          {/* Feature Card 1 */}
          <div className="p-8 rounded-3xl bg-slate-800/80 border border-slate-700/80 hover:border-blue-500 transition-all space-y-4 shadow-xl">
            <div className="w-14 h-14 rounded-2xl bg-blue-600/20 border border-blue-400/30 flex items-center justify-center text-blue-400">
              <Eye className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-bold text-white">Real-Time Obstacle Detection</h3>
            <p className="text-slate-300 leading-relaxed font-medium">
              Uses camera computer vision and Gemini multimodal AI to detect curbs, pedestrians, vehicles, overhead branches, and steps with millimeter accuracy.
            </p>
          </div>

          {/* Feature Card 2 */}
          <div className="p-8 rounded-3xl bg-slate-800/80 border border-slate-700/80 hover:border-indigo-500 transition-all space-y-4 shadow-xl">
            <div className="w-14 h-14 rounded-2xl bg-indigo-600/20 border border-indigo-400/30 flex items-center justify-center text-indigo-400">
              <Volume2 className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-bold text-white">Spatial AI Voice Guidance</h3>
            <p className="text-slate-300 leading-relaxed font-medium">
              Provides directional audio cues using clock-face directions (e.g. "Obstacle at 10 o'clock") with customizable speech speeds and pitch.
            </p>
          </div>

          {/* Feature Card 3 */}
          <div className="p-8 rounded-3xl bg-slate-800/80 border border-slate-700/80 hover:border-cyan-500 transition-all space-y-4 shadow-xl">
            <div className="w-14 h-14 rounded-2xl bg-cyan-600/20 border border-cyan-400/30 flex items-center justify-center text-cyan-400">
              <Mic className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-bold text-white">Conversational Voice Assistant</h3>
            <p className="text-slate-300 leading-relaxed font-medium">
              Ask questions naturally like "Describe my surroundings", "Find nearest pharmacy", or "How many steps to the crosswalk?".
            </p>
          </div>

          {/* Feature Card 4 */}
          <div className="p-8 rounded-3xl bg-slate-800/80 border border-slate-700/80 hover:border-red-500 transition-all space-y-4 shadow-xl">
            <div className="w-14 h-14 rounded-2xl bg-red-600/20 border border-red-400/30 flex items-center justify-center text-red-400">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-bold text-white">One-Tap Emergency SOS</h3>
            <p className="text-slate-300 leading-relaxed font-medium">
              Instant trigger shares live GPS coordinates, medical records, and broadcasts automated SMS/calls to primary emergency caregivers.
            </p>
          </div>

          {/* Feature Card 5 */}
          <div className="p-8 rounded-3xl bg-slate-800/80 border border-slate-700/80 hover:border-emerald-500 transition-all space-y-4 shadow-xl">
            <div className="w-14 h-14 rounded-2xl bg-emerald-600/20 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
              <MapPin className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-bold text-white">Nearby Accessible Services</h3>
            <p className="text-slate-300 leading-relaxed font-medium">
              Locate nearby hospitals, pharmacies, accessible bus stops, ATMs with audio jacks, and public restrooms with step-by-step guidance.
            </p>
          </div>

          {/* Feature Card 6 */}
          <div className="p-8 rounded-3xl bg-slate-800/80 border border-slate-700/80 hover:border-yellow-500 transition-all space-y-4 shadow-xl">
            <div className="w-14 h-14 rounded-2xl bg-yellow-600/20 border border-yellow-400/30 flex items-center justify-center text-yellow-400">
              <Sliders className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-bold text-white">Universal Accessibility Controls</h3>
            <p className="text-slate-300 leading-relaxed font-medium">
              High-contrast mode, extra large legibility fonts, haptic vibration pulses, and screen-reader optimizations for inclusive usability.
            </p>
          </div>

        </div>
      </section>

      {/* Testimonials Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-left">
        <div className="bg-slate-800/50 rounded-3xl p-8 sm:p-12 border border-slate-700/80">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
            <h2 className="text-3xl font-extrabold text-white">
              User Testimonials & Impact
            </h2>
            <p className="text-slate-300 text-base">
              See how VisionGuide AI transforms everyday commutes for individuals and mobility specialists.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {TESTIMONIALS.map((t) => (
              <div key={t.id} className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between space-y-4">
                <p className="text-slate-200 text-base italic leading-relaxed">
                  "{t.quote}"
                </p>
                <div className="flex items-center space-x-3 pt-2 border-t border-slate-800">
                  <img src={t.avatar} alt={t.author} className="w-12 h-12 rounded-full object-cover border border-blue-400" />
                  <div>
                    <p className="font-bold text-white text-sm">{t.author}</p>
                    <p className="text-xs text-blue-300">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call To Action Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-900 p-8 sm:p-14 text-center space-y-6 shadow-2xl border border-blue-400/40">
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Ready to Experience Independent AI Navigation?
          </h2>
          <p className="text-blue-100 text-lg max-w-2xl mx-auto">
            Test the live interactive prototype now with camera detection, voice assistant, and emergency alerts.
          </p>
          <div className="pt-2">
            <button
              onClick={() => setCurrentPage('dashboard')}
              className="px-9 py-4 bg-white hover:bg-slate-100 text-blue-950 font-black text-lg rounded-2xl shadow-xl transition-all hover:scale-105 active:scale-95 cursor-pointer"
            >
              Open Dashboard App
            </button>
          </div>
        </div>
      </section>

    </div>
  );
};
