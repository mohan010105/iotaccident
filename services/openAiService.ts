import OpenAI from 'openai';
import { SensorData, AiResult } from '../types';

// The README specifies using OPENAI_API_KEY.
// It's assumed this is set in the environment (e.g., via Replit Secrets).
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  dangerouslyAllowBrowser: true, // Required for client-side API calls
});

export const analyzeSensorData = async (data: SensorData): Promise<AiResult> => {
  const systemPrompt = `You are an AI engine for real-time accident detection using IoT sensor data.
Analyze accelerometer, gyroscope, vibration, speed, and optional GPS values to determine
whether an accident has occurred. Your response MUST be a valid JSON object matching this schema:
{
  "accident_detected": boolean,
  "severity": "'none' | 'low' | 'medium' | 'high'",
  "confidence": "string (e.g., '95%')",
  "reason": "string",
  "location": {"lat": number, "lng": number},
  "action_required": "'none' | 'alert_driver' | 'send_sms' | 'emergency_call'"
}
Rules:
- High absolute values for acceleration (ax, ay) combined with high gyroscope values (gx, gy, gz) and high vibration suggest a high probability of an accident.
- A sudden drop in speed to zero is a strong indicator of a crash.
- If accident probability is high, set accident_detected = true.
- Do NOT output anything other than the JSON object.`;

  const userPrompt = `Analyze this sensor data for a potential vehicle accident: ${JSON.stringify(data, null, 2)}`;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o', // Using a modern and capable model as per the README's intent
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.1,
    });

    const jsonString = response.choices[0]?.message?.content;
    if (!jsonString) {
      throw new Error('Invalid or empty response from OpenAI API');
    }

    return JSON.parse(jsonString) as AiResult;

  } catch (error) {
    console.error("Error calling OpenAI API:", error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    // Return a default "error" state to be displayed in the UI
    return {
      accident_detected: false,
      severity: 'none',
      confidence: '0%',
      reason: `AI analysis failed. ${errorMessage}`,
      location: { lat: data.gps_lat, lng: data.gps_lng },
      action_required: 'none',
    };
  }
};
