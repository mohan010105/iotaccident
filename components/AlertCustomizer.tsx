import React from 'react';
import { InfoIcon } from './icons';

export interface AlertTemplates {
  accident: {
    title: string;
    message: string;
  };
  geofence: {
    title: string;
    message: string;
  };
}

interface AlertCustomizerProps {
  templates: AlertTemplates;
  onTemplatesChange: (newTemplates: AlertTemplates) => void;
}

const AlertCustomizer: React.FC<AlertCustomizerProps> = ({ templates, onTemplatesChange }) => {
  const handleAccidentChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    onTemplatesChange({
      ...templates,
      accident: { ...templates.accident, [e.target.name]: e.target.value },
    });
  };

  const handleGeofenceChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    onTemplatesChange({
      ...templates,
      geofence: { ...templates.geofence, [e.target.name]: e.target.value },
    });
  };

  return (
    <div className="bg-gray-800 p-6 rounded-xl shadow-lg">
      <h2 className="text-xl font-bold text-white mb-4">Customize Alert Messages</h2>
      <div className="space-y-6">
        {/* Accident Alert Template */}
        <div>
          <h3 className="text-lg font-semibold text-gray-300 mb-2">High Severity Accident Alert</h3>
          <div className="space-y-2">
            <div>
              <label htmlFor="accident-title" className="block text-sm font-medium text-gray-400">Title</label>
              <input
                type="text"
                id="accident-title"
                name="title"
                value={templates.accident.title}
                onChange={handleAccidentChange}
                className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              />
            </div>
            <div>
              <label htmlFor="accident-message" className="block text-sm font-medium text-gray-400">Message</label>
              <textarea
                id="accident-message"
                name="message"
                rows={2}
                value={templates.accident.message}
                onChange={handleAccidentChange}
                className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              />
            </div>
            <div className="flex items-start space-x-2 text-xs text-gray-500 pt-1">
              <InfoIcon className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>Available placeholders: <code>{'{{lat}}'}</code>, <code>{'{{lng}}'}</code>, <code>{'{{severity}}'}</code>, <code>{'{{timestamp}}'}</code></span>
            </div>
          </div>
        </div>

        {/* Geofence Alert Template */}
        <div>
          <h3 className="text-lg font-semibold text-gray-300 mb-2">Geofence Alert</h3>
          <div className="space-y-2">
            <div>
              <label htmlFor="geofence-title" className="block text-sm font-medium text-gray-400">Title</label>
              <input
                type="text"
                id="geofence-title"
                name="title"
                value={templates.geofence.title}
                onChange={handleGeofenceChange}
                className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              />
            </div>
            <div>
              <label htmlFor="geofence-message" className="block text-sm font-medium text-gray-400">Message</label>
              <textarea
                id="geofence-message"
                name="message"
                rows={2}
                value={templates.geofence.message}
                onChange={handleGeofenceChange}
                className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              />
            </div>
             <div className="flex items-start space-x-2 text-xs text-gray-500 pt-1">
              <InfoIcon className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>Available placeholders: <code>{'{{status}}'}</code>, <code>{'{{radius}}'}</code></span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AlertCustomizer;