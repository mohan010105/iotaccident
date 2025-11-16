# SMS Pipeline Testing & Verification Checklist

## 📋 Pre-Testing Requirements

### ✅ Environment Setup
- [ ] Node.js v16+ installed
- [ ] `npm install` completed in `backend/` directory
- [ ] `.env` file created with REAL credentials (not placeholders)
- [ ] `backend/server.js` is running (`npm start`)

### ✅ Credentials Checklist
```bash
# Check your .env file contains REAL values (examples only):
GEMINI_API_KEY=sk-proj-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
EMERGENCY_PHONE=+91XXXXXXXXXX
```

⚠️ **If any value still says `your_xxx_here` or `PLACEHOLDER`, SMS will NOT send**

---

## 🧪 Test 1: Verify SMS Service Capability

### Command
```bash
cd backend
npm test
```

### Expected Output
```
✅ TEST SMS SENT SUCCESSFULLY!
SID: SMxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
Status: queued
To: +91XXXXXXXXXX
From: +1XXXXXXXXXX
```

### If Test Fails
1. **Error: "TWILIO_ACCOUNT_SID not found"** → `.env` is missing or not loaded
   - Solution: Check `.env` file exists and has `TWILIO_ACCOUNT_SID=`
   
2. **Error: "Invalid phone number"** → EMERGENCY_PHONE format incorrect
   - Solution: Must be `+COUNTRYCODE_PHONENUMBER` (e.g., `+919876543210`)
   
3. **Error: "Twilio API error"** → Credentials invalid
   - Solution: Verify credentials from console.twilio.com are copied correctly

---

## 🚗 Test 2: Send High-Accident Payload

### Start Server
```bash
npm start
```

Expected output:
```
✅ Running on http://localhost:5000
📊 Validation middleware loaded
📤 Routes configured
🎯 Ready to receive sensor data
```

### Send Test Data
```bash
curl -X POST http://localhost:5000/api/sensor \
  -H "Content-Type: application/json" \
  -d @test-payloads/high-accident.json
```

### Expected Server Logs
```
📊 Received sensor data: {...}
✅ Validation passed
🤖 Analyzing with Gemini AI...
✅ AI Analysis: {"accident_detected": true, "severity": "CRITICAL", ...}
🚨 ACCIDENT DETECTED - Severity: CRITICAL
📞 Triggering SMS via Twilio...
✅ SMS sent successfully!
   - To: +91XXXXXXXXXX
   - SID: SMxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   - Status: queued
```

### Expected Response
```json
{
  "status": "success",
  "message": "Accident detected and SMS alert sent",
  "accident_detected": true,
  "sms_sent": true,
  "sms_id": "SMxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
}
```

### Phone Verification
✅ You should receive SMS within 2 minutes

---

## 🧪 Test 3: Verify Normal Data Is Ignored

### Send Normal Driving Data
```bash
curl -X POST http://localhost:5000/api/sensor \
  -H "Content-Type: application/json" \
  -d @test-payloads/no-accident.json
```

### Expected Server Logs
```
📊 Received sensor data: {...}
✅ Validation passed
🤖 Analyzing with Gemini AI...
✅ AI Analysis: {"accident_detected": false, ...}
✅ No accident detected - no SMS sent
```

### Expected Response
```json
{
  "status": "success",
  "message": "No accident detected",
  "accident_detected": false,
  "sms_sent": false
}
```

### Phone Verification
❌ You should NOT receive SMS

---

## 🔍 Troubleshooting Flow

### SMS Not Received?

**[Step 1] Verify Backend Is Running**
```bash
ps aux | grep "node"
# Should show: node backend/server.js
```

**[Step 2] Check Server Logs for Errors**
- Look for: `❌ Error sending SMS:`
- Copy full error message

**[Step 3] Validate Credentials Format**
```bash
grep "TWILIO\|GEMINI\|EMERGENCY" .env
```

Expected format:
- `TWILIO_ACCOUNT_SID` = Exactly 34 chars starting with `AC`
- `TWILIO_AUTH_TOKEN` = Exactly 32 chars, alphanumeric
- `EMERGENCY_PHONE` = Format `+COUNTRYCODE_NUMBER` with `+` prefix

**[Step 4] Test Direct Twilio API**
```bash
node -e "
const twilio = require('twilio');
const client = twilio('YOUR_ACCOUNT_SID', 'YOUR_AUTH_TOKEN');
client.messages.create({
  body: 'Test SMS',
  from: '+1XXXXXXXXXX',
  to: '+91XXXXXXXXXX'
}).then(msg => console.log('✅ SMS Sent:', msg.sid))
.catch(err => console.log('❌ Error:', err.message));
"
```

**[Step 5] Check Twilio Account Status**
1. Log into console.twilio.com
2. Verify:
   - ✅ Account is active (not suspended)
   - ✅ Phone number is verified
   - ✅ Enough credits for SMS
   - ✅ If trial: Recipient number in "Verified Caller IDs"

---

## 📊 Issue Analysis Matrix

| Issue | Symptom | Root Cause | Fix |
|-------|---------|-----------|-----|
| A | Validation fails | Missing required fields in payload | Include: ax, ay, az, gx, gy, gz, sound, lat, lng |
| B | AI returns false | Sensor values below thresholds | Use high-accident.json with values: ax>15, sound>90dB, gx>3 |
| C | SMS not sent | action_required ≠ 'send_sms' | Usually returns 'send_sms' when accident_detected=true |
| D | SMS endpoint error | Twilio credentials invalid/placeholder | Update .env with REAL credentials from console.twilio.com |
| E | Phone format error | Missing '+' prefix or country code | Use format: +COUNTRYCODEPHONENUMBER (e.g., +919876543210) |
| F | Trial account issue | Recipient not verified | Add phone to "Verified Caller IDs" in Twilio console |
| G | Silent failure | Phone format accepted but SMS never sent | Check Twilio account for rate limits or credits |
| H | Server error | Gemini API key invalid | Verify key from console.cloud.google.com |
| I | Environment not loaded | .env file not found or not in backend/ | Create backend/.env with all required variables |
| J | Port conflict | Server won't start on 5000 | Change PORT in .env or kill process using port 5000 |
| K | CORS issue (frontend) | Frontend can't reach backend | Add CORS headers to Express server |
| L | Middleware error | Validation middleware not applied | Verify `app.use(validateSensorData)` in server.js |
| M | Timeout | SMS request hanging | Check Twilio network connectivity, increase timeout |

---

## ✅ Success Indicators

**When SMS Works:**
- ✅ `npm test` shows "SMS SENT SUCCESSFULLY"
- ✅ High-accident payload returns `"sms_sent": true`
- ✅ SMS received on emergency phone within 2 minutes
- ✅ Normal payload returns `"sms_sent": false` (no spam)
- ✅ Server logs show all steps: validation → AI → SMS → success

**When SMS Fails:**
- ❌ `npm test` shows Twilio error → Check credentials
- ❌ High-accident returns `"sms_sent": false` → Check accident_detected value
- ❌ SMS never received → Check phone format and verification
- ❌ Server error → Check .env file exists
- ❌ Port error → Change PORT or kill process

---

## 📞 Next Steps

1. **Update .env** with real Twilio credentials
2. **Run `npm test`** to verify SMS capability
3. **Start backend** with `npm start`
4. **Send high-accident.json** payload
5. **Watch server logs** for success indicators
6. **Verify SMS received** on emergency phone
7. **Test with normal payload** to confirm no spam

If SMS still not received after all steps → Check Twilio account for delivery failures in Message Logs
