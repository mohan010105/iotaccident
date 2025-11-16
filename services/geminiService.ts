import { GoogleGenAI, Type } from "@google/genai";
import { SensorData, AiResult } from '../types';

// Get API key from environment
const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

if (!apiKey) {
  console.error('❌ VITE_GEMINI_API_KEY is not set in environment variables');
}

const ai = new GoogleGenAI({ apiKey: apiKey || '' });

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    accident_detected: { type: Type.BOOLEAN },
    severity: { type: Type.STRING, description: "must be one of 'none', 'low', 'medium', 'high'" },
    confidence: { type: Type.STRING, description: "e.g., '95%'" },
    reason: { type: Type.STRING },
    location: {
      type: Type.OBJECT,
      properties: {
        lat: { type: Type.NUMBER },
        lng: { type: Type.NUMBER },
      },
      required: ['lat', 'lng'],
    },
    action_required: { type: Type.STRING, description: "must be one of 'none', 'alert_driver', 'send_sms', 'emergency_call'" },
  },
  required: ['accident_detected', 'severity', 'confidence', 'reason', 'location', 'action_required'],
};

export const analyzeSensorData = async (data: SensorData): Promise<AiResult> => {
  const systemPrompt = `You are an AI engine for real-time accident detection using IoT sensor data.
Analyze accelerometer, gyroscope, vibration, speed, and optional GPS values to determine
whether an accident has occurred. Your response MUST be a valid JSON object matching the provided schema.

The 'severity' field must be one of: 'none', 'low', 'medium', 'high'.
The 'action_required' field must be one of: 'none', 'alert_driver', 'send_sms', 'emergency_call'.

Rules:
- High absolute values for acceleration (ax, ay) combined with high gyroscope values (gx, gy, gz) and high vibration suggest a high probability of an accident.
- A sudden drop in speed to zero is a strong indicator of a crash.
- If accident probability is high, set accident_detected = true.`;

  const userPrompt = `Analyze this sensor data for a potential vehicle accident: ${JSON.stringify(data, null, 2)}`;

  try {
    if (!apiKey) {
      throw new Error('VITE_GEMINI_API_KEY not configured');
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.1,
      },
    });

    const jsonString = response.text.trim();
    if (!jsonString) {
      throw new Error('Invalid or empty response from Gemini API');
    }

    const result = JSON.parse(jsonString) as AiResult;
    
    return result;

  } catch (error) {
    console.error("❌ Error calling Gemini API:", error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    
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
