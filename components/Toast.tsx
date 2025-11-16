
import React, { useState, useEffect } from 'react';
import { AlertTriangleIcon } from './icons';
import { Alert } from '../hooks/useIotSimulation';

interface ToastProps {
  alert: Alert;
  onDismiss: (id: string) => void;
}

const Toast: React.FC<ToastProps> = ({ alert, onDismiss }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(alert.id);
    }, 5000); // Auto-dismiss after 5 seconds

    return () => clearTimeout(timer);
  }, [alert.id, onDismiss]);

  return (
    <div className="bg-red-600 text-white p-4 rounded-lg shadow-lg flex items-center space-x-4 animate-fade-in-up">
      <AlertTriangleIcon className="w-6 h-6" />
      <div>
        <p className="font-bold">{alert.title}</p>
        <p className="text-sm">{alert.message}</p>
      </div>
      <button onClick={() => onDismiss(alert.id)} className="ml-auto text-xl">&times;</button>
    </div>
  );
};


interface ToastContainerProps {
  alerts: Alert[];
  removeAlert: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ alerts, removeAlert }) => {
  if (alerts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 space-y-2 z-50 w-full max-w-sm">
      {alerts.map((alert) => (
        <Toast key={alert.id} alert={alert} onDismiss={removeAlert} />
      ))}
    </div>
  );
};