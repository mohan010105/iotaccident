
import React from 'react';
import { SensorData } from '../types';
import { AccelerometerIcon, GyroscopeIcon, GpsIcon, VibrationIcon, TimeIcon, SpeedIcon } from './icons';

interface LiveSensorFeedProps {
  data: SensorData | null;
}

const DataPoint: React.FC<{ icon: React.ReactNode; label: string; value: string; unit: string }> = ({ icon, label, value, unit }) => (
  <div className="flex items-center space-x-3">
    <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-gray-700 rounded-full text-blue-400">
      {icon}
    </div>
    <div>
      <p className="text-sm text-gray-400">{label}</p>
      <p className="text-lg font-semibold text-white">{value} <span className="text-sm text-gray-500">{unit}</span></p>
    </div>
  </div>
);

const LiveSensorFeed: React.FC<LiveSensorFeedProps> = ({ data }) => {
  if (!data) {
    return (
      <div className="bg-gray-800 p-6 rounded-xl shadow-lg flex items-center justify-center" style={{minHeight: '318px'}}>
        <p className="text-gray-400">Waiting for sensor data...</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 p-6 rounded-xl shadow-lg flex flex-col justify-between">
      <h2 className="text-xl font-bold text-white mb-4 flex items-center">
        <div className="w-3 h-3 bg-green-500 rounded-full mr-3 animate-pulse"></div>
        Live Sensor Feed
      </h2>
      <div className="grid grid-cols-2 gap-y-4 gap-x-2">
        <DataPoint icon={<AccelerometerIcon />} label="Acceleration" value={`${data.ax.toFixed(2)}, ${data.ay.toFixed(2)}, ${data.az.toFixed(2)}`} unit="m/s²" />
        <DataPoint icon={<GyroscopeIcon />} label="Gyroscope" value={`${data.gx.toFixed(2)}, ${data.gy.toFixed(2)}, ${data.gz.toFixed(2)}`} unit="°/s" />
        <DataPoint icon={<VibrationIcon />} label="Vibration" value={data.vibration.toFixed(2)} unit="Hz" />
        <DataPoint icon={<SpeedIcon />} label="Speed" value={data.speed.toFixed(1)} unit="km/h" />
        <div className="col-span-2">
            <DataPoint icon={<GpsIcon />} label="GPS" value={`${data.gps_lat.toFixed(4)}, ${data.gps_lng.toFixed(4)}`} unit="" />
        </div>
      </div>
       <div className="border-t border-gray-700 mt-4 pt-4">
          <DataPoint icon={<TimeIcon />} label="Last Update" value={new Date(data.timestamp).toLocaleTimeString()} unit="" />
       </div>
    </div>
  );
};

export default LiveSensorFeed;