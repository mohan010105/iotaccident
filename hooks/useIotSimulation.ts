import { useState, useEffect, useRef, useCallback } from 'react';
import { SensorData, AiResult, EventLog } from '../types';
import { analyzeSensorData } from '../services/geminiService';
import { sendSmsAlert, AlertData } from '../services/alertService';
import { playAlertSound } from '../utils/audio';

export interface Alert {
  id: string;
  title: string;
  message: string;
}

export interface AlertTemplate {
  title: string;
  message: string;
}

export const useIotSimulation = (isRunning: boolean, accidentAlertTemplate: AlertTemplate) => {
  const [latestSensorData, setLatestSensorData] = useState<SensorData | null>(null);
  const [latestAiResult, setLatestAiResult] = useState<AiResult | null>(null);
  const [eventHistory, setEventHistory] = useState<EventLog[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const eventCounter = useRef(0);

  const addAlert = useCallback((title: string, message: string) => {
    setAlerts(prev => [...prev, {
      id: `alert-${Date.now()}`,
      title,
      message,
    }]);
  }, []);

  const removeAlert = useCallback((id: string) => {
    setAlerts(prev => prev.filter(alert => alert.id !== id));
  }, []);

  const resetSimulation = useCallback(() => {
    setLatestSensorData(null);
    setLatestAiResult(null);
    setEventHistory([]);
    setAlerts([]);
    eventCounter.current = 0;
  }, []);

  const triggerManualAlert = useCallback(async (message: string) => {
    if (!latestSensorData) {
      addAlert('Error', 'Cannot send alert. No sensor data available.');
      return;
    }

    const alertData: AlertData = {
      severity: 'manual',
      lat: latestSensorData.gps_lat,
      lng: latestSensorData.gps_lng,
      timestamp: new Date().toISOString(),
      customMessage: message,
    };
    
    const result = await sendSmsAlert(alertData);
    
    if (result.success) {
      addAlert('✅ Manual Alert Sent', 'The emergency SMS has been dispatched.');
    } else {
      addAlert('❌ Alert Failed', result.message || 'Could not send the emergency SMS.');
    }
  }, [latestSensorData, addAlert]);

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    const intervalId = setInterval(async () => {
      // 1. Simulate new data
      const isAccident = Math.random() < 0.05; // 5% chance of an accident event
      const newSensorData = generateSensorData(isAccident);
      setLatestSensorData(newSensorData);
      
      // 2. Clear previous AI result to show loading state
      setLatestAiResult(null);

      // 3. Get AI analysis from the live Gemini API
      const aiResult = await analyzeSensorData(newSensorData);
      setLatestAiResult(aiResult);

      // 4. Create event log
      const newEvent: EventLog = {
        ...newSensorData,
        id: `evt-${Date.now()}`,
        ai_result: aiResult,
      };

      // 5. Update history (only log significant events or a sample of normal events)
      if (aiResult.accident_detected || eventCounter.current % 10 === 0) {
        setEventHistory(prev => [newEvent, ...prev].slice(0, 50)); // Keep history to 50 entries
      }
      
      eventCounter.current += 1;

      // 6. Trigger alert if needed
      if (aiResult.accident_detected && aiResult.severity === 'high') {
         // Play an audible alert through the browser for immediate notification.
         playAlertSound();

         const alertData: AlertData = {
           severity: aiResult.severity,
           lat: newSensorData.gps_lat,
           lng: newSensorData.gps_lng,
           timestamp: newSensorData.timestamp,
         };
         // This now calls our async backend-simulation service
         await sendSmsAlert(alertData);
         
         const title = accidentAlertTemplate.title;
         const message = accidentAlertTemplate.message
            .replace('{{lat}}', alertData.lat.toFixed(4))
            .replace('{{lng}}', alertData.lng.toFixed(4))
            .replace('{{severity}}', alertData.severity)
            .replace('{{timestamp}}', new Date(alertData.timestamp).toLocaleTimeString());

         addAlert(title, message);
      }

    }, 180000); // Increased interval to 180 seconds (3 minutes) to avoid API rate limit errors.

    return () => clearInterval(intervalId);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning, addAlert, accidentAlertTemplate]);

  return { latestSensorData, latestAiResult, eventHistory, alerts, addAlert, removeAlert, resetSimulation, triggerManualAlert };
};

const generateSensorData = (isAccident: boolean): SensorData => {
  const base = {
    ax: (Math.random() - 0.5) * 2, // Normal g-force fluctuation
    ay: (Math.random() - 0.5) * 2,
    az: 9.8 + (Math.random() - 0.5),
    gx: (Math.random() - 0.5) * 10,
    gy: (Math.random() - 0.5) * 10,
    gz: (Math.random() - 0.5) * 10,
    vibration: Math.random() * 5,
    speed: 40 + Math.random() * 60, // Normal driving speed in km/h
    gps_lat: 34.0522 + (Math.random() - 0.5) * 0.01,
    gps_lng: -118.2437 + (Math.random() - 0.5) * 0.01,
    timestamp: new Date().toISOString(),
  };

  if (isAccident) {
    return {
      ...base,
      ax: (Math.random() > 0.5 ? 1 : -1) * (20 + Math.random() * 30), // High g-force spike
      gy: (Math.random() > 0.5 ? 1 : -1) * (100 + Math.random() * 80), // High rotation
      vibration: 50 + Math.random() * 50, // High vibration
      speed: 0, // Speed drops to 0 in an accident
    };
  }

  return base;
};