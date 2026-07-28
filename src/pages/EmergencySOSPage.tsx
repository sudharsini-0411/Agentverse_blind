import React, { useState, useEffect } from 'react';
import { useAccessibility } from '../context/AccessibilityContext';
import { MOCK_EMERGENCY_CONTACTS } from '../data/mockData';
import { 
  ShieldAlert, 
  PhoneCall, 
  MessageSquare, 
  MapPin, 
  Share2, 
  CheckCircle, 
  Siren, 
  AlertOctagon, 
  Activity, 
  Radio, 
  Volume2
} from 'lucide-react';

export const EmergencySOSPage: React.FC = () => {
  const { speak, playBeepAlert, triggerVibration, user } = useAccessibility();

  const [sosTriggered, setSosTriggered] = useState(false);
  const [countdown, setCountdown] = useState(5);
  const [sosDispatched, setSosDispatched] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  // SOS Countdown timer
  useEffect(() => {
    let timer: any;
    if (sosTriggered && countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prev) => {
          const next = prev - 1;
          speak(`${next}...`);
          playBeepAlert('danger');
          triggerVibration([300, 100]);
          return next;
        });
      }, 1000);
    } else if (sosTriggered && countdown === 0) {
      setSosTriggered(false);
      setSosDispatched(true);
      setStatusMessage('SOS Alert Dispatched! Live GPS coordinates sent to Michael Jenkins & City 911.');
      speak('Emergency SOS dispatched successfully! Live location shared with emergency contacts.');
      playBeepAlert('danger');
      triggerVibration([500, 200, 500]);
    }

    return () => clearInterval(timer);
  }, [sosTriggered, countdown]);

  const handleStartSOS = () => {
    setSosTriggered(true);
    setCountdown(5);
    setSosDispatched(false);
    speak('Emergency SOS triggered. Countdown started. Press Cancel within 5 seconds to abort.');
    playBeepAlert('danger');
    triggerVibration([400, 100, 400]);
  };

  const handleCancelSOS = () => {
    setSosTriggered(false);
    setCountdown(5);
    speak('Emergency SOS canceled.');
  };

  const handleCallContact = (contactName: string, phone: string) => {
    speak(`Initiating call to ${contactName} at ${phone}.`);
  };

  const handleShareLocation = () => {
    speak('GPS coordinates shared to primary contacts via automated SMS.');
    setStatusMessage('GPS position (37.7749° N, 122.4194° W) broadcasted.');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-10 text-left">
      
      {/* Top Banner */}
      <div className="bg-red-950/80 border-2 border-red-500 rounded-3xl p-6 shadow-2xl text-white space-y-3">
        <div className="flex items-center space-x-3">
          <Siren className="w-8 h-8 text-red-400 animate-bounce" />
          <h1 className="text-3xl font-black">Emergency SOS & Response Center</h1>
        </div>
        <p className="text-red-100 text-base font-medium">
          Triggers high-priority alerts, sends precise GPS coordinates, and dials designated caregivers or 911 dispatchers instantly.
        </p>
      </div>

      {/* Main Giant SOS Trigger Button Box */}
      <div className="bg-slate-900 border-2 border-slate-700 rounded-3xl p-8 shadow-2xl text-center space-y-6">
        
        {sosDispatched && (
          <div className="p-4 bg-emerald-950 border-2 border-emerald-500 rounded-2xl text-emerald-200 font-extrabold text-base flex items-center justify-center space-x-3">
            <CheckCircle className="w-6 h-6 text-emerald-400 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}

        {!sosTriggered ? (
          <div className="space-y-4">
            <button
              id="btn-giant-sos-trigger"
              onClick={handleStartSOS}
              className="w-56 h-56 mx-auto rounded-full bg-gradient-to-tr from-red-700 via-red-600 to-red-500 hover:from-red-600 hover:to-red-400 text-white font-black text-3xl shadow-2xl shadow-red-600/50 border-4 border-red-300 flex flex-col items-center justify-center space-y-2 transition-all hover:scale-105 active:scale-95 cursor-pointer"
              aria-label="Tap to trigger Emergency SOS"
            >
              <AlertOctagon className="w-16 h-16 text-white animate-pulse" />
              <span>TAP SOS</span>
              <span className="text-xs font-bold text-red-200">Broadcast Alert</span>
            </button>
            <p className="text-slate-400 text-sm font-semibold">
              Tap large red button to trigger 5-second emergency countdown.
            </p>
          </div>
        ) : (
          <div className="space-y-6 py-6 bg-red-950/60 rounded-3xl border-2 border-red-500 p-6 animate-pulse">
            <div className="text-6xl font-black text-white">{countdown}</div>
            <p className="text-xl font-extrabold text-red-200">
              Dispatching SOS Alert to Caregiver & 911 in {countdown} seconds!
            </p>
            <button
              onClick={handleCancelSOS}
              className="px-8 py-4 bg-slate-800 hover:bg-slate-700 text-white font-black text-lg rounded-2xl border-2 border-slate-600 cursor-pointer"
            >
              Cancel SOS Alert
            </button>
          </div>
        )}

        <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={handleShareLocation}
            className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-sm rounded-2xl border border-slate-700 flex items-center space-x-2 cursor-pointer"
          >
            <Share2 className="w-4 h-4 text-blue-400" />
            <span>Share Current Location</span>
          </button>

          <button
            onClick={() => speak(`Your medical info: ${user.emergencyMedicalInfo}`)}
            className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-sm rounded-2xl border border-slate-700 flex items-center space-x-2 cursor-pointer"
          >
            <Activity className="w-4 h-4 text-emerald-400" />
            <span>Read Medical Info</span>
          </button>
        </div>

      </div>

      {/* Emergency Contacts List */}
      <div className="bg-slate-900 border-2 border-slate-700 rounded-3xl p-6 shadow-xl space-y-4">
        <h2 className="text-2xl font-black text-white flex items-center justify-between">
          <span>Designated Emergency Contacts</span>
          <span className="text-xs text-slate-400 font-bold">One-Tap Direct Dial</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {MOCK_EMERGENCY_CONTACTS.map((c) => (
            <div key={c.id} className="p-5 bg-slate-950 border-2 border-slate-800 rounded-2xl space-y-4">
              <div className="flex items-center space-x-3">
                {c.avatarUrl ? (
                  <img src={c.avatarUrl} alt={c.name} className="w-12 h-12 rounded-full object-cover border border-blue-400" />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-red-600 text-white font-black flex items-center justify-center text-lg">
                    911
                  </div>
                )}
                <div>
                  <p className="font-extrabold text-white text-base">{c.name}</p>
                  <p className="text-xs text-slate-400 font-medium">{c.relation}</p>
                </div>
              </div>

              <div className="flex items-center space-x-2 pt-2 border-t border-slate-800">
                <button
                  onClick={() => handleCallContact(c.name, c.phone)}
                  className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl flex items-center justify-center space-x-1.5 border border-emerald-400 shadow-md cursor-pointer"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>Call {c.phone}</span>
                </button>

                <button
                  onClick={() => speak(`Sending text message to ${c.name}`)}
                  className="p-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 cursor-pointer"
                  title="SMS Contact"
                >
                  <MessageSquare className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
