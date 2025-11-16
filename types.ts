
export interface SensorData {
  ax: number;
  ay: number;
  az: number;
  gx: number;
  gy: number;
  gz: number;
  vibration: number;
  gps_lat: number;
  gps_lng: number;
  speed: number;
  timestamp: string;
}

export type Severity = "none" | "low" | "medium" | "high";

export interface AiResult {
  accident_detected: boolean;
  severity: Severity;
  confidence: string;
  reason: string;
  location: {
    lat: number;
    lng: number;
  };
  action_required: "none" | "alert_driver" | "send_sms" | "emergency_call";
}

export interface EventLog extends SensorData {
  id: string;
  ai_result: AiResult;
}