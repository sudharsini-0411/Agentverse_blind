/**
 * GlobalVoiceAssistant.tsx
 * ─────────────────────────────────────────────────────────────────
 * Always-On Wake-Word Voice Assistant for VisionGuide AI
 *
 * FIX: Microphone is PAUSED while AI is speaking to prevent
 *      echo/feedback loops where the AI hears its own voice.
 *
 * WAKE WORD: "Hello Vision" / "Hey Vision" / "Hi Vision"
 *
 * Flow:
 *   1. Passive listening — wait for wake word only
 *   2. Detect "Hello Vision" → AI greets → MIC PAUSED while greeting plays
 *   3. After greeting ends → MIC RESUMES → listen for command (15s window)
 *   4. Command heard → MIC PAUSED → process → AI speaks result
 *   5. After result ends → MIC RESUMES → wait for follow-up (15s)
 *   6. "Stop" / silence → return to passive
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useAccessibility } from '../context/AccessibilityContext';
import { MOCK_EMERGENCY_CONTACTS } from '../data/mockData';
import { Mic, MicOff, Volume2, Waves } from 'lucide-react';

// ─── Types ─────────────────────────────────────────────────────────
type AssistantState = 'passive' | 'active' | 'processing' | 'speaking';

// ─── Wake word list ─────────────────────────────────────────────────
const WAKE_WORDS = [
  'hello vision',
  'hey vision',
  'hi vision',
  'vision assist',
  'hello assist',
  'vision help',
  'ok vision',
  'visionguide',
  'vision guide',
  'hello guide',
];

function isWakeWord(t: string): boolean {
  const lower = t.toLowerCase().trim();
  return WAKE_WORDS.some((w) => lower.includes(w));
}

// ─── Page route from speech ─────────────────────────────────────────
function extractPage(t: string): string | null {
  if (/(emergency|sos|red alert|call help|danger|ambulance)/.test(t)) return 'emergency-sos';
  if (/(login|sign in|register|sign up|auth)/.test(t)) return 'auth';
  if (/(navigation|navigate|go to|take me|route|walk to|find way)/.test(t)) return 'live-navigation';
  if (/(camera|scan|detect|object|describe|scene|around me|in front|what.+see)/.test(t)) return 'object-detection';
  if (/(nearby|hospital|pharmacy|atm|restroom|bus stop|police|find a)/.test(t)) return 'nearby-services';
  if (/(dashboard|home|main menu|overview)/.test(t)) return 'dashboard';
  if (/(settings|accessibility|font size|contrast|volume speed)/.test(t)) return 'accessibility-settings';
  if (/(profile|account|my info|my details)/.test(t)) return 'user-profile';
  if (/(voice|assistant|talk|speak)/.test(t)) return 'voice-assistant';
  return null;
}

// ─── Extract contact name ───────────────────────────────────────────
function extractContact(t: string) {
  const lower = t.toLowerCase();
  for (const c of MOCK_EMERGENCY_CONTACTS) {
    const first = c.name.split(' ')[0].toLowerCase();
    if (lower.includes(first) || lower.includes(c.name.toLowerCase())) return c;
  }
  if (/(primary|caregiver|my contact|first contact|main contact)/.test(lower)) {
    return MOCK_EMERGENCY_CONTACTS.find((c) => c.isPrimary) ?? null;
  }
  return null;
}

// ───────────────────────────────────────────────────────────────────
export const GlobalVoiceAssistant: React.FC = () => {
  const {
    speak,
    stopSpeech,
    isSpeaking,
    setCurrentPage,
    userCoords,
    realLocationAddress,
    playBeepAlert,
    triggerVibration,
  } = useAccessibility();

  // ── UI state ───────────────────────────────────────────────────────
  const [panelOpen, setPanelOpen]   = useState(false);
  const [state, setState]           = useState<AssistantState>('passive');
  const [lastHeard, setLastHeard]   = useState('');
  const [lastReply, setLastReply]   = useState('');
  const [micOn, setMicOn]           = useState(false);

  // ── Internal refs (no re-render needed) ───────────────────────────
  const recognitionRef     = useRef<any>(null);
  const isMutedRef         = useRef(false);   // true while AI is speaking
  const isRunningRef       = useRef(false);   // recognition instance alive?
  const stateRef           = useRef<AssistantState>('passive');
  const activeTimerRef     = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resumeTimerRef     = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastCommandRef     = useRef('');      // dedup last command text
  const lastCommandTimeRef = useRef(0);       // dedup timestamp
  const lastVisionSummaryRef = useRef('');   // stores what camera last saw

  // keep stateRef in sync
  useEffect(() => { stateRef.current = state; }, [state]);

  // ── Helpers ──────────────────────────────────────────────────────
  const clearActiveTimer = () => {
    if (activeTimerRef.current) { clearTimeout(activeTimerRef.current); activeTimerRef.current = null; }
  };
  const clearResumeTimer = () => {
    if (resumeTimerRef.current) { clearTimeout(resumeTimerRef.current); resumeTimerRef.current = null; }
  };

  // ── Stop microphone ──────────────────────────────────────────────
  const stopMic = useCallback(() => {
    if (recognitionRef.current && isRunningRef.current) {
      try { recognitionRef.current.stop(); } catch (_) {}
      isRunningRef.current = false;
      setMicOn(false);
    }
  }, []);

  // ── Start microphone (defined below, used in resumeMic) ─────────
  // Forward declaration via ref so resumeMic can call startMic
  const startMicRef = useRef<() => void>(() => {});

  // ── Resume mic after AI finishes speaking ────────────────────────
  const resumeMic = useCallback((delayMs = 900) => {
    clearResumeTimer();
    resumeTimerRef.current = setTimeout(() => {
      if (!isMutedRef.current && !isRunningRef.current) {
        startMicRef.current();
      }
    }, delayMs);
  }, []);

  // ── Speak and auto-resume mic after speech ends ──────────────────
  const speakThenListen = useCallback((text: string, resumeDelay = 1000) => {
    isMutedRef.current = true;
    stopMic();                 // silence mic immediately
    stopSpeech();
    setState('speaking');
    setLastReply(text);
    speak(text);

    // Calculate how long the speech will take (rough: ~80 ms per char, min 1.5s)
    const duration = Math.max(1500, text.length * 80);
    clearResumeTimer();
    resumeTimerRef.current = setTimeout(() => {
      isMutedRef.current = false;
      resumeMic(resumeDelay);
      if (stateRef.current === 'speaking') setState('active');
    }, duration);
  }, [speak, stopSpeech, stopMic, resumeMic]);

  // ── Go to sleep ──────────────────────────────────────────────────
  const goPassive = useCallback(() => {
    clearActiveTimer();
    clearResumeTimer();
    setState('passive');
    setPanelOpen(false);
    lastCommandRef.current = '';
  }, []);

  // ── Execute the resolved action ──────────────────────────────────
  const executeAction = useCallback((tool: string, data: any, rawText: string) => {
    const t = rawText.toLowerCase();

    // Stop / sleep
    if (
      tool === 'STOP_NAVIGATE' ||
      /^(stop|cancel|quit|goodbye|bye|sleep|never mind|go to sleep)$/.test(t.trim())
    ) {
      goPassive();
      speakThenListen('Okay, going to sleep. Say Hello Vision whenever you need me.');
      return;
    }

    // Emergency / SOS
    if (tool === 'EMERGENCY' || /(sos|emergency|danger|help me|save me)/.test(t)) {
      playBeepAlert('danger');
      triggerVibration([400, 100, 400, 100, 400]);
      setCurrentPage('emergency-sos');
      speakThenListen('Emergency S O S activated! Navigating to emergency page. Stay calm. Help is being notified.');
      return;
    }

    // Call a named contact
    if (/(call|phone|dial|ring)/.test(t)) {
      const contact = extractContact(t);
      if (contact) {
        setCurrentPage('emergency-sos');
        speakThenListen(`Calling ${contact.name} at ${contact.phone}. Opening emergency page.`);
        return;
      }
    }

    // Location query — speak directly, no page change
    if (tool === 'GET_LOCATION' || /(where am i|my location|current location|find me)/.test(t)) {
      speakThenListen(
        `You are at ${realLocationAddress}. Coordinates: ${userCoords.lat.toFixed(4)} degrees North, ${userCoords.lng.toFixed(4)} degrees West.`
      );
      return;
    }

    // Repeat
    if (tool === 'REPEAT') {
      speakThenListen(data.speakableText || lastReply || 'I have nothing to repeat yet.');
      return;
    }

    // Help
    if (tool === 'HELP') {
      speakThenListen(
        'You can say: Open camera, Analyse camera, Navigate to hospital, Where am I, S O S, Call Michael, Read this document, What is around me, Nearby services, or Stop.'
      );
      return;
    }

    // ── Camera + instant analyze: "analyse what\'s in front", "scan area", "what do you see" ──
    if (
      tool === 'OBJECT_DETECTION' ||
      /(analys|what.*(front|see|around)|scan|describe|around me|in front of me|what is there)/.test(t)
    ) {
      // Navigate to camera page
      setCurrentPage('object-detection');

      // After 500ms dispatch vision_command to trigger auto-capture
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('vision_command', { detail: { action: 'OBJECT_DETECTION' } }));
      }, 500);

      speakThenListen('Opening camera. Analysing what is in front of you. Please wait 3 seconds.', 500);

      // After camera captures+analyses (3s init + 2s analysis = 5.5s), read the result
      setTimeout(() => {
        fetch('/api/ai/detect-objects', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ imageBase64: '' }),
        })
          .then((r) => r.json())
          .then((result) => {
            const summary = result.speakableAlert || result.summary || 'Analysis complete.';
            lastVisionSummaryRef.current = summary;
            speakThenListen(
              `Camera analysis complete. ${summary} You can now say: navigate there, or ask me about what was seen.`,
              1000
            );
          })
          .catch(() => {
            speakThenListen('Camera analysis complete. Check the screen for detected objects.');
          });
      }, 5500);
      return;
    }

    // ── Follow-up: navigate to what was detected ──
    if (
      /(navigate there|go there|route to that|direction to that|how to get there|take me there|path to that|find route)/.test(t)
    ) {
      const lastSeen = lastVisionSummaryRef.current;
      if (lastSeen) {
        setCurrentPage('live-navigation');
        speakThenListen(
          `Navigating to the area. Based on last camera scan: ${lastSeen}. Starting route now. Walk straight ahead and follow my voice guidance.`,
          1000
        );
      } else {
        speakThenListen(
          'I do not have a recent camera scan. Please say: analyse camera first, then I will give you directions.'
        );
      }
      return;
    }

    // ── What did you see / repeat camera results ──
    if (/(what did you see|what was detected|tell me again|what was there|repeat camera|repeat scan)/.test(t)) {
      const lastSeen = lastVisionSummaryRef.current;
      if (lastSeen) {
        speakThenListen(`Last camera result: ${lastSeen}`);
      } else {
        speakThenListen('No camera scan yet. Say: open camera or analyse what is in front of me.');
      }
      return;
    }

    // Page navigation tools
    const pageForTool: Record<string, string> = {
      OPEN_CAMERA:       'object-detection',
      OBJECT_DETECTION:  'object-detection',
      OCR:               'object-detection',
      COLOR_DETECTION:   'object-detection',
      PERSON_DETECTION:  'object-detection',
      NAVIGATE:          'live-navigation',
      GET_LOCATION:      'dashboard',
    };
    const targetPage = extractPage(t) || pageForTool[tool] || null;

    if (targetPage) {
      setCurrentPage(targetPage as any);

      // If it's a camera analysis command, fire event to trigger ObjectDetectionPage
      if (['OPEN_CAMERA', 'OBJECT_DETECTION', 'OCR', 'COLOR_DETECTION', 'PERSON_DETECTION'].includes(tool)) {
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent('vision_command', { detail: { action: tool } }));
        }, 500); // give page time to mount
        speakThenListen('Opening camera and analyzing...', 4000); // Give time for analysis
        return;
      }

      const friendlyNames: Record<string, string> = {
        'live-navigation':     'Live Navigation',
        'object-detection':    'Camera Vision',
        'emergency-sos':       'Emergency SOS',
        'nearby-services':     'Nearby Services',
        'dashboard':           'Dashboard',
        'voice-assistant':     'Voice Assistant',
        'accessibility-settings': 'Accessibility Settings',
        'user-profile':        'My Profile',
        'auth':                'Authentication',
      };
      const friendlyPage = friendlyNames[targetPage] || targetPage.replace(/-/g, ' ');
      const replyText = data.speakableText || data.reply || `Opening ${friendlyPage}.`;
      speakThenListen(replyText);
      return;
    }

    // General / greeting / thanks — just speak the reply
    speakThenListen(
      data.speakableText || data.reply ||
      "I heard you but I'm not sure what to do. Try saying: open camera, navigate, S O S, or where am I."
    );
  }, [
    goPassive, speakThenListen, playBeepAlert, triggerVibration,
    setCurrentPage, realLocationAddress, userCoords, lastReply,
  ]);

  // ── Process command via AI API ───────────────────────────────────
  const processCommand = useCallback(async (commandText: string) => {
    if (!commandText.trim()) return;

    // Deduplication — ignore if same text within 3 seconds
    const now = Date.now();
    if (
      commandText.toLowerCase() === lastCommandRef.current.toLowerCase() &&
      now - lastCommandTimeRef.current < 3000
    ) {
      console.log('[GlobalVoice] Duplicate command ignored:', commandText);
      resumeMic(600);
      return;
    }
    lastCommandRef.current = commandText;
    lastCommandTimeRef.current = now;

    setState('processing');
    setLastHeard(commandText);
    stopMic(); // keep mic off while processing

    // ── Handle typing into forms locally before calling API ──
    // e.g. "type email address as sarah@gmail.com"
    const typeMatch = commandText.match(/^(?:type|enter|fill|set)\s+(.+?)\s+(?:is|as|to|into|in)\s+(.+)$/i);
    if (typeMatch) {
      const fieldName = typeMatch[1].toLowerCase().trim();
      let value = typeMatch[2].trim().replace(/[.!?]$/, '');
      
      const inputs = Array.from(document.querySelectorAll('input, textarea')) as HTMLInputElement[];
      const target = inputs.find(el => {
        const name = (el.getAttribute('name') || '').toLowerCase();
        const id = (el.id || '').toLowerCase();
        const placeholder = (el.getAttribute('placeholder') || '').toLowerCase();
        const aria = (el.getAttribute('aria-label') || '').toLowerCase();
        
        return name.includes(fieldName) || id.includes(fieldName) || placeholder.includes(fieldName) || aria.includes(fieldName) ||
               (fieldName.includes('email') && el.type === 'email') ||
               (fieldName.includes('password') && el.type === 'password') ||
               (fieldName.includes('name') && placeholder.includes('name')) ||
               (fieldName.includes('phone') && el.type === 'tel');
      });

      if (target) {
        if (target.type === 'email') {
          value = value.replace(/\s+at\s+/i, '@').replace(/\s+dot\s+/i, '.').replace(/\s+/g, '');
        }
        const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")?.set;
        if (nativeInputValueSetter) {
          nativeInputValueSetter.call(target, value);
          target.dispatchEvent(new Event('input', { bubbles: true }));
          speakThenListen(`Entered ${value} into ${fieldName}.`);
          return;
        }
      }
      speakThenListen(`I couldn't find a field for ${fieldName} on this page.`);
      return;
    }

    // ── Handle clicking buttons locally ──
    const submitMatch = commandText.match(/^(?:click|press|submit)\s*(.*)$/i);
    if (submitMatch) {
       const btnName = submitMatch[1] ? submitMatch[1].toLowerCase() : 'submit';
       const btns = Array.from(document.querySelectorAll('button'));
       const target = btns.find(b => b.textContent?.toLowerCase().includes(btnName) || (btnName === 'submit' && b.type === 'submit'));
       if (target) {
          target.click();
          speakThenListen(`Clicked ${target.textContent}.`, 1500);
          return;
       }
    }

    try {
      const res = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: commandText,
          locationContext: `${realLocationAddress} (${userCoords.lat.toFixed(4)}°N, ${userCoords.lng.toFixed(4)}°W)`,
        }),
      });
      const data = await res.json();
      executeAction(data.tool || 'GENERAL', data, commandText);
    } catch {
      // Fallback — try local routing
      const fallbackPage = extractPage(commandText.toLowerCase());
      if (fallbackPage) {
        setCurrentPage(fallbackPage as any);
        speakThenListen(`Opening ${fallbackPage.replace(/-/g, ' ')}.`);
      } else {
        speakThenListen(`I heard: ${commandText}. Try saying open camera, navigate, or S O S.`);
      }
    }
  }, [executeAction, realLocationAddress, userCoords, setCurrentPage, speakThenListen, stopMic, resumeMic]);

  // ── Build and start the SpeechRecognition instance ──────────────
  const startMic = useCallback(() => {
    if (isRunningRef.current || isMutedRef.current) return;

    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      console.warn('[GlobalVoice] SpeechRecognition not supported.');
      return;
    }

    const rec = new SR();
    rec.continuous       = false;   // single utterance — prevents looping
    rec.interimResults   = false;
    rec.lang             = 'en-US';
    rec.maxAlternatives  = 1;

    rec.onstart = () => {
      isRunningRef.current = true;
      setMicOn(true);
    };

    rec.onresult = (event: any) => {
      if (isMutedRef.current) return; // AI still speaking — discard

      const result    = event.results[0];
      if (!result || !result.isFinal) return;
      const heard = result[0].transcript.trim();
      if (!heard) return;

      console.log(`[GlobalVoice] ✅ Heard: "${heard}" | state: ${stateRef.current}`);

      if (stateRef.current === 'passive') {
        if (isWakeWord(heard)) {
          playBeepAlert('info');
          triggerVibration([100, 50, 100]);
          setState('active');
          setPanelOpen(true);
          setLastHeard('');
          setLastReply('');
          clearActiveTimer();

          // Greet — mic is muted during greeting
          speakThenListen(
            "Yes, I'm here. What do you need? You can say: open camera, navigate to hospital, S O S, where am I, or call Michael.",
            1000
          );

          // Auto-sleep after 30s if no command
          activeTimerRef.current = setTimeout(() => {
            if (stateRef.current === 'active') {
              goPassive();
              speak('No command received. Going to sleep. Say Hello Vision to wake me.');
            }
          }, 30000);
        } else {
          // Not a wake word — restart listening
          resumeMic(200);
        }
      } else if (stateRef.current === 'active' || stateRef.current === 'speaking') {
        clearActiveTimer();

        // Quick stop commands
        const lower = heard.toLowerCase().trim();
        if (['stop', 'cancel', 'goodbye', 'bye', 'sleep', 'never mind'].includes(lower)) {
          goPassive();
          speakThenListen('Okay. Going to sleep. Say Hello Vision when you need me.');
          return;
        }

        // Skip if it echoes the wake word again
        if (isWakeWord(heard)) {
          resumeMic(400);
          return;
        }

        // Process the real command
        processCommand(heard);

        // Auto-sleep timer after command (reset on each command)
        activeTimerRef.current = setTimeout(() => {
          if (stateRef.current === 'active') {
            speakThenListen('Anything else? Say Hello Vision anytime.');
            setTimeout(() => {
              if (stateRef.current === 'active') goPassive();
            }, 12000);
          }
        }, 20000);
      }
    };

    rec.onerror = (e: any) => {
      isRunningRef.current = false;
      setMicOn(false);
      if (e.error === 'no-speech' || e.error === 'aborted') {
        // Silent — restart normally
        if (!isMutedRef.current) resumeMic(300);
        return;
      }
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        console.error('[GlobalVoice] Mic permission denied.');
        setState('passive');
        return;
      }
      console.warn('[GlobalVoice] Error:', e.error);
      if (!isMutedRef.current) resumeMic(800);
    };

    rec.onend = () => {
      isRunningRef.current = false;
      setMicOn(false);
      // Restart if not muted (not speaking)
      if (!isMutedRef.current) {
        resumeMic(300);
      }
    };

    try {
      rec.start();
      recognitionRef.current = rec;
    } catch (err) {
      console.warn('[GlobalVoice] Could not start:', err);
      isRunningRef.current = false;
      if (!isMutedRef.current) resumeMic(1000);
    }
  }, [speakThenListen, processCommand, goPassive, resumeMic, speak, playBeepAlert, triggerVibration]);

  // Wire up the forward ref
  useEffect(() => {
    startMicRef.current = startMic;
  }, [startMic]);

  // ── CRITICAL: Watch isSpeaking — pause mic while AI talks ────────
  useEffect(() => {
    if (isSpeaking) {
      // AI started talking — immediately kill mic so it can't hear itself
      isMutedRef.current = true;
      stopMic();
    } else {
      // AI stopped talking — resume mic after a buffer delay
      // Only unmute if our own speakThenListen hasn't already scheduled a resume
      // (it schedules its own — we just unmute the flag here as backup)
      clearResumeTimer();
      resumeTimerRef.current = setTimeout(() => {
        isMutedRef.current = false;
        if (!isRunningRef.current) {
          startMicRef.current();
        }
      }, 900); // 900ms buffer after speech ends
    }
  }, [isSpeaking, stopMic]);

  // ── Boot: start mic 2 seconds after mount ───────────────────────
  useEffect(() => {
    const boot = setTimeout(() => {
      startMicRef.current();
    }, 2000);

    return () => {
      clearTimeout(boot);
      clearActiveTimer();
      clearResumeTimer();
      stopMic();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── UI helpers ───────────────────────────────────────────────────
  const stateLabel: Record<AssistantState, string> = {
    passive:    'Say "Hello Vision"',
    active:     'Listening...',
    processing: 'Thinking...',
    speaking:   'Speaking...',
  };

  const stateColor: Record<AssistantState, string> = {
    passive:    'bg-slate-800 border-slate-600',
    active:     'bg-emerald-700 border-emerald-400',
    processing: 'bg-yellow-700 border-yellow-400',
    speaking:   'bg-indigo-700 border-indigo-400',
  };

  const isActive = state !== 'passive';

  return (
    <>
      {/* ── Floating Indicator — always bottom-left ──────────────── */}
      <button
        className={`
          fixed bottom-6 left-6 z-50 flex items-center gap-2.5 px-4 py-3
          rounded-2xl border-2 shadow-2xl transition-all duration-300
          ${stateColor[state]}
          ${isActive ? 'scale-105' : 'opacity-75 hover:opacity-100'}
          focus:outline-none focus:ring-2 focus:ring-white
        `}
        aria-label={`Voice Assistant: ${stateLabel[state]}`}
        onClick={() => {
          if (state === 'passive') {
            // Manual tap — go active without wake word
            playBeepAlert('info');
            setState('active');
            setPanelOpen(true);
            speakThenListen("I'm listening. What do you need?", 800);
          } else {
            goPassive();
            speakThenListen('Voice assistant sleeping. Say Hello Vision to wake me.');
          }
        }}
      >
        {/* Icon */}
        <div className="relative flex-shrink-0">
          {state === 'speaking' ? (
            <Volume2 className="w-5 h-5 text-white animate-bounce" />
          ) : state === 'processing' ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : state === 'active' ? (
            <Waves className="w-5 h-5 text-white animate-pulse" />
          ) : (
            <Mic className={`w-5 h-5 ${micOn ? 'text-emerald-300' : 'text-slate-400'}`} />
          )}

          {/* Pulsing ring when active */}
          {isActive && (
            <span className="absolute -inset-1 rounded-full border-2 border-white/30 animate-ping pointer-events-none" />
          )}
        </div>

        {/* Text */}
        <div className="flex flex-col items-start">
          <span className="text-white font-black text-[11px] uppercase tracking-widest leading-none">
            Vision AI
          </span>
          <span className="text-white/80 text-xs font-semibold">
            {stateLabel[state]}
          </span>
        </div>

        {/* Mic mute badge */}
        {isSpeaking && (
          <span className="ml-1 flex items-center gap-1 bg-red-600/80 border border-red-400 rounded-lg px-1.5 py-0.5 text-white text-[10px] font-bold">
            <MicOff className="w-3 h-3" /> Muted
          </span>
        )}
      </button>

      {/* ── Active Panel — appears when awoken ──────────────────── */}
      {panelOpen && (
        <div
          className="fixed bottom-24 left-6 z-50 w-80 rounded-3xl border-2 border-emerald-600/50 shadow-2xl bg-slate-900/97 backdrop-blur-lg p-5 space-y-4 animate-slide-up"
          aria-live="assertive"
          role="region"
          aria-label="Voice assistant conversation"
        >
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${
                state === 'active'     ? 'bg-emerald-400 animate-pulse' :
                state === 'processing' ? 'bg-yellow-400 animate-pulse' :
                state === 'speaking'   ? 'bg-indigo-400 animate-bounce' :
                                          'bg-slate-500'
              }`} />
              <span className="text-white font-black text-sm">VisionGuide AI</span>
              {isSpeaking && (
                <span className="flex items-center gap-1 text-[10px] font-bold text-indigo-300 bg-indigo-950 border border-indigo-700 px-1.5 py-0.5 rounded-lg">
                  <Volume2 className="w-3 h-3" /> Speaking…
                </span>
              )}
              {micOn && !isSpeaking && (
                <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-300 bg-emerald-950 border border-emerald-700 px-1.5 py-0.5 rounded-lg">
                  <Mic className="w-3 h-3 animate-pulse" /> Listening…
                </span>
              )}
            </div>
            <button
              onClick={() => {
                goPassive();
                speak('Voice assistant sleeping.');
              }}
              className="text-slate-400 hover:text-white text-xs font-bold px-2 py-1 rounded-lg hover:bg-slate-800 transition-colors"
              aria-label="Close and sleep"
            >
              ✕ Sleep
            </button>
          </div>

          {/* What was heard */}
          {lastHeard && (
            <div className="bg-blue-950/70 border border-blue-800 rounded-2xl p-3">
              <p className="text-[10px] font-bold text-blue-300 uppercase tracking-widest mb-1">You said</p>
              <p className="text-white font-semibold text-sm leading-snug">"{lastHeard}"</p>
            </div>
          )}

          {/* AI response */}
          {lastReply && (
            <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-3">
              <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest mb-1">Vision AI</p>
              <p className="text-slate-100 font-semibold text-sm leading-snug">{lastReply}</p>
            </div>
          )}

          {/* Status bar */}
          <div className="flex items-center gap-2">
            <div className={`flex-1 h-1 rounded-full transition-colors duration-300 ${
              state === 'active'     ? 'bg-emerald-500 animate-pulse' :
              state === 'processing' ? 'bg-yellow-500 animate-pulse' :
              state === 'speaking'   ? 'bg-indigo-500' :
                                        'bg-slate-700'
            }`} />
            <span className="text-xs font-bold text-slate-400">{stateLabel[state]}</span>
          </div>

          {/* Mic mute warning */}
          {isSpeaking && (
            <div className="flex items-center gap-2 p-2 bg-red-950/50 border border-red-800 rounded-xl">
              <MicOff className="w-4 h-4 text-red-400 flex-shrink-0" />
              <p className="text-xs font-bold text-red-300">
                Mic paused — waiting for AI to finish speaking…
              </p>
            </div>
          )}

          {/* Command hints when idle & listening */}
          {state === 'active' && !isSpeaking && (
            <div className="border-t border-slate-800 pt-3">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
                Try saying:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {[
                  'Open camera',
                  'SOS',
                  'Where am I?',
                  'Navigate to hospital',
                  'Call Michael',
                  'Describe scene',
                  'Nearby pharmacy',
                  'Stop',
                ].map((h) => (
                  <span
                    key={h}
                    className="px-2 py-1 bg-slate-800 border border-slate-700 rounded-lg text-[11px] text-slate-300 font-semibold"
                  >
                    {h}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Debug input for automated testing (simulates microphone) */}
      <input
        id="voice-debug-input"
        type="text"
        placeholder="Test voice command..."
        className="fixed bottom-0 right-0 z-[9999] w-40 h-6 text-xs bg-black text-white border border-slate-700 opacity-30 hover:opacity-100 focus:opacity-100"
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            const val = e.currentTarget.value.trim();
            e.currentTarget.value = '';
            if (val.toLowerCase() === 'hello vision') {
              setState('active');
              setPanelOpen(true);
              speakThenListen("I'm listening. What do you need?", 800);
            } else {
              processCommand(val);
            }
          }
        }}
      />
    </>
  );
};
