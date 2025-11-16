import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { analyzeSensorData } from './services/geminiService.js';
import { sendSms } from './services/smsService.js';
import { validateSensorData } from './middleware/validation.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ============================================
// MIDDLEWARE
// ============================================
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.pathname}`);
  next();
});

// ============================================
// ROUTES
// ============================================

/**
 * POST /api/sensor
 * Receives sensor data from ESP32 and processes for accident detection
 */
app.post('/api/sensor', validateSensorData, async (req, res) => {
  try {
    const sensorData = req.body;
    console.log('📊 Sensor data received:', sensorData);

    // Step 1: Send to AI for analysis
    console.log('🤖 Sending to Gemini AI for analysis...');
    const aiResult = await analyzeSensorData(sensorData);
    console.log('✅ AI Analysis Result:', JSON.stringify(aiResult, null, 2));

    // Step 2: Check if accident detected
    if (aiResult.accident_detected === true) {
      console.log('🚨 ACCIDENT DETECTED!');

      // Step 3: Build SMS message
      const locationLink = `https://www.google.com/maps?q=${aiResult.location.lat},${aiResult.location.lng}`;
      const smsBody = `🚨 ACCIDENT ALERT 🚨
Severity: ${aiResult.severity.toUpperCase()}
Confidence: ${aiResult.confidence}
Reason: ${aiResult.reason}
Location: ${locationLink}
Time: ${new Date().toISOString()}`;

      console.log('📱 SMS Body to send:');
      console.log(smsBody);

      // Step 4: Send SMS if action_required includes SMS
      if (aiResult.action_required === 'send_sms' || aiResult.action_required === 'emergency_call') {
        console.log('📞 Triggering SMS via Twilio...');
        try {
          const smsResult = await sendSms({
            to: process.env.EMERGENCY_PHONE,
            body: smsBody,
          });
          console.log('✅ SMS sent successfully:', smsResult);
          return res.status(200).json({
            success: true,
            message: 'Accident detected and SMS sent',
            aiResult,
            smsResult,
          });
        } catch (smsError) {
          console.error('❌ SMS Error:', smsError);
          return res.status(500).json({
            success: false,
            message: 'Accident detected but SMS failed',
            error: smsError.message,
            aiResult,
          });
        }
      } else {
        console.log('⚠️ action_required does not require SMS:', aiResult.action_required);
        return res.status(200).json({
          success: true,
          message: 'Accident detected but SMS not required',
          aiResult,
        });
      }
    } else {
      console.log('✅ No accident detected. Severity:', aiResult.severity);
      return res.status(200).json({
        success: true,
        message: 'No accident detected',
        aiResult,
      });
    }
  } catch (error) {
    console.error('❌ Fatal Error in /api/sensor:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
});

/**
 * POST /api/alert
 * Receives accident alerts from frontend and sends SMS to emergency contact
 */
app.post('/api/alert', async (req, res) => {
  try {
    const { severity, lat, lng, timestamp, customMessage } = req.body;
    
    console.log('🚨 ALERT RECEIVED FROM FRONTEND');
    console.log('Severity:', severity);
    console.log('Location:', lat, lng);
    console.log('Timestamp:', timestamp);

    // Validate required fields
    if (!severity || !lat || !lng) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: severity, lat, lng',
      });
    }

    // Build location link
    const locationLink = `https://www.google.com/maps?q=${lat},${lng}`;
    
    // Build SMS message
    let smsBody;
    if (customMessage) {
      smsBody = `🚨 MANUAL ALERT 🚨\n${customMessage}\n\nLocation: ${locationLink}\nTime: ${new Date(timestamp).toLocaleTimeString()}`;
    } else {
      smsBody = `🚨 ACCIDENT ALERT 🚨
Severity: ${severity.toUpperCase()}
Location: ${locationLink}
Time: ${new Date(timestamp).toLocaleTimeString()}
Please respond immediately!`;
    }

    console.log('📱 SMS Message:');
    console.log(smsBody);

    // Verify emergency phone is configured
    const emergencyPhone = process.env.EMERGENCY_PHONE;
    if (!emergencyPhone) {
      console.error('❌ EMERGENCY_PHONE not configured in .env');
      return res.status(500).json({
        success: false,
        message: 'Emergency contact not configured',
        error: 'EMERGENCY_PHONE environment variable missing',
      });
    }

    // Send SMS
    console.log('📞 Sending SMS to:', emergencyPhone);
    const smsResult = await sendSms({
      to: emergencyPhone,
      body: smsBody,
    });

    console.log('✅ SMS sent successfully');
    return res.status(200).json({
      success: true,
      message: 'Alert SMS sent successfully',
      messageId: smsResult.sid,
      timestamp: new Date().toISOString(),
    });

  } catch (error) {
    console.error('❌ Error in /api/alert:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to send alert SMS',
      error: error.message,
    });
  }
});

// ============================================
// HEALTH CHECK
// ============================================
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
});

// ============================================
// ERROR HANDLING
// ============================================
app.use((err, req, res, next) => {
  console.error('❌ Unhandled Error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: err.message,
  });
});

// ============================================
// START SERVER
// ============================================
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════════════╗
║  🚗 IoT ACCIDENT DETECTION BACKEND                             ║
║  Running on: http://localhost:${PORT}                           ║
║  Environment: ${process.env.NODE_ENV}                                    ║
║  Twilio Ready: ${process.env.TWILIO_ACCOUNT_SID ? '✅' : '❌'}                                       ║
║  Gemini Ready: ${process.env.GEMINI_API_KEY ? '✅' : '❌'}                                        ║
╚════════════════════════════════════════════════════════════════╝
  `);
});

export default app;
