/*
 * test-send-alert.js
 * Sends a test high-accident alert to the running backend at /api/alert.
 * Does NOT modify backend code.
 * Usage:
 *   node test-send-alert.js [backendUrl]
 * Environment:
 *   If not passing backendUrl, script reads BACKEND_URL or uses http://localhost:5000
 */

const fetch = require('node-fetch');

(async () => {
  try {
    const argUrl = process.argv[2];
    const backendUrl = argUrl || process.env.BACKEND_URL || process.env.VITE_BACKEND_URL || 'http://localhost:5000';
    const endpoint = `${backendUrl.replace(/\/$/, '')}/api/alert`;

    const payload = {
      severity: 'high',
      lat: 13.0827,
      lng: 80.2707,
      timestamp: new Date().toISOString(),
      // optional customMessage field can be used by backend
      customMessage: 'Test alert: simulated high-severity crash for verification.'
    };

    console.log('Posting test alert to:', endpoint);
    console.log('Payload:', JSON.stringify(payload, null, 2));

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const body = await res.text();
    let parsed;
    try { parsed = JSON.parse(body); } catch (e) { parsed = { raw: body } }

    console.log('HTTP', res.status, res.statusText);
    console.log('Response:', parsed);

    if (res.ok && parsed.messageId) {
      console.log('\n✔ Message sent via backend. Message SID:', parsed.messageId);
      console.log('Run verify-sms.js with that SID to check Twilio status:');
      console.log(`  node verify-sms.js ${parsed.messageId}`);
    } else if (res.ok && parsed.smsResult && parsed.smsResult.sid) {
      console.log('\n✔ Message sent via backend. Message SID:', parsed.smsResult.sid);
      console.log('Run verify-sms.js with that SID to check Twilio status:');
      console.log(`  node verify-sms.js ${parsed.smsResult.sid}`);
    } else {
      console.log('\n✖ Backend responded but did not return a message SID. Inspect backend logs.');
    }

  } catch (err) {
    console.error('Error sending test alert:', err.message || err);
    process.exit(1);
  }
})();
