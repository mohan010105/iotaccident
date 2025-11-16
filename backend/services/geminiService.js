import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/**
 * Analyzes sensor data using Google Gemini AI
 * Returns structured JSON with accident detection result
 */
export async function analyzeSensorData(sensorData) {
  try {
    // Validate API key
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY is not set in environment variables');
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const systemPrompt = `You are an AI engine for real-time accident detection using IoT sensor data.
Analyze accelerometer (ax, ay, az), gyroscope (gx, gy, gz), sound level, and GPS values to determine 
whether a vehicle accident has occurred.

RULES FOR ACCIDENT DETECTION:
1. High acceleration values (|ax| > 15 or |ay| > 15) combined with gyroscope readings indicate sudden movement
2. High sound levels (> 90dB) combined with motion indicate impact
3. Unusual gyroscope values (|gx| > 3 or |gy| > 3) indicate vehicle rotation (rollover)
4. Return ONLY valid JSON - no markdown, no extra text

RESPONSE MUST BE VALID JSON matching this exact schema:
{
  "accident_detected": true or false (BOOLEAN, not string),
  "severity": "none" or "low" or "medium" or "high" (STRING),
  "confidence": "XX%" (STRING with percentage),
  "reason": "Brief explanation" (STRING),
  "location": {
    "lat": number,
    "lng": number
  },
  "action_required": "none" or "alert_driver" or "send_sms" or "emergency_call" (STRING)
}`;

    const userPrompt = `Analyze this sensor data and respond ONLY with valid JSON (no markdown, no extra text):
${JSON.stringify(sensorData, null, 2)}`;

    const response = await model.generateContent({
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: systemPrompt + '\n\n' + userPrompt,
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.1,
        topP: 0.9,
        topK: 40,
      },
    });

    const responseText = response.response.text().trim();
    console.log('📥 Raw Gemini Response:', responseText);

    // Parse JSON - handle potential markdown formatting
    let jsonString = responseText;
    if (responseText.includes('```json')) {
      jsonString = responseText
        .split('```json')[1]
        .split('```')[0]
        .trim();
    } else if (responseText.includes('```')) {
      jsonString = responseText
        .split('```')[1]
        .split('```')[0]
        .trim();
    }

    const aiResult = JSON.parse(jsonString);

    // Validate response structure
    if (typeof aiResult.accident_detected !== 'boolean') {
      throw new Error(`accident_detected must be boolean, got: ${typeof aiResult.accident_detected}`);
    }

    return aiResult;
  } catch (error) {
    console.error('❌ Gemini AI Error:', error);

    // Return safe default response
    return {
      accident_detected: false,
      severity: 'none',
      confidence: '0%',
      reason: `AI analysis error: ${error.message}`,
      location: {
        lat: sensorData.latitude || 0,
        lng: sensorData.longitude || 0,
      },
      action_required: 'none',
    };
  }
}
