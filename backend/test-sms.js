/**
 * Manual SMS Test Script
 * Run: node test-sms.js
 */

import dotenv from 'dotenv';
import { sendSms } from './services/smsService.js';

dotenv.config();

async function testSmsManually() {
  console.log('╔════════════════════════════════════════════╗');
  console.log('║  📱 MANUAL SMS TEST                        ║');
  console.log('╚════════════════════════════════════════════╝\n');

  // ============================================
  // STEP 1: Check environment variables
  // ============================================
  console.log('🔍 Checking environment variables...');
  const required = ['TWILIO_ACCOUNT_SID', 'TWILIO_AUTH_TOKEN', 'TWILIO_PHONE_NUMBER', 'EMERGENCY_PHONE'];
  let allConfigured = true;

  for (const env of required) {
    const value = process.env[env];
    const masked = value ? value.substring(0, 4) + '***' : 'NOT SET';
    console.log(`   ${env}: ${masked}`);
    if (!value) allConfigured = false;
  }

  if (!allConfigured) {
    console.error('\n❌ Missing environment variables! Configure .env file first.');
    process.exit(1);
  }

  console.log('\n✅ All environment variables configured\n');

  // ============================================
  // STEP 2: Send test SMS
  // ============================================
  try {
    console.log('📤 Sending test SMS...\n');

    const testPayload = {
      to: process.env.EMERGENCY_PHONE,
      body: `🧪 TEST: IoT Accident Detection System - ${new Date().toISOString()}`,
    };

    console.log('Payload:', JSON.stringify(testPayload, null, 2));
    console.log('\n');

    const result = await sendSms(testPayload);

    console.log('\n✅ TEST SMS SENT SUCCESSFULLY!\n');
    console.log('Response:', JSON.stringify(result, null, 2));

  } catch (error) {
    console.error('\n❌ TEST SMS FAILED!\n');
    console.error('Error:', error.message);
    console.error('\nTroubleshooting:');
    console.error('1. Verify TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN are correct');
    console.error('2. Verify TWILIO_PHONE_NUMBER is verified in Twilio dashboard');
    console.error('3. Verify EMERGENCY_PHONE starts with + (e.g., +91XXXXXXXXXX)');
    console.error('4. If using trial account, verify emergency number is added to verified list');
    console.error('5. Check Twilio account balance and plan limits');
  }
}

testSmsManually();
