import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAccessibility } from '../context/AccessibilityContext';
import { useDetection } from '../context/DetectionContext';
import { DetectedObject } from '../types';
import {
  Navigation,
  Mic,
  MicOff,
  Volume2,
  ShieldAlert,
  Eye,
  Compass,
  MapPin,
  AlertTriangle,
  CheckCircle,
  Footprints,
  Play,
  Square,
  RotateCw,
  ArrowRight,
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Target,
  Clock,
  Ruler,
  LocateFixed,
  RefreshCw,
  TriangleAlert,
  Info,
  Radio,
  Smartphone,
} from 'lucide-react';

// ============ Types ============
type NavigationState = 'idle' | 'listening' | 'navigating' | 'arrived' | 'emergency';
type WalkingStatus = 'stopped' | 'walking' | 'turning' | 'crossing' | 'waiting';

interface RouteStep {
  id: string;
  instruction: string;
  distanceMeters: number;
  direction: 'straight' | 'left' | 'right' | 'slight-left' | 'slight-right' | 'uturn';
  landmark?: string;
}

interface NavigationRoute {
  destination: string;
  steps: RouteStep[];
  totalDistanceMeters: number;
  currentStepIndex: number;
}

const DEFAULT_ROUTE: NavigationRoute = {
  destination: '',
  steps: [],
  totalDistanceMeters: 0,
  currentStepIndex: -1,
};

const COMPASS_DIRECTIONS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

// ============ Route Generator ============
function generateRoute(destination: string): NavigationRoute {
  const destLower = destination.toLowerCase();
  let distance = 0;
  let steps: RouteStep[] = [];

  if (destLower.includes('library') || destLower.includes('book')) {
    distance = 180;
    steps = [
      { id: 'lib_1', instruction: 'Walk straight ahead 20 meters along the main corridor.', distanceMeters: 20, direction: 'straight', landmark: 'Information Desk' },
      { id: 'lib_2', instruction: 'Turn left at the water fountain.', distanceMeters: 10, direction: 'left', landmark: 'Water Fountain' },
      { id: 'lib_3', instruction: 'Continue straight for 30 meters past the study area.', distanceMeters: 30, direction: 'straight', landmark: 'Study Area' },
      { id: 'lib_4', instruction: 'Take the elevator to the second floor.', distanceMeters: 5, direction: 'straight', landmark: 'Elevator Bank' },
      { id: 'lib_5', instruction: 'Exit elevator and turn right.', distanceMeters: 5, direction: 'right' },
      { id: 'lib_6', instruction: 'Walk straight 40 meters. The Library entrance is on your left.', distanceMeters: 40, direction: 'straight', landmark: 'Library Entrance' },
      { id: 'lib_7', instruction: 'Turn left and enter through the automatic doors.', distanceMeters: 5, direction: 'left', landmark: 'Automatic Door' },
    ];
  } else if (destLower.includes('room') || destLower.includes('205') || destLower.includes('room 205')) {
    distance = 100;
    steps = [
      { id: 'rm_1', instruction: 'Walk straight ahead 15 meters down the hallway.', distanceMeters: 15, direction: 'straight', landmark: 'Hallway' },
      { id: 'rm_2', instruction: 'Turn right at the end of the hallway.', distanceMeters: 5, direction: 'right', landmark: 'Hallway End' },
      { id: 'rm_3', instruction: 'Continue straight for 25 meters. Rooms are on both sides.', distanceMeters: 25, direction: 'straight' },
      { id: 'rm_4', instruction: 'Room 205 is on your left. The door is marked with braille signage.', distanceMeters: 5, direction: 'left', landmark: 'Room 205' },
    ];
  } else if (destLower.includes('cafeteria') || destLower.includes('cafe') || destLower.includes('food') || destLower.includes('eat')) {
    distance = 150;
    steps = [
      { id: 'cf_1', instruction: 'Walk straight 20 meters toward the main lobby.', distanceMeters: 20, direction: 'straight', landmark: 'Main Lobby' },
      { id: 'cf_2', instruction: 'Turn right at the lobby and follow the right wall.', distanceMeters: 15, direction: 'right', landmark: 'Lobby Corner' },
      { id: 'cf_3', instruction: 'Continue straight for 30 meters past the seating area.', distanceMeters: 30, direction: 'straight', landmark: 'Seating Area' },
      { id: 'cf_4', instruction: 'Turn left. The cafeteria entrance is straight ahead 10 meters.', distanceMeters: 10, direction: 'left' },
      { id: 'cf_5', instruction: 'Walk straight ahead and enter the cafeteria.', distanceMeters: 5, direction: 'straight', landmark: 'Cafeteria' },
    ];
  } else if (destLower.includes('reception') || destLower.includes('front desk') || destLower.includes('check in')) {
    distance = 60;
    steps = [
      { id: 'rc_1', instruction: 'Walk straight ahead 20 meters toward the main entrance foyer.', distanceMeters: 20, direction: 'straight', landmark: 'Main Entrance' },
      { id: 'rc_2', instruction: 'Turn slightly left and continue for 15 meters.', distanceMeters: 15, direction: 'slight-left' },
      { id: 'rc_3', instruction: 'Reception desk is directly ahead. Bell on counter for assistance.', distanceMeters: 5, direction: 'straight', landmark: 'Reception Desk' },
    ];
  } else if (destLower.includes('restroom') || destLower.includes('bathroom') || destLower.includes('washroom') || destLower.includes('toilet')) {
    distance = 50;
    steps = [
      { id: 'br_1', instruction: 'Walk straight 15 meters down the corridor.', distanceMeters: 15, direction: 'straight' },
      { id: 'br_2', instruction: 'Restrooms are on your right. Men\'s room first, Women\'s room further ahead.', distanceMeters: 5, direction: 'right', landmark: 'Restrooms' },
    ];
  } else if (destLower.includes('hospital') || destLower.includes('clinic') || destLower.includes('doctor')) {
    distance = 400;
    steps = [
      { id: 'hsp_1', instruction: 'Exit the building and turn right onto the main sidewalk.', distanceMeters: 10, direction: 'right', landmark: 'Building Exit' },
      { id: 'hsp_2', instruction: 'Walk straight for 50 meters along the sidewalk. Crosswalk ahead.', distanceMeters: 50, direction: 'straight' },
      { id: 'hsp_3', instruction: 'Cross the street at the pedestrian crosswalk. Signal is active.', distanceMeters: 15, direction: 'straight', landmark: 'Crosswalk' },
      { id: 'hsp_4', instruction: 'Continue straight for 80 meters. You will pass a bus stop on your left.', distanceMeters: 80, direction: 'straight', landmark: 'Bus Stop' },
      { id: 'hsp_5', instruction: 'Turn left at the corner onto Health Boulevard.', distanceMeters: 10, direction: 'left', landmark: 'Health Blvd' },
      { id: 'hsp_6', instruction: 'Walk straight 100 meters. Hospital entrance is on your right.', distanceMeters: 100, direction: 'straight', landmark: 'Hospital' },
      { id: 'hsp_7', instruction: 'Turn right and enter through the main hospital entrance.', distanceMeters: 10, direction: 'right', landmark: 'Hospital Entrance' },
    ];
  } else if (destLower.includes('pharmacy') || destLower.includes('drug store') || destLower.includes('chemist')) {
    distance = 200;
    steps = [
      { id: 'ph_1', instruction: 'Walk straight 25 meters toward the street corner.', distanceMeters: 25, direction: 'straight', landmark: 'Street Corner' },
      { id: 'ph_2', instruction: 'Turn right and walk 40 meters. Careful of the curb step down.', distanceMeters: 40, direction: 'right', landmark: 'Curb' },
      { id: 'ph_3', instruction: 'Continue straight for 30 meters. Pharmacy is on your left.', distanceMeters: 30, direction: 'straight', landmark: 'Pharmacy' },
      { id: 'ph_4', instruction: 'Turn left and enter through the automatic door.', distanceMeters: 5, direction: 'left', landmark: 'Automatic Door' },
    ];
  } else if (destLower.includes('park') || destLower.includes('garden') || destLower.includes('outside')) {
    distance = 250;
    steps = [
      { id: 'pk_1', instruction: 'Walk straight 30 meters toward the park entrance gate.', distanceMeters: 30, direction: 'straight', landmark: 'Park Gate' },
      { id: 'pk_2', instruction: 'Turn right onto the paved walking path.', distanceMeters: 10, direction: 'right', landmark: 'Walking Path' },
      { id: 'pk_3', instruction: 'Follow the path for 60 meters. Benches are on your left.', distanceMeters: 60, direction: 'straight' },
      { id: 'pk_4', instruction: 'The main garden area is straight ahead 20 meters.', distanceMeters: 20, direction: 'straight', landmark: 'Garden' },
    ];
  } else {
    distance = 300;
    steps = [
      { id: 'gn_1', instruction: `Walk straight ahead 20 meters.`, distanceMeters: 20, direction: 'straight' },
      { id: 'gn_2', instruction: `Turn left at the intersection.`, distanceMeters: 15, direction: 'left', landmark: 'Intersection' },
      { id: 'gn_3', instruction: `Continue straight for 40 meters.`, distanceMeters: 40, direction: 'straight' },
      { id: 'gn_4', instruction: `${destination} is on your right. Turn right and proceed 10 meters.`, distanceMeters: 10, direction: 'right', landmark: destination },
    ];
  }

  const totalDistance = steps.reduce((acc, s) => acc + s.distanceMeters, 0);
  return {
    destination: destination.charAt(0).toUpperCase() + destination.slice(1),
    steps,
    totalDistanceMeters: totalDistance,
    currentStepIndex: -1,
  };
}

// ============ Navigation Brain ============
interface NavigationBrainInput {
  route: NavigationRoute;
  currentStepIndex: number;
  compassDirection: string;
  compassHeading: number;
  detectedObjects: DetectedObject[];
  distanceRemaining: number;
  walkingStatus: WalkingStatus;
}

interface NavigationBrainOutput {
  instruction: string;
  shouldSpeak: boolean;
  urgency: 'normal' | 'warning' | 'danger';
  updatedWalkingStatus: WalkingStatus;
}

function navigationBrain(input: NavigationBrainInput): NavigationBrainOutput {
  const { route, currentStepIndex, detectedObjects, distanceRemaining, compassDirection, walkingStatus } = input;

  // 1. Check for immediate danger obstacles
  const dangerObstacles = detectedObjects.filter((obj) => {
    const distStr = obj.distance.replace(/[^0-9.]/g, '');
    const distNum = parseFloat(distStr);
    const isClose = !isNaN(distNum) && distNum <= 3;
    const isDanger = obj.severity === 'danger';
    const isWarning = obj.severity === 'warning';
    return (isDanger || isWarning) && isClose;
  });

  if (dangerObstacles.length > 0) {
    const top = dangerObstacles[0];
    const label = top.label.toLowerCase();
    const isLeft = top.distance.includes('left');
    const isRight = top.distance.includes('right');

    // Generate obstacle avoidance instruction
    let instruction = '';

    if (label.includes('person') || label.includes('pedestrian') || label.includes('people')) {
      if (isLeft) {
        instruction = 'Person on your left. Move slightly right to pass safely.';
      } else if (isRight) {
        instruction = 'Person on your right. Move slightly left to pass safely.';
      } else {
        instruction = 'Person ahead. Move slightly right. Continue straight.';
      }
    } else if (label.includes('chair') || label.includes('table') || label.includes('bench') || label.includes('furniture')) {
      if (isLeft) {
        instruction = `${top.label} blocking left side. Move right to go around.`;
      } else if (isRight) {
        instruction = `${top.label} on right side. Keep left to pass safely.`;
      } else {
        instruction = `${top.label} ahead. Move right to avoid.`;
      }
    } else if (label.includes('stair') || label.includes('step') || label.includes('curb') || label.includes('ramp')) {
      if (label.includes('down')) {
        instruction = `${top.label} detected. Step down ahead. Proceed carefully.`;
      } else {
        instruction = `${top.label} ahead. Step up. Proceed with caution.`;
      }
    } else if (label.includes('vehicle') || label.includes('car') || label.includes('bicycle') || label.includes('scooter') || label.includes('truck')) {
      if (label.includes('approaching') || label.includes('moving')) {
        instruction = `${top.label} approaching. Stop. Wait until it passes. Safe to continue.`;
      } else {
        instruction = `${top.label} detected. Move to the opposite side to pass safely.`;
      }
    } else if (label.includes('door') || label.includes('gate')) {
      instruction = `${top.label} ahead. Proceed toward it.`;
    } else if (label.includes('pole') || label.includes('post') || label.includes('sign')) {
      instruction = `${top.label} ahead. Keep to the side to avoid.`;
    } else if (label.includes('tree') || label.includes('branch') || label.includes('bush')) {
      instruction = `${top.label} ahead. Watch your head. Move right.`;
    } else if (label.includes('crosswalk') || label.includes('crossing') || label.includes('zebra')) {
      instruction = `Crosswalk ahead. Wait. Check for vehicles. Cross carefully.`;
    } else if (label.includes('dog') || label.includes('animal')) {
      instruction = `${top.label} ahead. Stop. Wait for it to pass. Continue when clear.`;
    } else {
      instruction = `${top.label} ${top.distance}. Proceed with caution. Move to the ${isLeft ? 'right' : 'left'}.`;
    }

    // If there's a route instruction to follow after obstacle
    const currentStep = route.steps[currentStepIndex];
    if (currentStep && walkingStatus === 'waiting') {
      // We were already waiting, keep waiting until obstacle clears
    }

    return {
      instruction,
      shouldSpeak: true,
      urgency: top.severity === 'danger' ? 'danger' : 'warning',
      updatedWalkingStatus: 'waiting',
    };
  }

  // 2. Check if we were waiting and obstacle is now cleared
  if (walkingStatus === 'waiting') {
    // Resume route guidance
    const currentStep = route.steps[currentStepIndex];
    if (currentStep) {
      const dirLabel = getDirectionLabel(currentStep.direction);
      return {
        instruction: `Path is clear. ${dirLabel}. ${currentStep.instruction}`,
        shouldSpeak: true,
        urgency: 'normal',
        updatedWalkingStatus: 'walking',
      };
    }
  }

  // 3. Normal route guidance
  const currentStep = route.steps[currentStepIndex];
  if (!currentStep) {
    return {
      instruction: 'Continue straight.',
      shouldSpeak: false,
      urgency: 'normal',
      updatedWalkingStatus: 'walking',
    };
  }

  const dirLabel = getDirectionLabel(currentStep.direction);

  // Check if destination is near
  if (distanceRemaining <= 5 && currentStepIndex >= route.steps.length - 1) {
    return {
      instruction: `You have reached your destination. ${route.destination} is on your ${currentStep.direction === 'left' ? 'left' : 'right'}.`,
      shouldSpeak: true,
      urgency: 'normal',
      updatedWalkingStatus: 'stopped',
    };
  }

  return {
    instruction: `${dirLabel}. ${currentStep.instruction}`,
    shouldSpeak: false, // Only speak on step transitions, not every second
    urgency: 'normal',
    updatedWalkingStatus: 'walking',
  };
}

function getDirectionLabel(dir: string): string {
  switch (dir) {
    case 'left': return 'Turn left';
    case 'right': return 'Turn right';
    case 'slight-left': return 'Move slightly left';
    case 'slight-right': return 'Move slightly right';
    case 'uturn': return 'Make a U-turn';
    default: return 'Walk straight';
  }
}

// ============ LiveNavigationPage Component ============
export const LiveNavigationPage: React.FC = () => {
  const { speak, stopSpeech, playBeepAlert, triggerVibration, setCurrentPage, settings, userCoords, realLocationAddress } = useAccessibility();
  const { detectedObjects: sharedDetectedObjects, isDetectionActive, lastUpdate } = useDetection();

  // ===== State =====
  const [navigationState, setNavigationState] = useState<NavigationState>('idle');
  const [destination, setDestination] = useState('');
  const [route, setRoute] = useState<NavigationRoute>(DEFAULT_ROUTE);
  const [compassHeading, setCompassHeading] = useState(0);
  const [currentInstruction, setCurrentInstruction] = useState('');
  const [lastSpokenInstruction, setLastSpokenInstruction] = useState('');
  const [walkingStatus, setWalkingStatus] = useState<WalkingStatus>('stopped');
  const [distanceRemaining, setDistanceRemaining] = useState(0);
  const [totalDistanceWalked, setTotalDistanceWalked] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [transcript, setTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [arrivalSummary, setArrivalSummary] = useState<{ distance: number; time: number } | null>(null);

  // ===== Refs =====
  const recognitionRef = useRef<any>(null);
  const navigationLoopRef = useRef<number | null>(null);
  const destinationRef = useRef('');
  const lastSpokenObstacleRef = useRef('');
  const currentStepIndexRef = useRef(-1);

  // ===== Derived =====
  const compassDirection = COMPASS_DIRECTIONS[Math.round(compassHeading / 45) % 8];
  const isNavigating = navigationState === 'navigating';
  const isIdle = navigationState === 'idle';
  const hasArrived = navigationState === 'arrived';

  // ===== Compass Management =====
  const startCompass = useCallback(() => {
    if (!window.DeviceOrientationEvent) return;
    const handleOrientation = (event: DeviceOrientationEvent) => {
      if (event.alpha !== null) {
        setCompassHeading(event.alpha);
      }
    };
    window.addEventListener('deviceorientation', handleOrientation, true);
    return () => window.removeEventListener('deviceorientation', handleOrientation, true);
  }, []);

  // ===== Speech Recognition =====
  const SpeechRecognitionAPI = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

  const startSpeechRecognition = useCallback(() => {
    if (!SpeechRecognitionAPI) {
      setMicError('Speech recognition not supported in this browser.');
      return;
    }

    const recognition = new SpeechRecognitionAPI();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = settings.voiceLanguage || 'en-US';

    recognition.onresult = (event: any) => {
      let final = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          final += event.results[i][0].transcript;
        }
      }
      if (final) {
        setTranscript(final);
        if (navigationState === 'listening') {
          const recognizedDestination = final.toLowerCase().trim();
          let dest = recognizedDestination
            .replace(/^(take me to|navigate to|go to|i want to go to|bring me to|show me|find|locate|get me to)\s+/i, '')
            .replace(/[.!?]+$/, '')
            .trim();
          if (dest.length > 2) {
            handleDestinationReceived(dest);
          }
        }
      }
    };

    recognition.onerror = (event: any) => {
      console.warn('Speech recognition error:', event.error);
      if (event.error === 'not-allowed') {
        setMicError('Microphone access denied.');
        setIsListening(false);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
      if (navigationState === 'listening') {
        try {
          recognition.start();
          setIsListening(true);
        } catch {
          // ignore
        }
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
      setIsListening(true);
      setMicError(null);
    } catch {
      setMicError('Failed to start speech recognition.');
    }
  }, [navigationState, settings.voiceLanguage]);

  const stopSpeechRecognition = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
  }, []);

  // ===== Handle Destination Received =====
  const handleDestinationReceived = useCallback((dest: string) => {
    stopSpeechRecognition();
    setDestination(dest);
    destinationRef.current = dest;

    const newRoute = generateRoute(dest);
    setRoute(newRoute);
    setDistanceRemaining(newRoute.totalDistanceMeters);
    currentStepIndexRef.current = 0;

    speak(`Starting navigation to ${dest}.`);
    playBeepAlert('info');
    triggerVibration([200, 100, 200]);

    setNavigationState('navigating');
    setArrivalSummary(null);
    setTotalDistanceWalked(0);
    setElapsedTime(0);

    setTimeout(() => {
      if (newRoute.steps.length > 0) {
        const firstStep = newRoute.steps[0];
        const dirLabel = getDirectionLabel(firstStep.direction);
        const instruction = `${dirLabel}. ${firstStep.instruction}`;
        setCurrentInstruction(instruction);
        setLastSpokenInstruction(instruction);
        speak(instruction);
        playBeepAlert('info');
      }
    }, 1500);
  }, [speak, playBeepAlert, triggerVibration, stopSpeechRecognition]);

  // ===== Navigation Brain Execution =====
  const runNavigationBrain = useCallback(() => {
    if (!route || route.steps.length === 0 || navigationState !== 'navigating') return;

    // Advance route progress (simulate walking)
    setDistanceRemaining((prev) => {
      const reduction = 0.5 + Math.random() * 0.5;
      return Math.max(0, prev - reduction);
    });
    setTotalDistanceWalked((prev) => prev + 0.5 + Math.random() * 0.5);
    setElapsedTime((prev) => prev + 1);

    const currentDist = distanceRemaining;
    const stepIndex = currentStepIndexRef.current;
    const steps = route.steps;
    const totalDist = route.totalDistanceMeters;
    const progress = 1 - (currentDist / totalDist);
    const calculatedStepIndex = Math.min(Math.floor(progress * steps.length), steps.length - 1);

    // Check arrival
    if (calculatedStepIndex >= steps.length - 1 && currentDist <= 2) {
      handleArrival();
      return;
    }

    // Detect step transition
    if (calculatedStepIndex !== currentStepIndexRef.current && calculatedStepIndex >= 0 && calculatedStepIndex < steps.length) {
      currentStepIndexRef.current = calculatedStepIndex;
      const newStep = steps[calculatedStepIndex];
      if (newStep) {
        const dirLabel = getDirectionLabel(newStep.direction);
        const instruction = `${dirLabel}. ${newStep.instruction}`;
        setCurrentInstruction(instruction);
        setLastSpokenInstruction(instruction);
        setWalkingStatus('turning');
        speak(instruction);
        playBeepAlert('info');
        triggerVibration([100, 50, 100]);
        setTimeout(() => setWalkingStatus('walking'), 2000);
        return;
      }
    }

    // Run Navigation Brain with latest detection data
    const brainInput: NavigationBrainInput = {
      route,
      currentStepIndex: currentStepIndexRef.current,
      compassDirection,
      compassHeading,
      detectedObjects: sharedDetectedObjects,
      distanceRemaining: currentDist,
      walkingStatus,
    };

    const brainOutput = navigationBrain(brainInput);

    // Update walking status from brain
    if (brainOutput.updatedWalkingStatus !== walkingStatus) {
      setWalkingStatus(brainOutput.updatedWalkingStatus);
    }

    // Check obstacle change to avoid repeated speaking
    const obstacleKey = JSON.stringify(sharedDetectedObjects.map((o) => `${o.label}:${o.severity}:${o.distance}`));

    if (brainOutput.urgency === 'danger' || brainOutput.urgency === 'warning') {
      if (obstacleKey !== lastSpokenObstacleRef.current) {
        lastSpokenObstacleRef.current = obstacleKey;
        setCurrentInstruction(brainOutput.instruction);
        setLastSpokenInstruction(brainOutput.instruction);
        speak(brainOutput.instruction);
        playBeepAlert(brainOutput.urgency === 'danger' ? 'danger' : 'warning');
        triggerVibration([200, 100, 200]);
      }
    } else if (brainOutput.shouldSpeak) {
      setCurrentInstruction(brainOutput.instruction);
      setLastSpokenInstruction(brainOutput.instruction);
      speak(brainOutput.instruction);
    }
  }, [route, navigationState, distanceRemaining, walkingStatus, compassDirection, compassHeading, sharedDetectedObjects, speak, playBeepAlert, triggerVibration]);

  // ===== Arrival Handler =====
  const handleArrival = useCallback(() => {
    setNavigationState('arrived');
    setWalkingStatus('stopped');
    const arrivalMsg = 'You have reached your destination.';
    setCurrentInstruction(arrivalMsg);
    setLastSpokenInstruction(arrivalMsg);
    setDistanceRemaining(0);
    const dist = totalDistanceWalked;
    const time = elapsedTime;
    setArrivalSummary({ distance: Math.round(dist), time });
    speak(arrivalMsg);
    playBeepAlert('success');
    triggerVibration([300, 150, 300]);
    stopSpeechRecognition();
  }, [totalDistanceWalked, elapsedTime, speak, playBeepAlert, triggerVibration, stopSpeechRecognition]);

  // ===== Effects =====

  // Navigation loop interval
  useEffect(() => {
    if (navigationState !== 'navigating') {
      if (navigationLoopRef.current) {
        clearInterval(navigationLoopRef.current);
        navigationLoopRef.current = null;
      }
      return;
    }

    navigationLoopRef.current = window.setInterval(() => {
      runNavigationBrain();
    }, 1000);

    return () => {
      if (navigationLoopRef.current) {
        clearInterval(navigationLoopRef.current);
        navigationLoopRef.current = null;
      }
    };
  }, [navigationState, runNavigationBrain]);

  // Subscribe to detection updates for immediate obstacle alerts
  useEffect(() => {
    if (navigationState !== 'navigating') return;
    if (sharedDetectedObjects.length === 0) return;

    // Check for new danger obstacles that appeared
    const dangerItems = sharedDetectedObjects.filter((obj) => {
      const distStr = obj.distance.replace(/[^0-9.]/g, '');
      const distNum = parseFloat(distStr);
      return (obj.severity === 'danger') && (!isNaN(distNum) && distNum <= 3);
    });

    if (dangerItems.length > 0) {
      const top = dangerItems[0];
      const key = `${top.label}:${top.severity}:${top.distance}`;

      if (key !== lastSpokenObstacleRef.current) {
        lastSpokenObstacleRef.current = key;
        const brainInput: NavigationBrainInput = {
          route,
          currentStepIndex: currentStepIndexRef.current,
          compassDirection,
          compassHeading,
          detectedObjects: sharedDetectedObjects,
          distanceRemaining,
          walkingStatus,
        };
        const brainOutput = navigationBrain(brainInput);
        setCurrentInstruction(brainOutput.instruction);
        setLastSpokenInstruction(brainOutput.instruction);
        speak(brainOutput.instruction);
        playBeepAlert('danger');
        triggerVibration([300, 100, 300]);
        setWalkingStatus('waiting');
      }
    }
  }, [sharedDetectedObjects, lastUpdate, navigationState]);

  // ===== Handlers =====
  const handleStartNavigation = async () => {
    // Reset state
    setCurrentInstruction('');
    setLastSpokenInstruction('');
    setTranscript('');
    setArrivalSummary(null);
    setDestination('');
    setRoute(DEFAULT_ROUTE);
    setDistanceRemaining(0);
    setTotalDistanceWalked(0);
    setElapsedTime(0);
    currentStepIndexRef.current = -1;
    setWalkingStatus('stopped');
    setMicError(null);
    lastSpokenObstacleRef.current = '';

    // Start compass
    startCompass();

    // Set listening state
    setNavigationState('listening');

    // Start speech recognition
    setTimeout(() => {
      startSpeechRecognition();
      speak('Hello. Where would you like to go?');
      playBeepAlert('info');
    }, 500);
  };

  const handleStopNavigation = () => {
    stopSpeechRecognition();
    if (navigationLoopRef.current) {
      clearInterval(navigationLoopRef.current);
      navigationLoopRef.current = null;
    }
    setNavigationState('idle');
    setWalkingStatus('stopped');
    setCurrentInstruction('Navigation stopped.');
    speak('Navigation stopped.');
    playBeepAlert('info');
    triggerVibration([100, 50, 100]);
  };

  const handleRepeatInstruction = () => {
    if (lastSpokenInstruction) {
      speak(lastSpokenInstruction);
      triggerVibration([50, 30, 50]);
    } else {
      speak('No instruction available.');
    }
  };

  const handleEmergencySOS = () => {
    stopSpeechRecognition();
    if (navigationLoopRef.current) {
      clearInterval(navigationLoopRef.current);
      navigationLoopRef.current = null;
    }
    speak('Emergency mode activated.');
    playBeepAlert('danger');
    triggerVibration([500, 200, 500]);
    setNavigationState('emergency');
    setCurrentPage('emergency-sos');
  };

  // ===== Render =====
  const formatTime = (seconds: number): string => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}m ${s}s`;
  };

  const getSeverityColor = (severity: string): string => {
    switch (severity) {
      case 'danger': return 'bg-red-950 border-red-700 text-red-300';
      case 'warning': return 'bg-amber-950 border-amber-700 text-amber-300';
      case 'safe': return 'bg-emerald-950 border-emerald-700 text-emerald-300';
      default: return 'bg-blue-950 border-blue-700 text-blue-300';
    }
  };

  const getSeverityDot = (severity: string): string => {
    switch (severity) {
      case 'danger': return 'bg-red-500 animate-pulse';
      case 'warning': return 'bg-amber-400';
      case 'safe': return 'bg-emerald-400';
      default: return 'bg-blue-400';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 text-left">
      {/* ============ Top Header ============ */}
      <div className="bg-slate-900 border-2 border-slate-700 rounded-3xl p-5 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-3">
            <span className={`w-3 h-3 rounded-full ${
              isIdle ? 'bg-slate-500' :
              navigationState === 'listening' ? 'bg-yellow-400 animate-ping' :
              hasArrived ? 'bg-emerald-400' :
              isNavigating ? 'bg-blue-500 animate-ping' :
              'bg-red-500'
            }`} />
            <span className={`text-xs font-black uppercase tracking-wider ${
              isIdle ? 'text-slate-400' :
              navigationState === 'listening' ? 'text-yellow-400' :
              hasArrived ? 'text-emerald-400' :
              isNavigating ? 'text-blue-400' :
              'text-red-400'
            }`}>
              {isIdle && 'Ready'}
              {navigationState === 'listening' && 'Listening for Destination...'}
              {isNavigating && 'Live Navigation Active'}
              {hasArrived && 'Destination Reached'}
              {navigationState === 'emergency' && 'Emergency'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2">
            <Navigation className="w-7 h-7 text-blue-400" />
            Live Navigation
            {isNavigating && destination && (
              <span className="text-base font-bold text-blue-300 bg-blue-950/60 px-3 py-1 rounded-full border border-blue-700 ml-2">
                → {destination}
              </span>
            )}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Emergency SOS Button */}
          <button
            onClick={handleEmergencySOS}
            className="px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white font-extrabold text-sm rounded-2xl border border-red-400 flex items-center space-x-1.5 shadow-lg transition-all hover:scale-105 active:scale-95 cursor-pointer"
            aria-label="Emergency SOS"
          >
            <ShieldAlert className="w-5 h-5" />
            <span className="hidden sm:inline">SOS</span>
          </button>

          {/* GPS Status Badge */}
          <div className="px-3 py-2 bg-slate-800 rounded-xl border border-slate-700 flex items-center space-x-1.5 text-xs font-bold text-emerald-400">
            <LocateFixed className="w-4 h-4" />
            <span>{userCoords.accuracy}m</span>
          </div>

          {/* Camera Vision Detection Status */}
          <div className={`px-3 py-2 rounded-xl border flex items-center space-x-1.5 text-xs font-bold ${
            isDetectionActive
              ? 'bg-emerald-950 border-emerald-700 text-emerald-400'
              : 'bg-slate-800 border-slate-700 text-slate-400'
          }`}>
            <Eye className="w-4 h-4" />
            <span>{isDetectionActive ? 'AI Vision Active' : 'AI Vision Idle'}</span>
          </div>
        </div>
      </div>

      {/* ============ Main Grid ============ */}
      <div className="grid lg:grid-cols-12 gap-6">

        {/* ===== Left Column: Detected Obstacles Feed (7 cols) ===== */}
        <div className="lg:col-span-7 space-y-5">
          
          {/* Navigation Overview Card */}
          <div className="bg-slate-900 border-2 border-slate-700 rounded-3xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Navigation className="w-5 h-5 text-blue-400" />
                <h2 className="text-lg font-bold text-white">Navigation Overview</h2>
              </div>
              <div className="flex items-center space-x-2">
                {isNavigating && (
                  <span className="flex items-center space-x-1 text-xs font-bold text-emerald-400 bg-emerald-950/60 px-2.5 py-1 rounded-full border border-emerald-700">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>LIVE</span>
                  </span>
                )}
              </div>
            </div>

            {/* Current Instruction - Large Display */}
            <div className="p-5 bg-blue-950/60 border-2 border-blue-800/70 rounded-2xl space-y-2 min-h-[100px] flex flex-col justify-center">
              {currentInstruction ? (
                <>
                  <p className="text-[10px] font-extrabold uppercase text-blue-400 tracking-wider">
                    {walkingStatus === 'waiting' ? '⚠ Obstacle Alert' : isNavigating ? 'Current Instruction' : 'Status'}
                  </p>
                  <p className="text-white font-black text-xl sm:text-2xl leading-relaxed">
                    {currentInstruction}
                  </p>
                </>
              ) : (
                <div className="text-center">
                  <p className="text-slate-500 font-bold text-lg">
                    {isIdle ? 'Press Start Navigation to begin' : 'Preparing...'}
                  </p>
                  <p className="text-slate-600 text-sm mt-1">
                    {isIdle ? 'Say or type a destination to get started' : ''}
                  </p>
                </div>
              )}
            </div>

            {/* Compass + GPS Row */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 flex items-center space-x-3">
                <div className="relative w-14 h-14 shrink-0">
                  <div
                    className="w-14 h-14 rounded-full border-2 border-slate-600 flex items-center justify-center transition-transform duration-300"
                    style={{ transform: `rotate(${compassHeading}deg)` }}
                  >
                    <div className="w-1.5 h-6 bg-red-500 rounded-full mt-[-3px]" />
                    <div className="w-1 h-3 bg-blue-400 rounded-full mb-[-3px]" />
                  </div>
                </div>
                <div>
                  <p className="text-2xl font-black text-white">{compassDirection}</p>
                  <p className="text-xs text-slate-400 font-medium">{Math.round(compassHeading)}° heading</p>
                </div>
              </div>
              <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-1">
                <p className="text-[10px] font-extrabold uppercase text-slate-500 tracking-wider flex items-center gap-1">
                  <LocateFixed className="w-3.5 h-3.5 text-emerald-400" />
                  GPS Position
                </p>
                <p className="text-white font-bold text-xs font-mono">
                  {userCoords.lat.toFixed(5)}, {userCoords.lng.toFixed(5)}
                </p>
                <p className="text-[10px] text-slate-400 font-medium">
                  ±{userCoords.accuracy}m accuracy
                  {userCoords.speed !== null && userCoords.speed > 0 && ` • ${userCoords.speed.toFixed(1)} km/h`}
                </p>
              </div>
            </div>

            {/* Real Address */}
            {realLocationAddress && (
              <div className="p-2.5 bg-slate-950 rounded-2xl border border-slate-800 flex items-start space-x-2">
                <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <p className="text-xs text-slate-300 font-medium leading-relaxed">
                  {realLocationAddress}
                </p>
              </div>
            )}
          </div>

          {/* AI Vision Detection Results - Coming from Camera Vision */}
          {sharedDetectedObjects.length > 0 && (
            <div className="bg-slate-900 border-2 border-slate-700 rounded-3xl p-5 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold uppercase text-slate-400 tracking-wider flex items-center gap-2">
                  <Eye className="w-4 h-4 text-blue-400" />
                  AI Vision Detected Objects
                </h3>
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${isDetectionActive ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'}`} />
                  <span className="text-xs font-bold text-slate-500">
                    {isDetectionActive ? `From Camera Vision • ${sharedDetectedObjects.length} items` : 'No data'}
                  </span>
                </div>
              </div>

              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {sharedDetectedObjects.map((obj, idx) => {
                  const distStr = obj.distance.replace(/[^0-9.]/g, '');
                  const distNum = parseFloat(distStr);
                  const isBlocking = !isNaN(distNum) && distNum <= (settings.alertDistanceMeters || 3);

                  return (
                    <div
                      key={obj.id || `det_${idx}`}
                      className={`p-3 rounded-2xl border flex items-center justify-between transition-all ${
                        isBlocking && (obj.severity === 'danger' || obj.severity === 'warning')
                          ? 'bg-red-950/60 border-red-700 shadow-lg shadow-red-900/20'
                          : 'bg-slate-950 border-slate-800'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${getSeverityDot(obj.severity)}`} />
                        <div>
                          <p className="font-bold text-white text-sm">{obj.label}</p>
                          <p className="text-xs text-slate-400">
                            {obj.distance}
                            {isBlocking && <span className="text-red-400 font-bold ml-1">• BLOCKING</span>}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        {obj.confidence && (
                          <span className={`px-2 py-0.5 text-[10px] font-black uppercase rounded-full border ${getSeverityColor(obj.severity)}`}>
                            {obj.confidence}%
                          </span>
                        )}
                        {obj.severity && (
                          <span className={`text-[9px] font-bold uppercase ${obj.severity === 'danger' ? 'text-red-400' : obj.severity === 'warning' ? 'text-amber-400' : 'text-slate-500'}`}>
                            {obj.severity}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Detection Info Banner */}
              <div className="p-2.5 bg-slate-950/80 rounded-xl border border-slate-800 flex items-center justify-between">
                <p className="text-[10px] text-slate-500 font-medium">
                  Last update: {lastUpdate ? new Date(lastUpdate).toLocaleTimeString() : 'N/A'}
                </p>
                <span className="text-[10px] font-bold text-blue-400">
                  Source: Camera Vision AI
                </span>
              </div>
            </div>
          )}

          {/* No Detection Data State */}
          {sharedDetectedObjects.length === 0 && isNavigating && (
            <div className="bg-slate-900 border-2 border-slate-700 rounded-3xl p-5 shadow-xl space-y-3">
              <div className="flex items-center space-x-2">
                <Eye className="w-5 h-5 text-slate-500" />
                <h3 className="text-sm font-extrabold uppercase text-slate-400 tracking-wider">
                  AI Vision Detection
                </h3>
              </div>
              <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 text-center">
                <div className="flex flex-col items-center space-y-2">
                  <Eye className="w-10 h-10 text-slate-700" />
                  <p className="text-sm font-bold text-slate-500">Waiting for Camera Vision data...</p>
                  <p className="text-xs text-slate-600">
                    Open the Camera Vision page to start AI object detection.
                    Detection results will appear here automatically.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ===== Right Column: Navigation Info & Controls (5 cols) ===== */}
        <div className="lg:col-span-5 space-y-5">

          {/* Navigation Stats Card */}
          <div className="bg-slate-900 border-2 border-slate-700 rounded-3xl p-5 shadow-xl space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white flex items-center space-x-2">
                <MapPin className="w-5 h-5 text-blue-400" />
                <span>Route Progress</span>
              </h2>
              {isNavigating && (
                <span className={`px-2.5 py-1 text-[10px] font-black uppercase rounded-full border ${
                  walkingStatus === 'waiting' ? 'bg-amber-950 text-amber-300 border-amber-700' :
                  walkingStatus === 'turning' ? 'bg-blue-950 text-blue-300 border-blue-700' :
                  'bg-emerald-950 text-emerald-300 border-emerald-700'
                }`}>
                  {walkingStatus === 'stopped' ? 'Stopped' :
                   walkingStatus === 'walking' ? 'Walking' :
                   walkingStatus === 'turning' ? 'Turning' :
                   walkingStatus === 'crossing' ? 'Crossing' :
                   walkingStatus === 'waiting' ? 'Waiting' : 'Idle'}
                </span>
              )}
            </div>

            {/* Destination */}
            <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800 space-y-1">
              <p className="text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">Destination</p>
              <div className="flex items-center space-x-2">
                <MapPin className="w-4 h-4 text-blue-400 shrink-0" />
                <p className="text-white font-bold text-sm">
                  {destination || 'Not set — say a destination to begin'}
                </p>
              </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800 space-y-1 text-center">
                <Ruler className="w-4 h-4 text-blue-400 mx-auto" />
                <p className="text-[10px] font-extrabold uppercase text-slate-500">Remaining</p>
                <p className="text-white font-black text-lg">{distanceRemaining.toFixed(0)}<span className="text-xs text-slate-400">m</span></p>
              </div>
              <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800 space-y-1 text-center">
                <Footprints className="w-4 h-4 text-emerald-400 mx-auto" />
                <p className="text-[10px] font-extrabold uppercase text-slate-500">Walked</p>
                <p className="text-white font-black text-lg">{totalDistanceWalked.toFixed(0)}<span className="text-xs text-slate-400">m</span></p>
              </div>
              <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800 space-y-1 text-center">
                <Clock className="w-4 h-4 text-amber-400 mx-auto" />
                <p className="text-[10px] font-extrabold uppercase text-slate-500">Time</p>
                <p className="text-white font-black text-lg">{formatTime(elapsedTime)}</p>
              </div>
            </div>

            {/* Progress Bar */}
            {route.totalDistanceMeters > 0 && (
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-bold text-slate-500">
                  <span>Progress</span>
                  <span>{Math.round((1 - distanceRemaining / route.totalDistanceMeters) * 100)}%</span>
                </div>
                <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 to-emerald-400 rounded-full transition-all duration-500"
                    style={{ width: `${(1 - distanceRemaining / route.totalDistanceMeters) * 100}%` }}
                  />
                </div>
              </div>
            )}

            {/* Voice Status */}
            <div className="p-2.5 bg-slate-950 rounded-2xl border border-slate-800 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                {isListening ? (
                  <Mic className="w-4 h-4 text-red-400 animate-pulse" />
                ) : (
                  <MicOff className="w-4 h-4 text-slate-500" />
                )}
                <span className="text-xs font-bold text-slate-400">
                  {isListening ? 'Listening...' : 'Voice input idle'}
                </span>
              </div>
              {isNavigating && (
                <button
                  onClick={handleRepeatInstruction}
                  className="px-2.5 py-1 bg-blue-800 hover:bg-blue-700 text-white text-[10px] font-bold rounded-xl flex items-center space-x-1 transition-all cursor-pointer"
                  aria-label="Repeat instruction"
                >
                  <Volume2 className="w-3 h-3" />
                  <span>Repeat</span>
                </button>
              )}
            </div>
          </div>

          {/* Route Steps */}
          {route.steps.length > 0 && (
            <div className="bg-slate-900 border-2 border-slate-700 rounded-3xl p-5 shadow-xl space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold uppercase text-slate-400 tracking-wider flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-blue-400" />
                  Route Steps
                </h3>
                <span className="text-xs font-bold text-slate-500">
                  Step {currentStepIndexRef.current + 1} of {route.steps.length}
                </span>
              </div>
              <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
                {route.steps.map((step, idx) => {
                  const isActive = idx === currentStepIndexRef.current;
                  const isCompleted = idx < currentStepIndexRef.current;
                  const dirIcon = 
                    step.direction === 'left' ? <ArrowLeft className="w-3.5 h-3.5" /> :
                    step.direction === 'right' ? <ArrowRight className="w-3.5 h-3.5" /> :
                    step.direction === 'slight-left' ? <ArrowLeft className="w-3.5 h-3.5" /> :
                    step.direction === 'slight-right' ? <ArrowRight className="w-3.5 h-3.5" /> :
                    step.direction === 'uturn' ? <RotateCw className="w-3.5 h-3.5" /> :
                    <ArrowUp className="w-3.5 h-3.5" />;

                  return (
                    <div
                      key={step.id}
                      className={`p-3 rounded-2xl border flex items-start space-x-3 transition-all ${
                        isActive
                          ? 'bg-blue-950/70 border-blue-600 shadow-lg shadow-blue-900/30'
                          : isCompleted
                          ? 'bg-slate-950/60 border-slate-700 opacity-60'
                          : 'bg-slate-950 border-slate-800'
                      }`}
                    >
                      <div className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                        isActive ? 'bg-blue-500 text-white' :
                        isCompleted ? 'bg-emerald-500/20 text-emerald-400' :
                        'bg-slate-800 text-slate-400'
                      }`}>
                        {isCompleted ? <CheckCircle className="w-4 h-4" /> : dirIcon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-bold ${
                          isActive ? 'text-white' :
                          isCompleted ? 'text-slate-400' :
                          'text-slate-300'
                        }`}>
                          {step.instruction}
                        </p>
                        <p className="text-[10px] text-slate-500 font-medium mt-0.5">
                          {step.distanceMeters}m {step.landmark && `• ${step.landmark}`}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ============ Control Buttons ============ */}
      <div className="bg-slate-900 border-2 border-slate-700 rounded-3xl p-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-center gap-4">

          {/* Start Navigation */}
          {isIdle && (
            <button
              onClick={handleStartNavigation}
              className="px-8 py-4 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white font-extrabold text-base rounded-2xl border border-blue-400 flex items-center space-x-2.5 shadow-lg transition-all hover:scale-105 active:scale-95 cursor-pointer"
              aria-label="Start Navigation"
            >
              <Play className="w-6 h-6" />
              <span>Start Navigation</span>
            </button>
          )}

          {/* Stop Navigation */}
          {(isNavigating || navigationState === 'listening') && (
            <button
              onClick={handleStopNavigation}
              className="px-8 py-4 bg-red-600 hover:bg-red-500 active:bg-red-700 text-white font-extrabold text-base rounded-2xl border border-red-400 flex items-center space-x-2.5 shadow-lg transition-all hover:scale-105 active:scale-95 cursor-pointer"
              aria-label="Stop Navigation"
            >
              <Square className="w-6 h-6" />
              <span>Stop</span>
            </button>
          )}

          {/* Repeat Instruction */}
          {isNavigating && (
            <button
              onClick={handleRepeatInstruction}
              className="px-6 py-4 bg-slate-700 hover:bg-slate-600 active:bg-slate-800 text-white font-extrabold text-sm rounded-2xl border border-slate-500 flex items-center space-x-2 shadow-lg transition-all hover:scale-105 active:scale-95 cursor-pointer"
              aria-label="Repeat Instruction"
            >
              <Volume2 className="w-5 h-5" />
              <span>Repeat</span>
            </button>
          )}

          {/* Emergency SOS */}
          {!isIdle && navigationState !== 'emergency' && (
            <button
              onClick={handleEmergencySOS}
              className="px-6 py-4 bg-rose-700 hover:bg-rose-600 active:bg-rose-800 text-white font-extrabold text-sm rounded-2xl border border-rose-500 flex items-center space-x-2 shadow-lg transition-all hover:scale-105 active:scale-95 cursor-pointer"
              aria-label="Emergency SOS"
            >
              <ShieldAlert className="w-5 h-5" />
              <span>Emergency SOS</span>
            </button>
          )}

          {/* New Navigation (arrived state) */}
          {hasArrived && (
            <button
              onClick={handleStartNavigation}
              className="px-8 py-4 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white font-extrabold text-base rounded-2xl border border-blue-400 flex items-center space-x-2.5 shadow-lg transition-all hover:scale-105 active:scale-95 cursor-pointer"
              aria-label="Start New Navigation"
            >
              <RefreshCw className="w-6 h-6" />
              <span>New Navigation</span>
            </button>
          )}
        </div>

        {/* Manual Destination Input (idle) */}
        {isIdle && (
          <div className="mt-4 pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <input
              type="text"
              placeholder="Or type a destination (e.g., library, cafeteria, hospital)..."
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="flex-1 px-4 py-3 bg-slate-950 border border-slate-700 rounded-2xl text-white font-bold text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              aria-label="Type destination"
            />
            <button
              onClick={() => {
                if (destination.trim().length > 2) {
                  handleDestinationReceived(destination.trim());
                }
              }}
              disabled={destination.trim().length <= 2}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-extrabold text-sm rounded-2xl border border-blue-400 disabled:border-slate-600 flex items-center space-x-2 transition-all cursor-pointer disabled:cursor-not-allowed"
              aria-label="Set destination"
            >
              <Target className="w-4 h-4" />
              <span>Go</span>
            </button>
          </div>
        )}
      </div>

      {/* ============ Arrival Summary ============ */}
      {hasArrived && arrivalSummary && (
        <div className="bg-emerald-950/70 border-2 border-emerald-600 rounded-3xl p-6 shadow-2xl text-center space-y-4">
          <div className="flex justify-center">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-emerald-400" />
            </div>
          </div>
          <h2 className="text-2xl font-black text-emerald-300">Destination Reached!</h2>
          <p className="text-emerald-200/80 font-medium">You have arrived at <span className="font-extrabold text-emerald-200">{destination}</span></p>
          <div className="grid grid-cols-2 gap-4 max-w-xs mx-auto">
            <div className="p-3 bg-emerald-950/80 rounded-2xl border border-emerald-700">
              <p className="text-[10px] font-extrabold uppercase text-emerald-400">Distance</p>
              <p className="text-white font-black text-xl">{arrivalSummary.distance}m</p>
            </div>
            <div className="p-3 bg-emerald-950/80 rounded-2xl border border-emerald-700">
              <p className="text-[10px] font-extrabold uppercase text-emerald-400">Duration</p>
              <p className="text-white font-black text-xl">{formatTime(arrivalSummary.time)}</p>
            </div>
          </div>
        </div>
      )}

      {/* ============ Transcript & Mic Error ============ */}
      {(transcript || micError || isListening) && (
        <div className="bg-slate-900 border-2 border-slate-700 rounded-3xl p-4 shadow-xl">
          {micError && (
            <div className="flex items-center space-x-2 mb-2 p-2.5 bg-amber-950/80 border border-amber-600 rounded-2xl text-amber-200 text-sm font-bold">
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
              <span>{micError}</span>
            </div>
          )}
          {isListening && (
            <div className="flex items-center space-x-2 mb-2 p-2.5 bg-red-950/60 border border-red-700 rounded-2xl text-red-200 text-sm font-bold">
              <Mic className="w-5 h-5 text-red-400 animate-pulse shrink-0" />
              <span>Listening for destination...</span>
            </div>
          )}
          {transcript && (
            <div className="flex items-start space-x-2">
              <MicOff className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">Last Transcript</p>
                <p className="text-slate-300 text-sm font-medium italic">"{transcript}"</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============ Footer note ============ */}
      <div className="text-center text-xs text-slate-600 font-medium pb-4">
        Live Navigation uses AI detection data from Camera Vision. Voice guidance alerts you of turns, obstacles, and arrival.
        {isDetectionActive && <span className="text-emerald-500 font-bold ml-1">• AI Vision connected</span>}
      </div>

    </div>
  );
};

export default LiveNavigationPage;

