
import React from 'react';
import { EventLog, Severity } from '../types';
import { DownloadIcon } from './icons';

interface EventHistoryProps {
  history: EventLog[];
}

const severityBadge: Record<Severity, string> = {
  none: 'bg-green-500/20 text-green-400',
  low: 'bg-yellow-500/20 text-yellow-400',
  medium: 'bg-orange-500/20 text-orange-400',
  high: 'bg-red-500/20 text-red-400',
};

const EventHistory: React.FC<EventHistoryProps> = ({ history }) => {
  const handleExportCsv = () => {
    if (history.length === 0) {
      return;
    }

    const headers = [
      "ID", "Timestamp", "Accident Detected", "Severity", "Confidence", "Reason", "Action Required",
      "Latitude", "Longitude", "Accel X (m/s²)", "Accel Y (m/s²)", "Accel Z (m/s²)",
      "Gyro X (°/s)", "Gyro Y (°/s)", "Gyro Z (°/s)", "Vibration (Hz)"
    ];

    const rows = history.map(event => {
      // Escape double quotes in reason by replacing them with two double quotes
      const sanitizedReason = event.ai_result.reason.replace(/"/g, '""');
      
      const values = [
        event.id,
        `"${new Date(event.timestamp).toLocaleString()}"`,
        event.ai_result.accident_detected,
        event.ai_result.severity,
        `"${event.ai_result.confidence}"`,
        `"${sanitizedReason}"`,
        event.ai_result.action_required,
        event.gps_lat,
        event.gps_lng,
        event.ax,
        event.ay,
        event.az,
        event.gx,
        event.gy,
        event.gz,
        event.vibration
      ];
      return values.join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `iot_event_history_${new Date().toISOString()}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };
  
  return (
    <div className="bg-gray-800 p-6 rounded-xl shadow-lg">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-white">Event History</h2>
        <button
          onClick={handleExportCsv}
          disabled={history.length === 0}
          className="flex items-center space-x-2 px-3 py-1.5 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm font-semibold text-gray-300 disabled:bg-gray-700/50 disabled:cursor-not-allowed disabled:text-gray-500 transition-colors"
          aria-label="Export event history to CSV"
        >
          <DownloadIcon className="w-4 h-4" />
          <span>Export CSV</span>
        </button>
      </div>
      <div className="overflow-x-auto max-h-96">
        {history.length === 0 ? (
          <p className="text-center text-gray-500 py-8">No events recorded yet.</p>
        ) : (
          <table className="w-full text-sm text-left text-gray-400">
            <thead className="text-xs text-gray-300 uppercase bg-gray-700/50 sticky top-0">
              <tr>
                <th scope="col" className="px-6 py-3">Timestamp</th>
                <th scope="col" className="px-6 py-3">Status</th>
                <th scope="col" className="px-6 py-3">Severity</th>
                <th scope="col" className="px-6 py-3">Reason</th>
                <th scope="col" className="px-6 py-3">Location (Lat, Lng)</th>
              </tr>
            </thead>
            <tbody>
              {history.map((event) => (
                <tr key={event.id} className="bg-gray-800 border-b border-gray-700 hover:bg-gray-700/50">
                  <td className="px-6 py-4">{new Date(event.timestamp).toLocaleString()}</td>
                  <td className="px-6 py-4">
                    {event.ai_result.accident_detected ? 'Accident' : 'Normal'}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${severityBadge[event.ai_result.severity]}`}>
                      {event.ai_result.severity}
                    </span>
                  </td>
                  <td className="px-6 py-4">{event.ai_result.reason}</td>
                  <td className="px-6 py-4 font-mono">{`${event.gps_lat.toFixed(4)}, ${event.gps_lng.toFixed(4)}`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default EventHistory;
