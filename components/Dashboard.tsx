
import React, { useState, useCallback, useEffect } from 'react';
import { useIotSimulation } from '../hooks/useIotSimulation';
import LiveSensorFeed from './LiveSensorFeed';
import AiAnalysis from './AiAnalysis';
import EventHistory from './EventHistory';
import { ToastContainer } from './Toast';
import VehicleMap from './VehicleMap';
import AlertCustomizer, { AlertTemplates } from './AlertCustomizer';
import { ResetIcon } from './icons';
import ManualSmsTrigger from './ManualSmsTrigger';
import { initAudioContext } from '../utils/audio';

const Dashboard: React.FC = () => {
  const [isSimulationRunning, setIsSimulationRunning] = useState(true);

  const defaultTemplates: AlertTemplates = {
    accident: {
      title: '🚨 High Severity Accident Detected!',
      message: 'Emergency alert sent. Location: {{lat}}, {{lng}}'
    },
    geofence: {
      title: 'Geofence Alert: Vehicle {{status}}',
      message: 'The vehicle has {{status}} the {{radius}}km radius area.'
    }
  };

  const [alertTemplates, setAlertTemplates] = useState<AlertTemplates>(() => {
    try {
      const storedTemplates = localStorage.getItem('alertTemplates');
      return storedTemplates ? JSON.parse(storedTemplates) : defaultTemplates;
    } catch (error) {
      console.error("Failed to parse alert templates from localStorage", error);
      return defaultTemplates;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('alertTemplates', JSON.stringify(alertTemplates));
    } catch (error) {
      console.error("Failed to save alert templates to localStorage", error);
    }
  }, [alertTemplates]);

  const { latestSensorData, latestAiResult, eventHistory, alerts, addAlert, removeAlert, resetSimulation, triggerManualAlert } = useIotSimulation(isSimulationRunning, alertTemplates.accident);

  const handleGeofenceAlert = useCallback((type: 'enter' | 'exit' | 'set' | 'clear', details: { lat?: number; lng?: number; radius?: number }) => {
    if (type === 'enter' || type === 'exit') {
        const status = type === 'enter' ? 'entered' : 'exited';
        const title = alertTemplates.geofence.title
            .replace('{{status}}', status);
        const message = alertTemplates.geofence.message
            .replace('{{status}}', status)
            .replace('{{radius}}', details.radius?.toFixed(1) ?? 'N/A');
        addAlert(title, message);
    } else if (type === 'set') {
        addAlert('✅ Geofence Set', `Area defined around ${details.lat?.toFixed(4)}, ${details.lng?.toFixed(4)}.`);
    } else if (type === 'clear') {
        addAlert('🗑️ Geofence Cleared', 'Monitoring area has been removed.');
    }
  }, [addAlert, alertTemplates.geofence]);

  const handleReset = () => {
    if (window.confirm("Are you sure you want to reset the simulation? This will clear all event history and restore default alert messages.")) {
      setIsSimulationRunning(false);

      resetSimulation();

      localStorage.removeItem('alertTemplates');
      setAlertTemplates(defaultTemplates);
      
      // Give React time to process state updates before restarting
      setTimeout(() => {
        setIsSimulationRunning(true);
      }, 100);
    }
  };
  
  const handleToggleSimulation = () => {
    // Initialize the audio context on the first user interaction to allow sounds.
    initAudioContext();
    setIsSimulationRunning(prev => !prev);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-white">Live Vehicle Monitoring</h1>
        <div className="flex items-center space-x-2">
          <button
            onClick={handleReset}
            className="flex items-center space-x-2 px-4 py-2 rounded-lg font-semibold text-white transition-colors duration-200 bg-gray-600 hover:bg-gray-700"
            aria-label="Reset Simulation"
          >
            <ResetIcon className="w-4 h-4" />
            <span>Reset</span>
          </button>
          <button
            onClick={handleToggleSimulation}
            className={`px-4 py-2 rounded-lg font-semibold text-white transition-colors duration-200 ${
              isSimulationRunning
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-green-600 hover:bg-green-700'
            }`}
          >
            {isSimulationRunning ? 'Stop Simulation' : 'Start Simulation'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <AiAnalysis 
            result={latestAiResult}
            latitude={latestSensorData?.gps_lat}
            longitude={latestSensorData?.gps_lng}
          />
        </div>
        <div className="lg:col-span-1 space-y-6">
          <LiveSensorFeed data={latestSensorData} />
          <VehicleMap 
            latitude={latestSensorData?.gps_lat} 
            longitude={latestSensorData?.gps_lng}
            onGeofenceAlert={handleGeofenceAlert}
          />
          <ManualSmsTrigger 
            onSend={triggerManualAlert} 
            disabled={!isSimulationRunning || !latestSensorData} 
          />
        </div>
      </div>
      
      <EventHistory history={eventHistory} />
      <AlertCustomizer templates={alertTemplates} onTemplatesChange={setAlertTemplates} />
      <ToastContainer alerts={alerts} removeAlert={removeAlert} />
    </div>
  );
};

export default Dashboard;