import { NearbyPlace, EmergencyContact, NavigationHistoryItem, DetectedObject } from '../types';

export const MOCK_NEARBY_PLACES: NearbyPlace[] = [
  {
    id: 'p1',
    name: 'St. Jude Community Hospital & ER',
    category: 'hospital',
    distanceMeters: 450,
    formattedDistance: '450 m (6 min walk)',
    estimatedTimeMin: 6,
    address: '120 Health Boulevard, District 4',
    isOpenNow: true,
    phoneNumber: '+1 (555) 911-0422',
    rating: 4.8,
    lat: 37.7752,
    lng: -122.4180,
    accessibleFeatures: ['Tactile Paving', 'Wheelchair Ramps', 'Braille Signage', 'Audio Elevators']
  },
  {
    id: 'p2',
    name: 'CarePlus 24/7 Pharmacy',
    category: 'pharmacy',
    distanceMeters: 180,
    formattedDistance: '180 m (2 min walk)',
    estimatedTimeMin: 2,
    address: '45 Market Street, Suite 1A',
    isOpenNow: true,
    phoneNumber: '+1 (555) 321-7788',
    rating: 4.6,
    lat: 37.7745,
    lng: -122.4190,
    accessibleFeatures: ['Automatic Doors', 'Audio Prescription Tags', 'Low Counter']
  },
  {
    id: 'p3',
    name: 'Central Metro Station & Bus Hub',
    category: 'bus_stop',
    distanceMeters: 320,
    formattedDistance: '320 m (4 min walk)',
    estimatedTimeMin: 4,
    address: 'Grand Central Plaza & 5th St',
    isOpenNow: true,
    phoneNumber: '+1 (555) 888-TRANS',
    rating: 4.5,
    lat: 37.7760,
    lng: -122.4205,
    accessibleFeatures: ['Audio Bus Arrivals', 'Guided Tactile Strips', 'Elevator to Platform']
  },
  {
    id: 'p4',
    name: 'Grand City Railway Junction',
    category: 'railway',
    distanceMeters: 850,
    formattedDistance: '850 m (11 min walk)',
    estimatedTimeMin: 11,
    address: '1 Station Square, Downtown',
    isOpenNow: true,
    phoneNumber: '+1 (555) 555-RAIL',
    rating: 4.7,
    lat: 37.7780,
    lng: -122.4150,
    accessibleFeatures: ['Staff Assistance Desk', 'Audio Beacon Navigation', 'Level Boarding']
  },
  {
    id: 'p5',
    name: 'First National Accessible ATM',
    category: 'atm',
    distanceMeters: 120,
    formattedDistance: '120 m (1 min walk)',
    estimatedTimeMin: 1,
    address: '88 Commerce Street Corner',
    isOpenNow: true,
    rating: 4.9,
    lat: 37.7741,
    lng: -122.4198,
    accessibleFeatures: ['Voice Guided ATM Jack', 'High Contrast Touchscreen', 'Physical Tactile Keypad']
  },
  {
    id: 'p6',
    name: 'Municipal Accessible Restrooms',
    category: 'restroom',
    distanceMeters: 230,
    formattedDistance: '230 m (3 min walk)',
    estimatedTimeMin: 3,
    address: 'Civic Park Entrance North',
    isOpenNow: true,
    rating: 4.4,
    lat: 37.7738,
    lng: -122.4210,
    accessibleFeatures: ['Automatic Door Release', 'Emergency Pull Cord', 'Braille Signage']
  }
];

export const MOCK_EMERGENCY_CONTACTS: EmergencyContact[] = [
  {
    id: 'c1',
    name: 'Michael Jenkins',
    relation: 'Spouse / Primary Caregiver',
    phone: '+1 (555) 492-0192',
    isPrimary: true,
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'c2',
    name: 'Dr. Evelyn Vance',
    relation: 'Primary Ophthalmologist',
    phone: '+1 (555) 892-3311',
    isPrimary: false,
    avatarUrl: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'c3',
    name: 'City Paramedic & SOS Response',
    relation: 'Emergency Services 911',
    phone: '911',
    isPrimary: false
  }
];

export const MOCK_NAVIGATION_HISTORY: NavigationHistoryItem[] = [
  {
    id: 'h1',
    destination: 'St. Jude Community Hospital',
    startLocation: 'Home (742 Evergreen Terr)',
    date: 'Today, 10:15 AM',
    distanceKm: 0.45,
    durationMinutes: 7,
    status: 'completed',
    obstaclesEncountered: 3
  },
  {
    id: 'h2',
    destination: 'CarePlus Pharmacy',
    startLocation: 'Central Bus Hub',
    date: 'Yesterday, 3:30 PM',
    distanceKm: 0.38,
    durationMinutes: 5,
    status: 'completed',
    obstaclesEncountered: 1
  },
  {
    id: 'h3',
    destination: 'City Library & Tech Center',
    startLocation: 'Home',
    date: 'Jul 24, 2026',
    distanceKm: 1.2,
    durationMinutes: 18,
    status: 'completed',
    obstaclesEncountered: 6
  }
];

export const INITIAL_DETECTED_OBJECTS: DetectedObject[] = [
  {
    id: 'o1',
    label: 'Pedestrian Crosswalk Line',
    confidence: 98,
    distance: '2.0m ahead',
    severity: 'info',
    bbox: [65, 15, 85, 85],
    speechDescription: 'Zebra crosswalk lines detected 2 meters straight ahead.',
    category: 'sign'
  },
  {
    id: 'o2',
    label: 'Concrete Curb Edge',
    confidence: 94,
    distance: '1.1m ahead',
    severity: 'warning',
    bbox: [75, 5, 95, 95],
    speechDescription: 'Warning: Step down curb in 1.1 meters.',
    category: 'structure'
  },
  {
    id: 'o3',
    label: 'Parked Electric Scooter',
    confidence: 89,
    distance: '0.8m on left',
    severity: 'warning',
    bbox: [35, 10, 68, 38],
    speechDescription: 'Low obstacle on your left. Scooter parked on sidewalk.',
    category: 'obstacle'
  },
  {
    id: 'o4',
    label: 'Pedestrian Walking Towards You',
    confidence: 91,
    distance: '3.5m ahead',
    severity: 'safe',
    bbox: [20, 50, 60, 75],
    speechDescription: 'A person walking in opposite direction at 1 o\'clock.',
    category: 'pedestrian'
  }
];

export const TESTIMONIALS = [
  {
    id: 't1',
    quote: "VisionGuide AI has completely given me back my confidence when walking alone downtown. The spatial voice alerts are astonishingly accurate!",
    author: "David Ross",
    role: "Visually Impaired Advocate & Student",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80"
  },
  {
    id: 't2',
    quote: "The combination of haptic vibration alerts and instant object recognition makes urban navigation so much safer for my patients.",
    author: "Dr. Maria Thorne",
    role: "Orientation & Mobility Specialist",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80"
  },
  {
    id: 't3',
    quote: "The Emergency SOS feature with auto-shared coordinates gave my family complete peace of mind whenever I commute to work.",
    author: "Elena Rostova",
    role: "Deafblind Commuter",
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80"
  }
];
