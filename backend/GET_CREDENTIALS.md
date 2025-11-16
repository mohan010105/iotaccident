# Getting Real Credentials for SMS Alerts

## 🔑 Step 1: Get Gemini API Key

### 1.1 Create Google Cloud Project
1. Go to: https://console.cloud.google.com
2. Click **"Select a Project"** → **"New Project"**
3. Enter name: `iotaccident` or similar
4. Click **Create**

### 1.2 Enable Generative Language API
1. In left menu, click **APIs & Services** → **Library**
2. Search: `Generative Language API`
3. Click the result
4. Click **ENABLE**

### 1.3 Create API Key
1. Go to **APIs & Services** → **Credentials**
2. Click **"+ CREATE CREDENTIALS"** → **API Key**
3. Copy the key (starts with `sk-proj-`)
4. Add to `.env`:
   ```
   GEMINI_API_KEY=sk-proj-xxxxxxxxxxxxxxxx
   ```

---

## 📞 Step 2: Get Twilio Credentials

### 2.1 Create Twilio Account
1. Go to: https://www.twilio.com/try-twilio
2. Sign up with email/phone
3. Complete phone verification
4. You get $30 free trial credit

### 2.2 Get Account SID & Auth Token
1. Go to: https://console.twilio.com
2. Look at **Account Info** section (top-left)
3. Copy **Account SID** (format: `ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`)
4. Click 👁️ icon next to **Auth Token** to reveal it
5. Copy **Auth Token** (format: `xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`)
6. Add to `.env`:
   ```
   TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   TWILIO_AUTH_TOKEN=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   ```

### 2.3 Get Sending Phone Number
1. In Twilio console, go to **Phone Numbers** → **Manage Numbers**
2. You should have a free phone number assigned (format: `+1XXXXXXXXXX`)
3. Copy it and add to `.env`:
   ```
   TWILIO_FROM_PHONE=+1XXXXXXXXXX
   ```

⚠️ If no number shown:
1. Click **Get your first Twilio phone number**
2. Accept suggested number
3. Click **Choose this Number**

### 2.4 Verify Recipient Phone Number (Trial Account)
⚠️ **CRITICAL for trial accounts**: Recipient must be verified

1. In Twilio console, go to **Phone Numbers** → **Verified Caller IDs**
2. Click **Add a new Verified Caller ID**
3. Enter your emergency phone number (e.g., `+919876543210`)
4. You'll get verification code via SMS
5. Enter verification code
6. Number is now verified
7. Add to `.env`:
   ```
   EMERGENCY_PHONE=+919876543210
   ```

---

## 🔐 Security Best Practices

### ❌ DO NOT:
- Commit `.env` file to git
- Share credentials in messages/emails
- Use same API keys for multiple environments
- Leave credentials in public repos

### ✅ DO:
- Store `.env` in `.gitignore` (already configured)
- Rotate credentials regularly
- Use environment variables for secrets
- Use restricted API keys (not unrestricted)

---

## 📋 Credential Checklist

Before starting tests, verify all values in `.env`:

```bash
# Check for REAL credentials (not placeholders)
grep -E "your_|PLACEHOLDER|XXX" .env
# Should show NOTHING - all placeholders replaced
```

**Checklist:**
- [ ] `GEMINI_API_KEY` starts with `sk-proj-`
- [ ] `TWILIO_ACCOUNT_SID` starts with `AC` (34 chars)
- [ ] `TWILIO_AUTH_TOKEN` is 32 alphanumeric chars
- [ ] `TWILIO_FROM_PHONE` starts with `+` (Twilio's number)
- [ ] `EMERGENCY_PHONE` starts with `+` (Recipient's number)
- [ ] All phone numbers include country code
- [ ] `.env` file is in `backend/` directory (same as `package.json`)
- [ ] No trailing spaces in credentials

---

## 🧪 Quick Test

After updating `.env`, run:
```bash
cd backend
npm test
```

**Success**: ✅ TEST SMS SENT SUCCESSFULLY
**Failure**: ❌ Check credentials format above

---

## 💾 Save Configuration

1. Create `.env` from `.env.template`:
   ```bash
   cp .env.template .env
   ```

2. Edit `.env` and replace placeholders:
   ```bash
   nano .env  # or use your editor
   ```

3. Save and verify:
   ```bash
   cat .env | grep -v "^#" | grep "=" 
   # Should show all real values
   ```

4. **DO NOT commit .env**:
   ```bash
   # Already in .gitignore, but verify:
   cat .gitignore | grep ".env"
   # Should show: .env (if not, add it)
   ```

---

## 📞 Twilio Pricing After Trial

- **Trial**: $30 free credit
- **Per SMS**: ~$0.0075 USD
- **Monthly**: With 1000 SMS/month = ~$7.50

To upgrade plan:
1. Verify payment method in console.twilio.com
2. Trial restrictions automatically removed

---

## 🆘 Credential Issues

**Issue**: "Invalid credentials"
- Solution: Copy credentials exactly as shown in console (no extra spaces)

**Issue**: "Phone number format error"
- Solution: Must include `+` prefix and country code (e.g., `+91`, `+1`)

**Issue**: "API key not valid"
- Solution: Ensure it starts with `sk-proj-` and is fully copied

**Issue**: "SMS not sent (trial account)"
- Solution: Recipient number must be in "Verified Caller IDs"

---

## ✅ Next Steps

1. Get credentials using steps above
2. Update `.env` file
3. Run `npm test` to verify SMS works
4. Send test payload with `curl` command
5. Verify SMS received on emergency phone

Once SMS works → IoT system can send real alerts when accidents detected!
