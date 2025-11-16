# 🚨 Quick Start - Auto SMS Alerts

## ⚡ 5-Minute Setup

### Step 1: Update Backend Credentials
```bash
# Edit: backend/.env
TWILIO_ACCOUNT_SID=your_account_sid_from_console.twilio.com
TWILIO_AUTH_TOKEN=your_auth_token_from_console.twilio.com
TWILIO_PHONE_NUMBER=+1XXXXXXXXXX  # Your Twilio number
EMERGENCY_PHONE=+91XXXXXXXXXX     # Emergency contact
GEMINI_API_KEY=your_api_key_from_console.cloud.google.com
```

### Step 2: Start Backend
```bash
cd backend
npm install
npm start
```

### Step 3: Start Frontend (New Terminal)
```bash
npm install
npm run dev
```

### Step 4: Test
1. Open http://localhost:5173 in browser
2. Simulate high-severity accident
3. Check emergency phone for SMS ✅

---

## 🎯 How It Works

```
High Severity Crash → AI Detects → Auto SMS Sent → Phone Receives Alert
```

**Automatic** - No manual trigger needed!

---

## 📱 SMS Example

```
🚨 ACCIDENT ALERT 🚨
Severity: HIGH
Location: https://www.google.com/maps?q=13.0827,80.2707
Time: 3:45:22 PM
Please respond immediately!
```

---

## 🔧 Get Credentials (2 minutes each)

### Twilio
1. Go to https://console.twilio.com
2. Find Account SID and Auth Token
3. Get Twilio phone number
4. Add emergency phone to "Verified Caller IDs"

### Gemini API
1. Go to https://console.cloud.google.com
2. Enable "Generative Language API"
3. Create API key
4. Copy key

---

## ✅ Verification

**Backend running?**
```bash
curl http://localhost:5000/health
# Should return: {"status": "OK", ...}
```

**Test SMS manually?**
```bash
curl -X POST http://localhost:5000/api/alert \
  -H "Content-Type: application/json" \
  -d '{"severity":"high","lat":13.0827,"lng":80.2707,"timestamp":"2025-01-21T15:30:00.000Z"}'
```

**Check backend logs** - Watch for:
- ✅ "SMS sent successfully"
- ❌ "Failed to send SMS"

---

## 🆘 If SMS Not Received

1. ✅ Backend running on port 5000?
2. ✅ Credentials correct in `.env`?
3. ✅ Emergency phone verified in Twilio?
4. ✅ Check backend console for errors
5. ✅ Check browser console (F12) for errors

---

**Done! Your car crash alerts are now automatic.** 🎉
