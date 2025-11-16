# IoT Accident Detection Backend - SETUP & TESTING GUIDE

## 🚀 Quick Start

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Configure Environment Variables
Edit `.env` with your credentials:
```env
GEMINI_API_KEY=your_gemini_key
TWILIO_ACCOUNT_SID=your_sid
TWILIO_AUTH_TOKEN=your_token
TWILIO_PHONE_NUMBER=+1234567890
EMERGENCY_PHONE=+91XXXXXXXXXX
```

### 3. Start Server
```bash
npm start
# or with nodemon for development
npm run dev
```

Server will run on `http://localhost:5000`

---

## ✅ Testing SMS Manually

### Test 1: Check Twilio Connection
```bash
npm test
```

This runs `test-sms.js` which:
- Validates all environment variables
- Tests Twilio client initialization
- Sends a real test SMS to EMERGENCY_PHONE

### Test 2: Send Sensor Data (Manual cURL)

#### Test Case: HIGH ACCIDENT (Should trigger SMS)
```bash
curl -X POST http://localhost:5000/api/sensor \
  -H "Content-Type: application/json" \
  -d @test-payloads/high-accident.json
```

#### Test Case: NO ACCIDENT
```bash
curl -X POST http://localhost:5000/api/sensor \
  -H "Content-Type: application/json" \
  -d @test-payloads/no-accident.json
```

### Test 3: Using Postman/Insomnia
```
POST http://localhost:5000/api/sensor
Content-Type: application/json

{
  "ax": 18.5,
  "ay": -22.3,
  "az": 5.2,
  "gx": 4.2,
  "gy": 3.8,
  "gz": 2.1,
  "sound": 95.5,
  "latitude": 13.0827,
  "longitude": 80.2707,
  "timestamp": "2025-01-21T12:30:22Z"
}
```

---

## 🔍 Debugging SMS Issues

### Issue: SMS Not Sending

**Check 1: Environment Variables**
```bash
# In .env, verify:
- TWILIO_ACCOUNT_SID starts with "AC" (32 chars)
- TWILIO_AUTH_TOKEN is 32 characters
- TWILIO_PHONE_NUMBER has format: +1234567890
- EMERGENCY_PHONE has format: +91XXXXXXXXXX (include country code!)
```

**Check 2: Twilio Trial Account Restrictions**
If using trial account:
- Only verified numbers can receive SMS
- Go to: https://console.twilio.com/
- Go to: Phone Numbers → Verified Caller IDs
- Add your EMERGENCY_PHONE to verified list

**Check 3: Server Logs**
Watch the server console for:
```
📊 Sensor data received: {...}
🤖 Sending to Gemini AI for analysis...
✅ AI Analysis Result: {"accident_detected": true, ...}
🚨 ACCIDENT DETECTED!
📱 SMS Body to send: [SMS content]
📞 Triggering SMS via Twilio...
✅ SMS sent successfully: {"sid": "SM...", "status": "queued"}
```

**Check 3: Twilio Error Codes**
- **21211**: Invalid "to" number format (must be +[country][number])
- **21401**: "From" number not owned by account or not verified
- **20003**: Invalid Account SID / Auth Token
- **21214**: "To" number cannot receive SMS (unverified on trial account)

**Check 4: AI Not Detecting Accident**
- If `accident_detected` is always `false`, sensor values might be too normal
- Try test payloads with higher acceleration values
- Check Gemini output in console logs

---

## 📊 Full Request/Response Flow

### Request to POST /api/sensor
```json
{
  "ax": 18.5,
  "ay": -22.3,
  "az": 5.2,
  "gx": 4.2,
  "gy": 3.8,
  "gz": 2.1,
  "sound": 95.5,
  "latitude": 13.0827,
  "longitude": 80.2707,
  "timestamp": "2025-01-21T12:30:22Z"
}
```

### Backend Steps
1. ✅ Validate request (Check required fields)
2. 🤖 Call Gemini AI with sensor data
3. 📥 Parse AI response (extract JSON from response)
4. 🚨 Check if accident_detected = true
5. 📱 If true, send SMS via Twilio
6. 📤 Return success response with SMS SID

### Success Response (SMS Sent)
```json
{
  "success": true,
  "message": "Accident detected and SMS sent",
  "aiResult": {
    "accident_detected": true,
    "severity": "high",
    "confidence": "98%",
    "reason": "Extreme acceleration and gyroscope readings indicate severe impact",
    "location": {"lat": 13.0827, "lng": 80.2707},
    "action_required": "send_sms"
  },
  "smsResult": {
    "success": true,
    "sid": "SM1234567890abcdef1234567890abcde",
    "status": "queued",
    "to": "+91XXXXXXXXXX",
    "from": "+1234567890"
  }
}
```

### Error Response (SMS Failed)
```json
{
  "success": false,
  "message": "Accident detected but SMS failed",
  "error": "Error 21214: The number +91XXXXXXXXXX cannot receive messages",
  "aiResult": {
    "accident_detected": true,
    ...
  }
}
```

---

## 🔧 Environment Setup Checklist

- [ ] GEMINI_API_KEY obtained from https://aistudio.google.com/
- [ ] TWILIO_ACCOUNT_SID from https://console.twilio.com/ (Account section)
- [ ] TWILIO_AUTH_TOKEN from https://console.twilio.com/ (Account section)
- [ ] TWILIO_PHONE_NUMBER is purchased/verified in Twilio dashboard
- [ ] EMERGENCY_PHONE is verified in Twilio dashboard (if trial account)
- [ ] EMERGENCY_PHONE includes country code (+91 for India, +1 for US, etc.)
- [ ] Backend server started and listening on PORT 5000
- [ ] ESP32 configured to POST to http://[your-server-ip]:5000/api/sensor

---

## 📝 Typical Success Flow

```
ESP32 sends: POST /api/sensor with sensor JSON
     ↓
Backend validates data
     ↓
Gemini AI analyzes: "High acceleration + high gyro = ACCIDENT"
     ↓
AI Response: {"accident_detected": true, "action_required": "send_sms", ...}
     ↓
Backend creates SMS: "🚨 Accident Detected! Severity: HIGH..."
     ↓
Twilio sends SMS to EMERGENCY_PHONE
     ↓
Backend returns: {"success": true, "smsResult": {...}}
     ↓
Emergency contact receives SMS ✅
```

---

## 🚨 Most Likely Root Causes (In Priority Order)

1. **No backend running** - The original repo has only frontend
2. **Missing Twilio credentials** - ACCOUNT_SID/AUTH_TOKEN not set
3. **EMERGENCY_PHONE format wrong** - Must include country code (+91, not 91)
4. **EMERGENCY_PHONE unverified** - Trial account requires verification
5. **AI returning accident_detected = false** - Sensor values too normal
6. **JSON parsing error** - Gemini returning markdown instead of pure JSON

---

## 🎯 Next Steps

1. Set up backend with Node.js
2. Configure `.env` with Twilio credentials
3. Run `npm test` to verify SMS capability
4. Send high-accident test payload
5. Verify SMS received on EMERGENCY_PHONE
6. Configure ESP32 to send real sensor data

Good luck! 🚗💨
