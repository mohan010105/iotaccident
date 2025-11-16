export interface AlertData {
  severity: 'low' | 'medium' | 'high' | 'manual';
  lat: number;
  lng: number;
  timestamp: string;
  customMessage?: string;
}

/**
 * ## IMPORTANT: Frontend to Backend Communication ##
 * This function simulates calling a secure backend API endpoint.
 * In a production application, the frontend must NEVER contain sensitive API keys
 * or handle direct communication with services like Twilio.
 *
 * ### Why?
 * 1.  **Security Risk:** Code running in a web browser (JavaScript) is visible to the public.
 *     Including your Twilio Account SID and Auth Token here would expose them, allowing
 *     anyone to use your account and run up charges.
 * 2.  **Correct Architecture:** The proper flow is:
 *     - Frontend (this app) sends a request to your own backend server (e.g., POST /api/alert).
 *     - Backend server receives the request, validates it, and then securely uses its
 *       stored API keys to communicate with the Twilio API.
 */
export const sendSmsAlert = async (alertData: AlertData): Promise<{success: boolean, message?: string, messageId?: string}> => {
  console.log("--- SENDING SMS ALERT TO BACKEND ---");
  console.log("Endpoint: POST http://localhost:5000/api/alert");
  console.log("Payload:", JSON.stringify(alertData, null, 2));
  console.log("--------------------------------------------");

  try {
    // Send alert to backend API endpoint
    const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
    const response = await fetch(`${backendUrl}/api/alert`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(alertData),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || `Backend API returned ${response.status}`);
    }

    const result = await response.json();
    console.log("✅ Backend response:", result);
    return { success: true, messageId: result.messageId };
    
  } catch (error) {
    console.error("❌ Failed to send SMS alert via backend:", error);
    return { success: false, message: error instanceof Error ? error.message : 'Failed to trigger alert.' };
  }
};
 
/* =========================================================================
The following is an example of what the Node.js backend server code
for the `/api/alert` endpoint would look something like this:
  
  const express = require('express');
  const twilio = require('twilio');
  const app = express();
  app.use(express.json());
  
  // WARNING: Store these in environment variables (.env file), not in your code.
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const client = twilio(accountSid, authToken);
  
  app.post('/api/alert', async (req, res) => {
    const { severity, lat, lng, timestamp, customMessage } = req.body;
  
    const locationLink = `https://www.google.com/maps?q=${lat},${lng}`;
    let messageBody;
  
    if (customMessage) {
        messageBody = `🚨 MANUAL ALERT 🚨\n${customMessage}\n\nLocation: ${locationLink}`;
    } else {
        messageBody = `🚨 Accident Detected!
        Severity: ${severity.toUpperCase()}
        Location: ${locationLink}
        Time: ${new Date(timestamp).toLocaleTimeString()}`;
    }

    try {
      const messageInstance = await client.messages.create({
        body: messageBody,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: process.env.EMERGENCY_CONTACT_NUMBER
      });
      res.status(200).json({ success: true, messageId: messageInstance.sid });
    } catch (error) {
      console.error('Twilio Error:', error);
      res.status(500).json({ success: false, error: 'Failed to send SMS.' });
    }
  });
  
   app.listen(3001, () => console.log('Backend server running on port 3001'));
=========================================================================
*/