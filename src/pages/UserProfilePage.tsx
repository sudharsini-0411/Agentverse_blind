import React, { useState } from 'react';
import { useAccessibility } from '../context/AccessibilityContext';
import { MOCK_NAVIGATION_HISTORY } from '../data/mockData';
import { auth, db, doc, updateDoc } from '../lib/firebase';
import { 
  User, 
  MapPin, 
  Phone, 
  Battery, 
  History, 
  Zap, 
  ShieldCheck, 
  Activity, 
  Edit, 
  Check, 
  Smartphone,
  LogOut,
  Sliders
} from 'lucide-react';

export const UserProfilePage: React.FC = () => {
  const { user, logout, speak, setCurrentPage } = useAccessibility();

  const [savedHome, setSavedHome] = useState(user.homeAddress);
  const [savedWork, setSavedWork] = useState(user.workAddress);
  const [isEditingLocations, setIsEditingLocations] = useState(false);

  const handleSaveLocations = async () => {
    setIsEditingLocations(false);
    if (auth.currentUser) {
      try {
        await updateDoc(doc(db, 'users', auth.currentUser.uid), {
          homeAddress: savedHome,
          workAddress: savedWork
        });
      } catch (e) {
        console.warn('Sync location to Firestore error:', e);
      }
    }
    speak('Saved home and work addresses successfully.');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8 text-left">
      
      {/* Profile Header */}
      <div className="bg-slate-900 border-2 border-slate-700 rounded-3xl p-6 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center space-x-4">
          <div className="w-20 h-20 rounded-3xl bg-blue-600 text-white font-black text-3xl flex items-center justify-center border-2 border-blue-400 shadow-xl shadow-blue-600/30">
            {user.name.charAt(0)}
          </div>
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <h1 className="text-3xl font-black text-white">{user.name}</h1>
              <span className="px-2.5 py-0.5 text-xs font-bold bg-blue-500/20 border border-blue-400 text-blue-300 rounded-md">
                Verified User
              </span>
            </div>
            <p className="text-slate-300 text-sm font-medium">{user.email} • {user.phone}</p>
            <p className="text-xs text-emerald-400 font-extrabold uppercase">
              Profile: {user.impairmentType.replace('-', ' ')}
            </p>
          </div>
        </div>

        <button
          onClick={logout}
          className="px-5 py-3 bg-red-950/60 hover:bg-red-900 border border-red-700 text-red-200 font-bold text-sm rounded-2xl flex items-center space-x-2 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Grid: Saved Locations + Medical Emergency Info */}
      <div className="grid md:grid-cols-2 gap-8">
        
        {/* Saved Locations */}
        <div className="bg-slate-900 border-2 border-slate-700 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-black text-white flex items-center">
              <MapPin className="w-5 h-5 text-emerald-400 mr-2" />
              Saved Quick Locations
            </h2>
            <button
              onClick={() => {
                if (isEditingLocations) handleSaveLocations();
                else setIsEditingLocations(true);
              }}
              className="text-xs font-bold text-blue-400 hover:underline flex items-center"
            >
              <Edit className="w-3.5 h-3.5 mr-1" />
              <span>{isEditingLocations ? 'Save' : 'Edit'}</span>
            </button>
          </div>

          <div className="space-y-3">
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-1">
              <p className="text-xs font-bold text-slate-400 uppercase">Home Address</p>
              {isEditingLocations ? (
                <input
                  type="text"
                  value={savedHome}
                  onChange={(e) => setSavedHome(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white font-bold text-sm"
                />
              ) : (
                <p className="font-extrabold text-white text-base">{savedHome}</p>
              )}
            </div>

            <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-1">
              <p className="text-xs font-bold text-slate-400 uppercase">Work / Frequent Destination</p>
              {isEditingLocations ? (
                <input
                  type="text"
                  value={savedWork}
                  onChange={(e) => setSavedWork(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white font-bold text-sm"
                />
              ) : (
                <p className="font-extrabold text-white text-base">{savedWork}</p>
              )}
            </div>
          </div>
        </div>

        {/* Emergency Medical Record */}
        <div className="bg-slate-900 border-2 border-slate-700 rounded-3xl p-6 shadow-xl space-y-4">
          <h2 className="text-xl font-black text-white flex items-center">
            <Activity className="w-5 h-5 text-red-400 mr-2" />
            Medical Emergency Profile
          </h2>

          <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-slate-400">
              <span>Blood Type: <strong className="text-white text-sm">{user.bloodType}</strong></span>
              <span className="text-red-400">Auto-Shared on SOS</span>
            </div>
            <p className="text-sm font-semibold text-slate-200 leading-relaxed">
              "{user.emergencyMedicalInfo}"
            </p>
          </div>
        </div>

      </div>

      {/* Hardware Devices & History */}
      <div className="grid md:grid-cols-2 gap-8">
        
        {/* Paired Hardware Devices */}
        <div className="bg-slate-900 border-2 border-slate-700 rounded-3xl p-6 shadow-xl space-y-4">
          <h2 className="text-xl font-black text-white flex items-center">
            <Zap className="w-5 h-5 text-blue-400 mr-2" />
            Connected Hardware Peripherals
          </h2>

          <div className="space-y-3">
            {user.pairedDevices.map((dev) => (
              <div key={dev.name} className="p-4 bg-slate-950 border border-slate-800 rounded-2xl flex items-center justify-between">
                <div>
                  <p className="font-extrabold text-white text-sm">{dev.name}</p>
                  <p className="text-xs text-slate-400 capitalize">{dev.type}</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-emerald-400 bg-emerald-950 px-2.5 py-1 rounded-full border border-emerald-800">
                    {dev.batteryLevel}% Battery
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Navigation History */}
        <div className="bg-slate-900 border-2 border-slate-700 rounded-3xl p-6 shadow-xl space-y-4">
          <h2 className="text-xl font-black text-white flex items-center">
            <History className="w-5 h-5 text-indigo-400 mr-2" />
            Recent Navigation History
          </h2>

          <div className="space-y-3">
            {MOCK_NAVIGATION_HISTORY.map((h) => (
              <div key={h.id} className="p-3.5 bg-slate-950 border border-slate-800 rounded-2xl flex items-center justify-between">
                <div>
                  <p className="font-extrabold text-white text-sm">{h.destination}</p>
                  <p className="text-xs text-slate-400">{h.date} • {h.durationMinutes} mins</p>
                </div>
                <span className="text-xs font-bold text-emerald-400">
                  ✓ {h.obstaclesEncountered} avoided
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
