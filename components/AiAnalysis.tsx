import React, { useEffect, useRef } from 'react';
import { AiResult } from '../types';
import { BrainIcon, CheckIcon, AlertTriangleIcon, InfoIcon, ActionIcon } from './icons';
import { sendSmsAlert } from '../services/alertService';

interface AiAnalysisProps {
  result: AiResult | null;
  latitude?: number;
  longitude?: number;
}

const severityConfig = {
  none: {
    bgColor: 'bg-green-800/50',
    borderColor: 'border-green-500',
    textColor: 'text-green-400',
    icon: <CheckIcon className="w-8 h-8" />,
    title: 'Normal Conditions',
  },
  low: {
    bgColor: 'bg-yellow-800/50',
    borderColor: 'border-yellow-500',
    textColor: 'text-yellow-400',
    icon: <AlertTriangleIcon className="w-8 h-8" />,
    title: 'Low Severity Event',
  },
  medium: {
    bgColor: 'bg-orange-800/50',
    borderColor: 'border-orange-500',
    textColor: 'text-orange-400',
    icon: <AlertTriangleIcon className="w-8 h-8" />,
    title: 'Medium Severity Accident',
  },
  high: {
    bgColor: 'bg-red-800/50',
    borderColor: 'border-red-500',
    textColor: 'text-red-400',
    icon: <AlertTriangleIcon className="w-8 h-8" />,
    title: 'High Severity Accident Detected',
  },
  error: {
    bgColor: 'bg-red-800/50',
    borderColor: 'border-red-500',
    textColor: 'text-red-400',
    icon: <AlertTriangleIcon className="w-8 h-8" />,
    title: 'AI Analysis Failed',
  },
};

const AiAnalysis: React.FC<AiAnalysisProps> = ({ result, latitude = 0, longitude = 0 }) => {
  const sentAlertRef = useRef<string | null>(null);

  // Auto-send SMS alert when accident is detected
  useEffect(() => {
    if (result && result.severity === 'high' && sentAlertRef.current !== result.reason) {
      sentAlertRef.current = result.reason;
      
      console.log('🚨 HIGH SEVERITY ACCIDENT DETECTED - AUTO-SENDING SMS');
      sendSmsAlert({
        severity: result.severity,
        lat: latitude,
        lng: longitude,
        timestamp: new Date().toISOString(),
      }).then((response) => {
        if (response.success) {
          console.log('✅ SMS alert sent successfully:', response.messageId);
        } else {
          console.error('❌ Failed to send SMS alert:', response.message);
        }
      });
    }
  }, [result, latitude, longitude]);

  if (!result) {
    return (
      <div className="bg-gray-800 p-6 rounded-xl shadow-lg flex items-center justify-center" style={{minHeight: '228px'}}>
        <p className="text-gray-400">Awaiting AI analysis...</p>
      </div>
    );
  }
  
  const isError = result.reason.includes('AI analysis failed');
  const config = isError ? severityConfig.error : severityConfig[result.severity];
  const showAction = !isError && result.severity !== 'none';

  return (
    <div className={`bg-gray-800 p-6 rounded-xl shadow-lg border-2 ${config.borderColor} ${config.bgColor} transition-all duration-500`}>
      <h2 className="text-xl font-bold text-white mb-4 flex items-center"><BrainIcon /> <span className="ml-2">AI Analysis</span></h2>
      
      <div className={`p-4 rounded-lg flex items-center space-x-4 mb-4 ${config.bgColor}`}>
        <div className={`${config.textColor}`}>{config.icon}</div>
        <div>
          <p className={`text-lg font-bold ${config.textColor}`}>{config.title}</p>
          {!isError && (
            <p className="text-sm text-gray-400">Confidence: <span className="font-semibold text-white">{result.confidence}</span></p>
          )}
          {result.severity === 'high' && (
            <p className="text-xs text-red-300 mt-1">📱 SMS alert automatically sent to emergency contact</p>
          )}
        </div>
      </div>

      <div className={`grid grid-cols-1 ${showAction ? 'md:grid-cols-2' : ''} gap-4 text-sm`}>
        <div className="flex items-start space-x-3 bg-gray-700/50 p-3 rounded-lg">
          <InfoIcon className="w-5 h-5 mt-1 text-blue-400 flex-shrink-0" />
          <div>
            <p className="font-semibold text-gray-400">{result.severity === 'none' ? 'System Status' : 'Reason'}</p>
            <p className="text-white">{result.reason}</p>
          </div>
        </div>
        {showAction && (
            <div className="flex items-start space-x-3 bg-gray-700/50 p-3 rounded-lg">
                <ActionIcon className="w-5 h-5 mt-1 text-purple-400 flex-shrink-0" />
                <div>
                    <p className="font-semibold text-gray-400">Action Required</p>
                    <p className="text-white capitalize">{result.action_required.replace(/_/g, ' ')}</p>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};

export default AiAnalysis;
