import React, { useState } from 'react';
import { useAccessibility } from '../context/AccessibilityContext';
import { MOCK_NEARBY_PLACES } from '../data/mockData';
import { NearbyPlace } from '../types';
import { 
  MapPin, 
  Hospital, 
  Pill, 
  Bus, 
  TrainTrack, 
  Landmark, 
  Accessibility, 
  Navigation, 
  Volume2, 
  Phone, 
  Clock, 
  CheckCircle2,
  Search
} from 'lucide-react';

export const NearbyServicesPage: React.FC = () => {
  const { speak, setCurrentPage, userCoords, realLocationAddress, isLiveGpsActive } = useAccessibility();

  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [selectedPlace, setSelectedPlace] = useState<NearbyPlace>(MOCK_NEARBY_PLACES[0]);
  const [searchQuery, setSearchQuery] = useState('');

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distKm = R * c;
    if (distKm < 1) {
      return `${Math.round(distKm * 1000)}m`;
    }
    return `${distKm.toFixed(1)} km`;
  };

  const categories = [
    { id: 'all', label: 'All Safe Places', icon: MapPin },
    { id: 'hospital', label: 'Hospitals & ER', icon: Hospital },
    { id: 'pharmacy', label: 'Pharmacies', icon: Pill },
    { id: 'bus_stop', label: 'Bus Stops', icon: Bus },
    { id: 'railway', label: 'Railway Hubs', icon: TrainTrack },
    { id: 'atm', label: 'Audio ATMs', icon: Landmark },
    { id: 'restroom', label: 'Restrooms', icon: Accessibility }
  ];

  const processedPlaces = MOCK_NEARBY_PLACES.map((p) => {
    const liveDist = calculateDistance(userCoords.lat, userCoords.lng, p.lat, p.lng);
    return {
      ...p,
      formattedDistance: liveDist
    };
  });

  const filteredPlaces = processedPlaces.filter((place) => {
    const matchesCategory = activeCategory === 'all' || place.category === activeCategory;
    const matchesSearch = place.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          place.address.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleStartRouteToPlace = (place: NearbyPlace) => {
    speak(`Starting route navigation to ${place.name}. Distance: ${place.formattedDistance}.`);
    setCurrentPage('live-navigation');
  };

  const handleSpeakPlaceInfo = (place: NearbyPlace) => {
    speak(`${place.name}. Distance: ${place.formattedDistance}. Address: ${place.address}. Accessible features include: ${place.accessibleFeatures.join(', ')}.`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-left">
      
      {/* Header */}
      <div className="bg-slate-900 border-2 border-slate-700 rounded-3xl p-6 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white">Nearby Accessible Services</h1>
          <p className="text-slate-300 text-base">Find hospitals, pharmacies, transit hubs, and ATMs equipped with braille and audio aids.</p>
          <div className="mt-2 flex items-center space-x-2 text-xs font-bold text-emerald-400">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>Live Device GPS: {realLocationAddress} ({userCoords.lat.toFixed(4)}° N, {userCoords.lng.toFixed(4)}° W) • Accuracy: ±{userCoords.accuracy}m</span>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-5 h-5 absolute left-4 top-3.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search nearby places..."
            className="w-full bg-slate-950 border-2 border-slate-700 focus:border-blue-500 rounded-2xl py-2.5 pl-12 pr-4 text-white text-sm font-medium outline-none"
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
        {categories.map((cat) => {
          const IconComp = cat.icon;
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => {
                setActiveCategory(cat.id);
                speak(`Filter category changed to ${cat.label}`);
              }}
              className={`px-4 py-3 rounded-2xl font-bold text-sm flex items-center space-x-2 shrink-0 border transition-all cursor-pointer ${
                isActive
                  ? 'bg-blue-600 text-white border-blue-400 shadow-md'
                  : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
              }`}
            >
              <IconComp className="w-4 h-4" />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Split View: Map Representation + Place Details */}
      <div className="grid lg:grid-cols-12 gap-8">
        
        {/* Left Column: List of Filtered Places (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <h2 className="text-sm font-bold uppercase text-slate-400 tracking-wider">
            Safe Places List ({filteredPlaces.length})
          </h2>

          <div className="space-y-3.5 max-h-[560px] overflow-y-auto pr-1">
            {filteredPlaces.map((place) => {
              const isSelected = selectedPlace.id === place.id;
              return (
                <div
                  key={place.id}
                  onClick={() => {
                    setSelectedPlace(place);
                    handleSpeakPlaceInfo(place);
                  }}
                  className={`p-5 rounded-2xl border-2 transition-all cursor-pointer space-y-3 ${
                    isSelected
                      ? 'bg-blue-950/80 border-blue-400 shadow-xl'
                      : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                  }`}
                  role="button"
                  tabIndex={0}
                  aria-label={`Select ${place.name}`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-extrabold text-white text-base">{place.name}</h3>
                      <p className="text-xs text-slate-400 font-medium">{place.address}</p>
                    </div>
                    <span className="text-xs font-black text-emerald-400 bg-emerald-950 px-2.5 py-1 rounded-full border border-emerald-800 shrink-0">
                      {place.formattedDistance}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {place.accessibleFeatures.map((feat) => (
                      <span key={feat} className="text-[11px] font-bold text-blue-300 bg-blue-950 px-2 py-0.5 rounded-md border border-blue-800/60">
                        ✓ {feat}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Selected Place Details + Map Canvas (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-slate-900 border-2 border-slate-700 rounded-3xl p-6 shadow-2xl space-y-6">
            
            {/* Header info */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div>
                <span className="text-xs font-bold uppercase text-blue-400 tracking-wider">
                  Selected Service Location
                </span>
                <h2 className="text-2xl font-black text-white">{selectedPlace.name}</h2>
                <p className="text-slate-300 text-sm font-medium">{selectedPlace.address}</p>
              </div>

              <button
                onClick={() => handleStartRouteToPlace(selectedPlace)}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-base rounded-2xl shadow-xl border border-blue-400 flex items-center justify-center space-x-2 cursor-pointer shrink-0"
              >
                <Navigation className="w-5 h-5" />
                <span>Navigate Here</span>
              </button>
            </div>

            {/* Interactive Map Visualizer */}
            <div className="relative h-64 rounded-2xl bg-slate-950 overflow-hidden border-2 border-slate-800 p-4 flex flex-col justify-between">
              
              {/* Map Canvas styling */}
              <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:24px_24px] opacity-40" />

              <div className="relative z-10 flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-400 bg-emerald-950 px-3 py-1 rounded-full border border-emerald-800">
                  Open 24/7 • Audio Beacons Enabled
                </span>
                <span className="text-xs font-bold text-slate-300 bg-slate-900 px-3 py-1 rounded-full border border-slate-800">
                  Rating ★ {selectedPlace.rating || 4.8}
                </span>
              </div>

              {/* Pin Graphics */}
              <div className="relative z-10 flex items-center justify-center py-6">
                <div className="p-4 bg-blue-600 text-white rounded-full shadow-2xl animate-bounce border-2 border-white">
                  <MapPin className="w-8 h-8" />
                </div>
              </div>

              <div className="relative z-10 text-center text-xs text-slate-300 font-bold bg-slate-900/90 py-2 rounded-xl border border-slate-800">
                GPS Coordinates: {selectedPlace.lat}° N, {selectedPlace.lng}° W
              </div>
            </div>

            {/* Accessibility Features Badges */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold uppercase text-slate-400 tracking-wider">
                Accessibility Infrastructure Available
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {selectedPlace.accessibleFeatures.map((feat) => (
                  <div key={feat} className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex items-center space-x-2 text-sm font-bold text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Read Info Aloud Button */}
            <button
              onClick={() => handleSpeakPlaceInfo(selectedPlace)}
              className="w-full py-3.5 bg-slate-800 hover:bg-slate-700 text-slate-100 font-extrabold text-sm rounded-2xl border border-slate-700 flex items-center justify-center space-x-2 cursor-pointer"
            >
              <Volume2 className="w-5 h-5 text-indigo-400" />
              <span>Read Location Overview Aloud</span>
            </button>

          </div>
        </div>

      </div>

    </div>
  );
};
