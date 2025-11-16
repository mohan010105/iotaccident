/*
 * verify-sms.js
 * Queries Twilio for a message SID and prints delivery status.
 * Usage:
 *   node verify-sms.js <MESSAGE_SID>
 * Environment variables required:
 *   TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN
 * Note: This script only reads message status via Twilio REST API; it does not change backend.
 */

const sid = process.argv[2];
if (!sid) {
  console.error('Usage: node verify-sms.js <MESSAGE_SID>');
  process.exit(1);
}

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;

if (!accountSid || !authToken) {
  console.error('TWILIO_ACCOUNT_SID or TWILIO_AUTH_TOKEN not found in environment. Export them before running.');
  process.exit(1);
}

const twilio = require('twilio')(accountSid, authToken);

(async () => {
  try {
    console.log('Fetching message status for SID:', sid);
    const message = await twilio.messages(sid).fetch();

    console.log('\nMessage details:');
    console.log('SID:', message.sid);
    console.log('To:', message.to);
    console.log('From:', message.from);
    console.log('Status:', message.status); // e.g., queued, sending, sent, delivered, undelivered, failed
    console.log('Error Code:', message.errorCode);
    console.log('Error Message:', message.errorMessage);
    console.log('Date Sent:', message.dateSent);

    // If you want to inspect delivery receipts, you can fetch message feedback or delivery events via Twilio console / logs.

  } catch (err) {
    console.error('Failed to fetch message:', err.message || err);
    process.exit(1);
  }
})();
