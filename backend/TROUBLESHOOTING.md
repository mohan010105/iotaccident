# 🚨 SMS Pipeline - Troubleshooting Checklist

## ❓ "SMS Still Not Sending?" - Diagnostics

Follow this checklist in order. Stop when you find the issue.

---

## STAGE 1: Environment Setup (5 min)

- [ ] **Is backend folder copied?**
  ```bash
  ls -la d:\Projects\iotaccident\backend
  # Should show: server.js, package.json, .env, services/, middleware/
  ```
  **❌ If not:** Copy all files from backend/ to your project
  
- [ ] **Is .env file configured?**
  ```bash
  cat backend/.env
  # Should NOT contain placeholders like "your_xxx_here"
  ```
  **❌ If not:** Edit .env with real Twilio credentials

- [ ] **Are all required variables present?**
  ```bash
  grep -E "GEMINI_API_KEY|TWILIO_ACCOUNT_SID|TWILIO_AUTH_TOKEN|TWILIO_PHONE_NUMBER|EMERGENCY_PHONE" backend/.env
  # Should show 5 lines
  ```
  **❌ If not:** Add missing variables to .env

---

## STAGE 2: Dependencies (5 min)

- [ ] **Are dependencies installed?**
  ```bash
  ls backend/node_modules | head
  # Should show many folders
  ```
  **❌ If not:**
  ```bash
  cd backend && npm install
  ```

- [ ] **Is npm available?**
  ```bash
  npm --version
  # Should show version like 10.2.0
  ```
  **❌ If not:** Install Node.js from nodejs.org

---

## STAGE 3: Credentials Validation (5 min)

- [ ] **Test SMS sending manually**
  ```bash
  cd backend && npm test
  ```
  **✅ If shows "✅ TEST SMS SENT SUCCESSFULLY":**
  - Credentials are correct
  - Continue to Stage 4

  **❌ If shows error:**
  - Read error message carefully
  - Go to "Error Reference" section below
  - Fix the specific issue

---

## STAGE 4: Server Startup (2 min)

- [ ] **Start the server**
  ```bash
  cd backend && npm start
  ```
  **✅ If shows:**
  ```
  Running on: http://localhost:5000 ✅
  Twilio Ready: ✅
  Gemini Ready: ✅
  ```
  - Server is running correctly
  - Continue to Stage 5

  **❌ If shows error:**
  - Read error message
  - Check .env variables
  - Ensure ports not in use

---

## STAGE 5: Send Test Payload (2 min)

- [ ] **Send high-accident test (in another terminal)**
  ```bash
  curl -X POST http://localhost:5000/api/sensor \
    -H "Content-Type: application/json" \
    -d @backend/test-payloads/high-accident.json
  ```

  **✅ If response shows:**
  ```json
  {"success": true, "smsResult": {"sid": "SM...", "status": "queued"}}
  ```
  - SMS was queued successfully!
  - Check phone in 2 minutes
  - Go to Stage 6

  **❌ If response shows:**
  ```json
  {"success": false, "error": "..."}
  ```
  - See "Error Reference" below
  - Most common: EMERGENCY_PHONE format

---

## STAGE 6: Verify SMS Received (2 min)

- [ ] **Check your EMERGENCY_PHONE**
  - Wait up to 2 minutes
  - Check SMS app
  
  **✅ If SMS received:**
  - 🎉 SUCCESS! SMS pipeline working!
  
  **❌ If SMS NOT received after 2 minutes:**
  - Check Twilio account status
  - Verify EMERGENCY_PHONE is correct
  - Go to "Advanced Troubleshooting"

---

## ERROR REFERENCE

### When Running `npm test`

#### Error: "GEMINI_API_KEY not set"
```
Error: Missing environment variables
GEMINI_API_KEY: NOT SET
```
**Fix:**
1. Edit `.env`
2. Add: `GEMINI_API_KEY=AIzaSy...`
3. Get key from: https://aistudio.google.com/
4. Run `npm test` again

---

#### Error: "Missing Twilio credentials"
```
Error: Missing Twilio credentials. Check TWILIO_ACCOUNT_SID...
```
**Fix:**
1. Edit `.env`
2. Add all Twilio variables:
   - `TWILIO_ACCOUNT_SID=ACxxxxxxxx...`
   - `TWILIO_AUTH_TOKEN=xxxxxxxxxxxxxxxx`
   - `TWILIO_PHONE_NUMBER=+1234567890`
3. Get from: https://console.twilio.com/
4. Run `npm test` again

---

#### Error: "21211 - Invalid To Number"
```
Error 21211: Invalid "to" phone number format
```
**Fix:**
- Phone must be: `+[country_code][number]`
- ✅ Correct: `+91XXXXXXXXXX`, `+1-234-567-8900`
- ❌ Wrong: `91XXXXXXXXXX`, `9123456789`, `EMERGENCY_CONTACT`
- Update `.env` EMERGENCY_PHONE with correct format

---

#### Error: "21401 - Invalid From Number"
```
Error 21401: "From" number is not valid or not owned by account
```
**Fix:**
- TWILIO_PHONE_NUMBER must be:
  1. Owned by your Twilio account
  2. Active and verified
- Go to https://console.twilio.com/
- Phone Numbers → Manage Numbers
- Verify number is there and active

---

#### Error: "21214 - Cannot Receive SMS"
```
Error 21214: The number cannot receive messages
```
**Fix:**
- If TRIAL account:
  1. Go to https://console.twilio.com/
  2. Phone Numbers → Verified Caller IDs
  3. Add your EMERGENCY_PHONE to verified list
  4. Wait 5 minutes
  5. Try again
- If PAID account:
  1. Ensure number is correct
  2. Try a different recipient number

---

#### Error: "20003 - Invalid Credentials"
```
Error 20003: Authentication Failed
```
**Fix:**
1. Double-check TWILIO_ACCOUNT_SID in `.env`
2. Should start with "AC"
3. Should be exactly 34 characters
4. Copy-paste from console (avoid typos)
5. Same for TWILIO_AUTH_TOKEN

---

### When Posting to /api/sensor

#### Error: "Missing required field"
```json
{"error": "Missing required field: ax"}
```
**Fix:**
- Your test payload missing field
- Use provided test payloads:
  ```bash
  -d @backend/test-payloads/high-accident.json
  ```

---

#### Error: "accident_detected must be boolean"
```json
{"error": "accident_detected must be boolean, got: string"}
```
**Fix:**
- Gemini AI returned string "true" instead of boolean true
- This is usually a Gemini API issue
- Try:
  1. Wait a few minutes (API might be temporarily bad)
  2. Restart server: `npm start`
  3. Send payload again

---

#### Error: "GEMINI_API_KEY not provided"
```json
{"error": "GEMINI_API_KEY is not set in environment variables"}
```
**Fix:**
1. Edit `.env` and add GEMINI_API_KEY
2. Restart server: `npm start`

---

### No Response from Server

#### Error: "Cannot POST /api/sensor"
```
error: cannot post /api/sensor
```
**Fix:**
1. Is server running? Check terminal for "Running on: http://localhost:5000"
2. Correct URL? Should be `http://localhost:5000/api/sensor`
3. Restart server: `npm start`

---

#### Error: "ECONNREFUSED - Connection Refused"
```
error: connect econnrefused 127.0.0.1:5000
```
**Fix:**
1. Server not running
2. Open terminal and run: `npm start`
3. Wait for: "Running on: http://localhost:5000"
4. Then try request again

---

#### Error: "Port 5000 Already in Use"
```
error: listen eaddrinuse: address already in use :::5000
```
**Fix:**
Option 1: Kill existing process
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID [PID] /F

# Mac/Linux
lsof -i :5000
kill -9 [PID]
```

Option 2: Use different port
```bash
PORT=5001 npm start
# Then use: http://localhost:5001/api/sensor
```

---

## ADVANCED TROUBLESHOOTING

### Check Twilio API Key Format

**ACCOUNT_SID:**
- Starts with: `AC`
- Length: 34 characters
- Example: `ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`

**AUTH_TOKEN:**
- Length: 32 characters  
- Example: `xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`

### Check Phone Number Format

**TWILIO_PHONE_NUMBER:**
- Format: `+[1-3][0-9]{1,14}`
- Examples:
  - US: `+1234567890`
  - India: `+911234567890`
  - UK: `+441234567890`

**EMERGENCY_PHONE:**
- Format: `+[1-3][0-9]{1,14}`
- Examples:
  - India: `+919876543210`
  - US: `+12025551234`
  - Must start with `+`
  - No spaces or dashes

### Verify in Twilio Console

1. Go to https://console.twilio.com/
2. Account section → Account SID (copy)
3. Account section → Auth Token (copy)
4. Phone Numbers → Manage Numbers
5. Verify TWILIO_PHONE_NUMBER is listed
6. If trial: Verified Caller IDs → Add your number

---

## DEBUGGING WITH LOGS

### See Detailed Server Logs

The server shows detailed logs with emojis:
```
📊 Sensor data received
🤖 Sending to Gemini AI
✅ AI Analysis Result
🚨 ACCIDENT DETECTED
📱 SMS Body
📞 Triggering SMS
✅ SMS sent successfully
```

Look for:
- ✅ = Success
- ❌ = Error
- 🤖 = AI processing
- 📱 = SMS processing

### Test Individual Components

**Test 1: Just SMS**
```bash
npm test
```

**Test 2: Just Gemini AI**
Create `test-ai.js`:
```javascript
import { analyzeSensorData } from './services/geminiService.js';
import dotenv from 'dotenv';

dotenv.config();

const result = await analyzeSensorData({
  ax: 18.5, ay: -22.3, az: 5.2,
  gx: 4.2, gy: 3.8, gz: 2.1,
  sound: 95.5,
  latitude: 13.0827, longitude: 80.2707
});

console.log(result);
```
```bash
node test-ai.js
```

**Test 3: Just Validation**
Create `test-validation.js`:
```javascript
import { validateSensorData } from './middleware/validation.js';

validateSensorData(
  { body: { ax: 18.5, ay: -22.3, /* all fields */ } },
  { status: () => { return { json: (e) => console.log(e) } } },
  () => console.log('✅ Valid')
);
```

---

## QUICK CHECKLIST (Print This!)

```
□ backend/ folder exists with all files
□ .env file has no "placeholder" values  
□ GEMINI_API_KEY set
□ TWILIO_ACCOUNT_SID set (starts with AC)
□ TWILIO_AUTH_TOKEN set (32 chars)
□ TWILIO_PHONE_NUMBER set (+country_code format)
□ EMERGENCY_PHONE set (+91XXXXXXXXXX format)
□ npm install completed (node_modules exists)
□ npm test = ✅ TEST SMS SENT
□ npm start = ✅ Running on port 5000
□ Gemini API not quota exceeded
□ Twilio account has credit/valid plan
□ Tested with high-accident.json payload
□ Server logs show no ❌ errors
□ SMS received on EMERGENCY_PHONE in 2 min
```

---

## STILL STUCK?

1. **Check these files exist:**
   ```bash
   backend/server.js          ✓
   backend/services/geminiService.js    ✓
   backend/services/smsService.js       ✓
   backend/middleware/validation.js     ✓
   backend/.env              ✓
   backend/package.json      ✓
   ```

2. **Check npm start output shows:**
   ```
   ✅ Twilio Ready: ✅
   ✅ Gemini Ready: ✅
   ```

3. **Check backend console shows:**
   When you send payload, you should see:
   ```
   📊 Sensor data received
   🤖 Sending to Gemini AI
   ✅ AI Analysis Result
   ```

4. **Last resort:**
   - Delete `node_modules` folder
   - Run `npm install` again
   - Run `npm start` again

**If SMS still not working after all these steps:**
- SMS was likely sent but delivery delayed
- Check Twilio console for delivery status
- Verify number is correct
- If trial account, verify number is in Verified Caller IDs

---

**You've got this! 💪**
