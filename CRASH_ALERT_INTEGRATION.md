# 🚗 Auto SMS Alert Integration - Setup Guide

## ✅ What's Been Implemented

Your system now has **automatic SMS alert integration** that:

1. ✅ **Detects high-severity accidents** in real-time using AI analysis
2. ✅ **Automatically sends SMS** to emergency contact when crash detected
3. ✅ **No manual trigger needed** - alerts happen automatically
4. ✅ **Includes location data** - emergency responders get exact coordinates
5. ✅ **Works with Twilio** - professional SMS delivery service

---

## 🏗️ Architecture Overview

```
ESP32 Sensor
    ↓
[Frontend: AiAnalysis Component]
    ↓ (Detects High Severity)
[Backend: /api/alert Endpoint]
    ↓
[Twilio SMS Service]
    ↓
[Emergency Contact Phone]
```

---

## 📋 Files Modified

### Frontend Changes
1. **`.env.local`**
   - Added `VITE_BACKEND_URL=http://localhost:5000`
   - Enables frontend to communicate with backend

2. **`services/alertService.ts`**
   - Updated `sendSmsAlert()` to make real API calls
   - Now connects to backend instead of simulating
   - Properly handles errors and responses

3. **`components/AiAnalysis.tsx`**
   - Added auto-detection for high-severity accidents
   - Automatically calls `sendSmsAlert()` when accident detected
   - Displays confirmation in UI: "📱 SMS alert automatically sent"
   - Passes location coordinates for alert

4. **`components/Dashboard.tsx`**
   - Updated to pass latitude/longitude to AiAnalysis
   - Enables location tracking for SMS

### Backend Changes
1. **`backend/server.js`**
   - Added new `/api/alert` endpoint
   - Receives alerts from frontend
   - Sends SMS via Twilio to emergency contact
   - Comprehensive logging for debugging

---

## 🔧 Configuration Required

### Step 1: Backend Environment Setup
Edit `backend/.env` with your real credentials:

```env
# === TWILIO SMS ===
TWILIO_ACCOUNT_SID=your_actual_account_sid_here
TWILIO_AUTH_TOKEN=your_actual_auth_token_here
TWILIO_PHONE_NUMBER=+1XXXXXXXXXX  # Your Twilio number
EMERGENCY_PHONE=+91XXXXXXXXXX     # Emergency contact (format: +COUNTRYCODEPHONENUMBER)

# === GEMINI AI ===
GEMINI_API_KEY=your_actual_gemini_key_here

# === SERVER CONFIG ===
PORT=5000
NODE_ENV=development
```

### Step 2: Get Credentials

**Twilio Setup**:
1. Go to https://console.twilio.com
2. Copy Account SID and Auth Token
3. Get your Twilio phone number
4. Add emergency phone to "Verified Caller IDs" (for trial accounts)

**Gemini API**:
1. Go to https://console.cloud.google.com
2. Create API key for Generative Language API
3. Copy and add to `.env`

### Step 3: Frontend Configuration
Frontend `.env.local` already configured:
```env
VITE_BACKEND_URL=http://localhost:5000
```

---

## 🚀 How to Run

### Terminal 1: Start Backend
```bash
cd backend
npm install
npm start
```

Expected output:
```
╔════════════════════════════════════════════════════════════════╗
║  🚗 IoT ACCIDENT DETECTION BACKEND                             ║
║  Running on: http://localhost:5000                             ║
║  Environment: development                                      ║
║  Twilio Ready: ✅                                              ║
║  Gemini Ready: ✅                                              ║
╚════════════════════════════════════════════════════════════════╝
```

### Terminal 2: Start Frontend
```bash
npm install
npm run dev
```

Expected output:
```
  VITE v5.x.x  ready in XXX ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

---

## 📱 How Auto SMS Works

### Scenario: Car Crash Detected

1. **Sensor Data Received**
   - ESP32 sends accelerometer/gyroscope/sound data
   - Frontend shows live sensor feed

2. **AI Analysis**
   - Gemini AI analyzes sensor data
   - Determines if crash occurred and severity level

3. **High Severity Detected** 🚨
   - If severity = "high", auto-trigger SMS
   - `AiAnalysis` component detects this
   - Automatically calls `sendSmsAlert()`

4. **SMS Sent to Backend**
   - POST request to `/api/alert`
   - Includes: severity, latitude, longitude, timestamp

5. **Backend Sends SMS**
   - Validates data
   - Builds message with location link
   - Connects to Twilio API
   - SMS sent to emergency contact

6. **Emergency Contact Receives SMS**
   - Message arrives within seconds
   - Includes severity and Google Maps link
   - Can see exact crash location

---

## 📊 Alert Message Format

**Example SMS received by emergency contact:**

```
🚨 ACCIDENT ALERT 🚨
Severity: HIGH
Location: https://www.google.com/maps?q=13.0827,80.2707
Time: 3:45:22 PM
Please respond immediately!
```

---

## 🧪 Testing the Integration

### Test 1: Verify Backend is Running
```bash
curl http://localhost:5000/health
```

Expected response:
```json
{"status": "OK", "timestamp": "2025-01-21T15:30:00.000Z"}
```

### Test 2: Manual Alert Test
```bash
curl -X POST http://localhost:5000/api/alert \
  -H "Content-Type: application/json" \
  -d '{
    "severity": "high",
    "lat": 13.0827,
    "lng": 80.2707,
    "timestamp": "2025-01-21T15:30:00.000Z"
  }'
```

Expected response:
```json
{
  "success": true,
  "message": "Alert SMS sent successfully",
  "messageId": "SMxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
}
```

### Test 3: Check Backend Logs
Should show:
```
🚨 ALERT RECEIVED FROM FRONTEND
Severity: high
Location: 13.0827 80.2707
📞 Sending SMS to: +91XXXXXXXXXX
✅ SMS sent successfully
```

### Test 4: Verify SMS Received
- Check emergency phone for SMS
- Should arrive within 1-2 seconds
- Includes location and timestamp

---

## ⚠️ Important Notes

### Security
- ✅ Twilio credentials stored in backend only
- ✅ Frontend never sees Twilio keys
- ✅ SMS API calls go through secure backend
- ✅ Frontend environment variables prefixed with `VITE_` (safe)

### Twilio Trial Account
- ✅ 30-day free trial with $30 credit
- ✅ Each SMS costs ~$0.0075
- ✅ Can send ~4000 SMS with trial credit
- ⚠️ Recipient must be verified in trial mode
- ✅ Upgrade anytime to remove restrictions

### Error Handling
- ❌ If SMS fails, backend returns error with details
- ❌ Frontend console logs all errors
- ❌ Check backend logs for Twilio errors

---

## 🔍 Troubleshooting

### SMS Not Sending
1. **Check backend is running**
   ```bash
   curl http://localhost:5000/health
   ```

2. **Verify credentials in `.env`**
   - No placeholder values
   - Correct format with +country code

3. **Check console logs**
   - Frontend: Browser DevTools (F12)
   - Backend: Terminal where npm start running

4. **Verify phone format**
   - Must include + and country code
   - Example: `+91XXXXXXXXXX` (India)

5. **Check Twilio account**
   - Account active (not suspended)
   - Phone number verified (trial accounts)
   - Enough credits ($30 trial = ~4000 SMS)

### Alert Not Triggering
1. **Check AI severity**
   - Look at AiAnalysis component
   - Must show "High Severity Accident"

2. **Check sensor data**
   - Verify high-impact values
   - Acceleration > 15 m/s²
   - Sound level > 90 dB

3. **Check browser console**
   - F12 → Console tab
   - Look for alert logs

---

## 📈 Production Deployment

### Before Going Live
1. ✅ Update credentials to production values
2. ✅ Test with real phone numbers
3. ✅ Enable HTTPS (required for production)
4. ✅ Add authentication to backend
5. ✅ Set up monitoring/logging
6. ✅ Configure rate limiting
7. ✅ Add SMS delivery confirmation

### Environment Variables
```env
# Production
NODE_ENV=production
VITE_BACKEND_URL=https://your-api.com  # HTTPS required
PORT=443

# Consider these as optional
FIREBASE_PROJECT_ID=your_project
FIREBASE_PRIVATE_KEY=your_key
```

---

## 📞 Support

### Common Issues

| Issue | Solution |
|-------|----------|
| SMS not received | Check Twilio account and phone verification |
| "Backend not reachable" | Verify backend running on port 5000 |
| Invalid credentials error | Re-copy credentials from Twilio console |
| Twilio trial limitations | Add verified recipient to trial account |
| Alert not triggering | Check sensor values exceed thresholds |

### Logs to Check
1. **Backend logs** (npm start terminal):
   - Check for 🚨 ALERT RECEIVED
   - Check for ✅ SMS sent successfully
   - Check for ❌ errors

2. **Frontend logs** (Browser DevTools F12):
   - Console tab
   - Look for sendSmsAlert calls
   - Check for errors

---

## ✅ Next Steps

1. **Now**:
   - Update `backend/.env` with real credentials
   - Verify all required fields are configured

2. **Start Services**:
   - Terminal 1: `cd backend && npm start`
   - Terminal 2: `npm run dev` (from root)

3. **Test**:
   - Open frontend at http://localhost:5173
   - Simulate a high-severity accident
   - Check if SMS arrives on emergency phone

4. **Monitor**:
   - Watch backend logs during testing
   - Watch frontend console for errors
   - Verify SMS messages

---

## 🎉 You're All Set!

Your IoT system now has **fully automated SMS alerts**:
- ✅ Crash detection via AI
- ✅ Automatic SMS to emergency contacts
- ✅ Location data included
- ✅ Professional delivery via Twilio
- ✅ Comprehensive error handling

**When a crash happens, emergency contact receives SMS within seconds.** 🚨

---

**Questions? Check the logs or refer to the troubleshooting section above.**
