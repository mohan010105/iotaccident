# IoT Accident Detection System
A production-ready backend and dashboard for real-time accident detection using ESP32 sensors, AI-powered analysis with Gemini, and emergency SMS alerts via Twilio.

## Features
- **Real-time Sensor Data Processing:** Receives and validates data from ESP32 + MPU6050 + GPS
- **AI-Powered Accident Analysis:** Uses Google's Gemini model to intelligently analyze sensor readings
- **Emergency SMS Alerts:** Automatic Twilio SMS notifications for medium/high severity accidents
- **Beautiful Dashboard:** Real-time monitoring interface with sensor displays, GPS maps, and AI analysis
- **Complete History:** Track all sensor readings and AI decisions
- **Manual Alerts:** Trigger emergency SMS messages manually

## Tech Stack
### Backend
- Node.js + Express.js
- TypeScript
- Google Gemini API
- Twilio SMS API
- In-memory storage (production: PostgreSQL via Drizzle ORM)
### Frontend
- React + TypeScript
- TanStack Query for data fetching
- Shadcn UI components
- Tailwind CSS
- Wouter for routing

## Quick Start Guide
### Running the Application
1.  **Clone or open this project in Replit**
    
    The project is already set up and ready to run!
2.  **Install dependencies (if needed)**
    ```bash
    npm install
    ```
3.  **Configure environment variables (see Environment Variables section below)**
    - Set your `API_KEY` in Replit Secrets for the Google AI SDK.
    - Connect Twilio integration via Replit Connectors
    - (Optional) Set `EMERGENCY_CONTACT_PHONE` for SMS alerts
4.  **Start the application**
    ```bash
    npm run dev
    ```
    The server will start on port 5000. You can access:
    -   **Dashboard:** `https://your-replit-app.replit.app` (or your custom domain)
    -   **API Endpoint:** `https://your-replit-app.replit.app/api/sensor`
5.  **View the dashboard**
    - Click the webview icon in Replit or open the provided URL
    - You'll see the monitoring dashboard with empty state initially
    - Send sensor data from ESP32 to populate the dashboard

### Prerequisites
-   Node.js 20+ (pre-installed on Replit)
-   Google AI API key with available quota ([Get one here](https://aistudio.google.com/app/apikey))
-   Twilio account with SMS capability ([Setup guide](https://www.twilio.com/docs/sms/quickstart/node))
-   ESP32 development board + MPU6050 sensor + GPS module (for hardware integration)

### Environment Variables
The following environment variables are required:
```
# Google AI API Key (required)
API_KEY=...

# Twilio Configuration (handled by Replit connector)
# - Account SID
# - API Key
# - API Secret
# - Phone Number

# Emergency Contact (optional but recommended)
EMERGENCY_CONTACT_PHONE=+1234567890
```
**Important:** Set `EMERGENCY_CONTACT_PHONE` to receive SMS alerts. This should be a phone number different from your Twilio sending number (E.164 format: `+1234567890`).

### Installation
1.  Clone the repository
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Set up environment variables (see above)
4.  Start the development server:
    ```bash
    npm run dev
    ```
The application will be available at `http://localhost:5000`

## API Endpoints
### `POST /api/sensor`
Receives sensor data from ESP32, analyzes with AI, stores results, and triggers alerts if needed.

**Request Body:**
```json
{
  "ax": 0.5,
  "ay": -2.3,
  "az": 9.8,
  "gx": 0.1,
  "gy": 0.2,
  "gz": 0.3,
  "vibration": 1.5,
  "gps_lat": 37.7749,
  "gps_lng": -122.4194,
  "timestamp": "2025-01-13 14:30:45"
}
```
**Response:**
```json
{
  "success": true,
  "data": {
    "id": "...",
    "ax": 0.5,
    "ay": -2.3,
    "az": 9.8,
    "gx": 0.1,
    "gy": 0.2,
    "gz": 0.3,
    "vibration": 1.5,
    "latitude": 37.7749,
    "longitude": -122.4194,
    "timestamp": "2025-01-13 14:30:45",
    "accidentDetected": false,
    "severity": "none",
    "aiResult": {
      "accident_detected": false,
      "severity": "none",
      "confidence": "95%",
      "reason": "Normal driving conditions detected",
      "location": { "lat": 37.7749, "lng": -122.4194 },
      "action_required": "none"
    }
  }
}
```

### `GET /api/history`
Returns all stored sensor readings and AI analysis results, sorted by most recent first.

**Response:**
```json
[
  {
    "id": "...",
    "ax": 0.5,
    "ay": -2.3,
    "az": 9.8,
    "accidentDetected": false,
    "severity": "none",
    "aiResult": { "...": "..." },
    "createdAt": "2025-01-13T14:30:45.000Z"
  }
]
```

### `POST /api/alert`
Manually trigger an emergency SMS alert.

**Request Body:**
```json
{
  "message": "Emergency assistance needed at current location",
  "phoneNumber": "+1234567890" 
}
```
**Response:**
```json
{
  "success": true,
  "message": "Emergency SMS sent successfully"
}
```

## Hardware Setup - ESP32 Integration
### Required Components
-   ESP32 Development Board (e.g., ESP32-WROOM-32)
-   MPU6050 6-Axis Accelerometer & Gyroscope
-   GPS Module (e.g., NEO-6M or NEO-7M)
-   Vibration Sensor (e.g., SW-420 or piezo sensor)
-   Breadboard and jumper wires
-   Power supply (USB or battery)

### Wiring Diagram
#### MPU6050 Connection
| MPU6050 | → | ESP32             |
| :------ | :-: | :---------------- |
| VCC     | → | 3.3V              |
| GND     | → | GND               |
| SCL     | → | GPIO 22 (I2C Clock) |
| SDA     | → | GPIO 21 (I2C Data)  |

#### GPS Module Connection
| GPS Module | → | ESP32         |
| :--------- | :-: | :------------ |
| VCC        | → | 5V            |
| GND        | → | GND           |
| TX         | → | GPIO 16 (RX2) |
| RX         | → | GPIO 17 (TX2) |

#### Vibration Sensor Connection
| SW-420 | → | ESP32              |
| :----- | :-: | :----------------- |
| VCC    | → | 3.3V               |
| GND    | → | GND                |
| DO     | → | GPIO 34 (Analog Input) |

### Arduino Code for ESP32
#### Step 1: Install Required Libraries
In Arduino IDE, install these libraries via Library Manager:
-   `Adafruit MPU6050`
-   `Adafruit Unified Sensor`
-   `TinyGPS++`
-   `ArduinoJson`

#### Step 2: Complete ESP32 Code
```cpp
#include <WiFi.h>
#include <HTTPClient.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_Sensor.h>
#include <TinyGPS++.h>
#include <ArduinoJson.h>
#include <Wire.h>

// WiFi credentials
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// Server URL (replace with your Replit app URL)
const char* serverUrl = "https://your-replit-app.replit.app/api/sensor";

// Hardware objects
Adafruit_MPU6050 mpu;
TinyGPSPlus gps;
HardwareSerial GPS_Serial(2);  // Use UART2 (GPIO 16/17)

// Vibration sensor pin
const int vibrationPin = 34;

// Data sending interval (milliseconds)
const unsigned long sendInterval = 5000;  // Send every 5 seconds
unsigned long lastSendTime = 0;

void setup() {
  Serial.begin(115200);
  
  // Initialize vibration sensor
  pinMode(vibrationPin, INPUT);
  
  // Connect to WiFi
  Serial.println("Connecting to WiFi...");
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nWiFi connected!");
  Serial.print("IP address: ");
  Serial.println(WiFi.localIP());
  
  // Initialize MPU6050
  if (!mpu.begin()) {
    Serial.println("Failed to find MPU6050 chip");
    while (1) {
      delay(10);
    }
  }
  Serial.println("MPU6050 initialized!");
  
  // Configure MPU6050 sensitivity
  mpu.setAccelerometerRange(MPU6050_RANGE_16_G);
  mpu.setGyroRange(MPU6050_RANGE_250_DEG);
  mpu.setFilterBandwidth(MPU6050_BAND_21_HZ);
  
  // Initialize GPS
  GPS_Serial.begin(9600, SERIAL_8N1, 16, 17);
  Serial.println("GPS initialized!");
  
  delay(100);
}

void loop() {
  // Read GPS data
  while (GPS_Serial.available() > 0) {
    gps.encode(GPS_Serial.read());
  }
  
  // Send data at specified interval
  if (millis() - lastSendTime >= sendInterval) {
    sendSensorData();
    lastSendTime = millis();
  }
}

void sendSensorData() {
  // Check WiFi connection
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("WiFi disconnected! Reconnecting...");
    WiFi.begin(ssid, password);
    return;
  }
  
  // Read MPU6050 data
  sensors_event_t a, g, temp;
  mpu.getEvent(&a, &g, &temp);
  
  // Read vibration sensor (analog value)
  int vibrationRaw = analogRead(vibrationPin);
  float vibration = map(vibrationRaw, 0, 4095, 0, 100) / 10.0;  // Convert to 0-10 scale
  
  // Get GPS coordinates
  float latitude = 0.0;
  float longitude = 0.0;
  
  if (gps.location.isValid()) {
    latitude = gps.location.lat();
    longitude = gps.location.lng();
  } else {
    // Use default location if GPS not ready
    latitude = 37.7749;   // San Francisco (example)
    longitude = -122.4194;
  }
  
  // Get current timestamp
  String timestamp = getTimestamp();
  
  // Create JSON payload
  StaticJsonDocument<512> doc;
  doc["ax"] = a.acceleration.x;
  doc["ay"] = a.acceleration.y;
  doc["az"] = a.acceleration.z;
  doc["gx"] = g.gyro.x;
  doc["gy"] = g.gyro.y;
  doc["gz"] = g.gyro.z;
  doc["vibration"] = vibration;
  doc["gps_lat"] = latitude;
  doc["gps_lng"] = longitude;
  doc["timestamp"] = timestamp;
  
  String jsonPayload;
  serializeJson(doc, jsonPayload);
  
  // Send HTTP POST request
  HTTPClient http;
  http.begin(serverUrl);
  http.addHeader("Content-Type", "application/json");
  
  Serial.println("Sending sensor data:");
  Serial.println(jsonPayload);
  
  int httpResponseCode = http.POST(jsonPayload);
  
  if (httpResponseCode > 0) {
    String response = http.getString();
    Serial.print("HTTP Response code: ");
    Serial.println(httpResponseCode);
    Serial.print("Response: ");
    Serial.println(response);
  } else {
    Serial.print("Error on sending POST: ");
    Serial.println(httpResponseCode);
  }
  
  http.end();
}

String getTimestamp() {
  // If GPS has valid time, use it
  if (gps.time.isValid() && gps.date.isValid()) {
    char buffer[20];
    sprintf(buffer, "%04d-%02d-%02d %02d:%02d:%02d",
            gps.date.year(), gps.date.month(), gps.date.day(),
            gps.time.hour(), gps.time.minute(), gps.time.second());
    return String(buffer);
  }
  
  // Otherwise, return a timestamp based on millis()
  unsigned long ms = millis();
  unsigned long seconds = ms / 1000;
  unsigned long minutes = seconds / 60;
  unsigned long hours = minutes / 60;
  
  char buffer[20];
  sprintf(buffer, "2025-01-13 %02lu:%02lu:%02lu", hours % 24, minutes % 60, seconds % 60);
  return String(buffer);
}
```"# iotaccident" 
