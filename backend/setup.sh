#!/bin/bash
# ============================================
# QUICK START - IoT Accident Detection Backend
# ============================================

echo "╔════════════════════════════════════════════╗"
echo "║  🚀 QUICK START SETUP                      ║"
echo "╚════════════════════════════════════════════╝"

# Step 1: Check if Node.js is installed
echo ""
echo "📋 Checking prerequisites..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not installed. Please install from https://nodejs.org/"
    exit 1
fi
echo "✅ Node.js $(node --version) found"

# Step 2: Install dependencies
echo ""
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ npm install failed"
    exit 1
fi
echo "✅ Dependencies installed"

# Step 3: Check .env file
echo ""
echo "🔐 Checking environment configuration..."
if [ ! -f ".env" ]; then
    echo "⚠️  .env file not found. Creating template..."
    cp .env.template .env 2>/dev/null || echo "Create .env file manually"
fi

# Step 4: Ask user to configure .env
echo ""
echo "📝 NEXT STEPS:"
echo "============="
echo ""
echo "1. Edit .env file with your credentials:"
echo "   - GEMINI_API_KEY (from https://aistudio.google.com/)"
echo "   - TWILIO_ACCOUNT_SID (from https://console.twilio.com/)"
echo "   - TWILIO_AUTH_TOKEN (from https://console.twilio.com/)"
echo "   - TWILIO_PHONE_NUMBER (your Twilio number)"
echo "   - EMERGENCY_PHONE (+91XXXXXXXXXX format)"
echo ""
echo "2. Test SMS capability:"
echo "   npm test"
echo ""
echo "3. Start the server:"
echo "   npm start"
echo ""
echo "4. In another terminal, test with:"
echo "   curl -X POST http://localhost:5000/api/sensor \\"
echo "     -H 'Content-Type: application/json' \\"
echo "     -d @test-payloads/high-accident.json"
echo ""
echo "✅ Setup complete! Edit .env and run 'npm start'"
