// ============================================
// UPDATED FRONTEND SERVICE
// Replace your current services/alertService.ts with this
// ============================================

export interface AlertData {
  severity: 'low' | 'medium' | 'high' | 'manual';
  lat: number;
  lng: number;
  timestamp: string;
  customMessage?: string;
}

/**
 * Sends SMS alert via the Node.js backend
 * The backend securely handles Twilio credentials
 * 
 * Backend URL: http://localhost:5000 (development)
 *           or https://your-production-url.com (production)
 */
export const sendSmsAlert = async (alertData: AlertData): Promise<{success: boolean, message?: string, messageId?: string}> => {
  const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000';
  const endpoint = `${BACKEND_URL}/api/alert`;

  console.log("--- CALLING BACKEND SMS ENDPOINT ---");
  console.log("Endpoint:", endpoint);
  console.log("Payload:", JSON.stringify(alertData, null, 2));
  console.log("-----------------------------------");

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(alertData),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Backend returned ${response.status}`);
    }

    const result = await response.json();
    console.log("✅ Backend response:", result);
    return { 
      success: true, 
      messageId: result.smsResult?.sid || result.messageId,
      message: result.message 
    };

  } catch (error) {
    console.error("❌ Failed to send SMS alert via backend:", error);
    return { 
      success: false, 
      message: error instanceof Error ? error.message : 'Failed to trigger alert.' 
    };
  }
};

/**
 * BACKEND IMPLEMENTATION REFERENCE
 * 
 * Your Node.js backend should have:
 * 
 * POST /api/alert
 * 
 * const express = require('express');
 * const twilio = require('twilio');
 * 
 * const client = twilio(
 *   process.env.TWILIO_ACCOUNT_SID,
 *   process.env.TWILIO_AUTH_TOKEN
 * );
 * 
 * app.post('/api/alert', async (req, res) => {
 *   const { severity, lat, lng, timestamp, customMessage } = req.body;
 *   
 *   const locationLink = `https://www.google.com/maps?q=${lat},${lng}`;
 *   let messageBody;
 *   
 *   if (customMessage) {
 *     messageBody = `🚨 MANUAL ALERT 🚨\n${customMessage}\n\nLocation: ${locationLink}`;
 *   } else {
 *     messageBody = `🚨 Accident Detected!
 * Severity: ${severity.toUpperCase()}
 * Location: ${locationLink}
 * Time: ${new Date(timestamp).toLocaleTimeString()}`;
 *   }
 *   
 *   try {
 *     const messageInstance = await client.messages.create({
 *       body: messageBody,
 *       from: process.env.TWILIO_PHONE_NUMBER,
 *       to: process.env.EMERGENCY_CONTACT_NUMBER
 *     });
 *     
 *     res.status(200).json({ 
 *       success: true, 
 *       messageId: messageInstance.sid 
 *     });
 *   } catch (error) {
 *     console.error('Twilio Error:', error);
 *     res.status(500).json({ 
 *       success: false, 
 *       message: 'Failed to send SMS.',
 *       error: error.message
 *     });
 *   }
 * });
 */
