import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { DetectedObject } from '../types';

interface DetectionContextType {
  /** Latest AI detection results from Camera Vision page */
  detectedObjects: DetectedObject[];
  /** Timestamp of last update */
  lastUpdate: number | null;
  /** Whether Camera Vision is actively producing detection results */
  isDetectionActive: boolean;
  /** Called by Camera Vision page to publish detection results */
  updateDetectionResults: (objects: DetectedObject[]) => void;
  /** Subscribe to detection updates. Returns unsubscribe function. */
  subscribe: (callback: (objects: DetectedObject[]) => void) => () => void;
}

const DetectionContext = createContext<DetectionContextType | undefined>(undefined);

export const DetectionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [detectedObjects, setDetectedObjects] = useState<DetectedObject[]>([]);
  const [lastUpdate, setLastUpdate] = useState<number | null>(null);
  const [isDetectionActive, setIsDetectionActive] = useState(false);
  const subscribersRef = useRef<Set<(objects: DetectedObject[]) => void>>(new Set());

  const updateDetectionResults = useCallback((objects: DetectedObject[]) => {
    setDetectedObjects(objects);
    const now = Date.now();
    setLastUpdate(now);
    setIsDetectionActive(objects.length > 0);

    // Notify all subscribers
    subscribersRef.current.forEach((callback) => {
      try {
        callback(objects);
      } catch (err) {
        console.warn('Detection subscriber error:', err);
      }
    });
  }, []);

  const subscribe = useCallback((callback: (objects: DetectedObject[]) => void): (() => void) => {
    subscribersRef.current.add(callback);
    // Immediately call with current data
    if (detectedObjects.length > 0) {
      callback(detectedObjects);
    }
    return () => {
      subscribersRef.current.delete(callback);
    };
  }, [detectedObjects]);

  return (
    <DetectionContext.Provider
      value={{
        detectedObjects,
        lastUpdate,
        isDetectionActive,
        updateDetectionResults,
        subscribe,
      }}
    >
      {children}
    </DetectionContext.Provider>
  );
};

export const useDetection = (): DetectionContextType => {
  const context = useContext(DetectionContext);
  if (!context) {
    throw new Error('useDetection must be used within a DetectionProvider');
  }
  return context;
};

