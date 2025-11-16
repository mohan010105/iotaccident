import twilio from 'twilio';

// Initialize Twilio client
let twilioClient = null;

function getTwilioClient() {
  if (!twilioClient) {
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;

    if (!accountSid || !authToken) {
      throw new Error('Missing Twilio credentials. Check TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN in .env');
    }

    twilioClient = twilio(accountSid, authToken);
    console.log('✅ Twilio client initialized');
  }
  return twilioClient;
}

/**
 * Sends SMS via Twilio
 * @param {string} to - Recipient phone number (must include country code, e.g., +91XXXXXXXXXX)
 * @param {string} body - SMS message body
 * @returns {object} Twilio message response
 */
export async function sendSms({ to, body }) {
  try {
    // Validate inputs
    if (!to || typeof to !== 'string') {
      throw new Error('Invalid recipient number: "to" is required and must be a string');
    }

    if (!to.startsWith('+')) {
      throw new Error(`Phone number must start with +. Got: ${to}`);
    }

    if (!body || typeof body !== 'string') {
      throw new Error('Invalid body: "body" is required and must be a string');
    }

    const fromNumber = process.env.TWILIO_PHONE_NUMBER;
    if (!fromNumber) {
      throw new Error('TWILIO_PHONE_NUMBER not configured in environment');
    }

    console.log(`📱 Preparing SMS:`);
    console.log(`   From: ${fromNumber}`);
    console.log(`   To: ${to}`);
    console.log(`   Body Length: ${body.length} chars`);

    // Get Twilio client
    const client = getTwilioClient();

    // Send SMS
    console.log('📤 Sending SMS via Twilio API...');
    const messageInstance = await client.messages.create({
      body: body,
      from: fromNumber,
      to: to,
    });

    console.log(`✅ SMS sent successfully!`);
    console.log(`   SID: ${messageInstance.sid}`);
    console.log(`   Status: ${messageInstance.status}`);

    return {
      success: true,
      sid: messageInstance.sid,
      status: messageInstance.status,
      to: messageInstance.to,
      from: messageInstance.from,
      body: messageInstance.body,
    };
  } catch (error) {
    console.error('❌ Twilio SMS Error:', error.message);
    console.error('   Full Error:', error);

    // Provide helpful error information
    if (error.message.includes('21211')) {
      console.error('   💡 Error 21211: Invalid "to" phone number format. Must be +[country_code][number]');
    } else if (error.message.includes('21401')) {
      console.error('   💡 Error 21401: "From" number is not valid or not owned by account');
    } else if (error.message.includes('20003')) {
      console.error('   💡 Error 20003: Invalid account credentials');
    }

    throw error;
  }
}

/**
 * Test SMS sending (for debugging)
 */
export async function testSms() {
  const testNumber = process.env.EMERGENCY_PHONE;
  if (!testNumber) {
    throw new Error('EMERGENCY_PHONE not set');
  }

  return sendSms({
    to: testNumber,
    body: `🧪 TEST SMS from IoT Accident Detection System - ${new Date().toISOString()}`,
  });
}
