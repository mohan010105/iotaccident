
import React, { useState } from 'react';
import { SendIcon } from './icons';
import Modal from './Modal';

interface ManualSmsTriggerProps {
  onSend: (message: string) => void;
  disabled: boolean;
}

const ManualSmsTrigger: React.FC<ManualSmsTriggerProps> = ({ onSend, disabled }) => {
  const [message, setMessage] = useState('');
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);

  const handleTriggerSend = () => {
    if (!message.trim()) {
      alert("Please enter a message before sending.");
      return;
    }
    setIsConfirmModalOpen(true);
  };

  const handleConfirmSend = () => {
    onSend(message);
    setMessage(''); // Clear message after sending
    setIsConfirmModalOpen(false);
  };

  return (
    <>
      <div className="bg-gray-800 p-6 rounded-xl shadow-lg">
        <h2 className="text-xl font-bold text-white mb-4">Manual Alert Trigger</h2>
        <p className="text-sm text-gray-400 mb-3">
          Send an emergency SMS alert manually to the configured contact number. The vehicle's current location will be included.
        </p>
        <div className="space-y-3">
          <div>
            <label htmlFor="custom-alert-message" className="sr-only">Alert Message</label>
            <textarea
              id="custom-alert-message"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              placeholder="Enter custom alert message..."
              disabled={disabled}
            />
          </div>
          <button
            onClick={handleTriggerSend}
            disabled={disabled || !message.trim()}
            className="w-full flex items-center justify-center space-x-2 px-4 py-2 rounded-lg font-semibold text-white transition-colors duration-200 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 disabled:cursor-not-allowed"
            aria-label="Send Emergency SMS"
          >
            <SendIcon className="w-5 h-5" />
            <span>Send Emergency SMS</span>
          </button>
        </div>
      </div>
      <Modal
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        onConfirm={handleConfirmSend}
        title="Confirm Emergency Alert"
        confirmText="Send Alert"
        confirmButtonClass="bg-red-600 hover:bg-red-700"
      >
        Are you sure you want to send this emergency SMS? This action cannot be undone.
      </Modal>
    </>
  );
};

export default ManualSmsTrigger;
