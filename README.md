# CareCue — Smart Assistive Patient Monitoring Dashboard

**Listening for what patients can't say**  
Team ASTRA · RMD Engineering College · Track 03: Health for Those Who Can't Speak Up

CareCue is an assistive bedside monitoring dashboard designed to help caregivers notice observable facial tension, movement, and vocal sound cues for non-verbal patients (stroke, dementia, non-verbal autism, ICU).  
**Important:** CareCue assists caregivers and never diagnoses medical conditions.

---

## Environment Variables

Configure these variables in your environment (never commit real credentials):

```bash
# Required for automated SMS alerts on URGENT events
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_FROM_NUMBER=+15551234567

# Optional: enables plain-language sentence rewriting of numeric cue summaries
GEMINI_API_KEY=your_gemini_api_key
```

If Twilio credentials are not set, CareCue continues full local monitoring, plays the on-screen and audio alert, and offers one-tap **Open WhatsApp** and **Open SMS** fallback links.

---

## Running Locally

Because browsers restrict `https://` pages from loading `http://` LAN streams (such as ESP32-CAM) and Web Serial requires a top-level secure or `localhost` context, run CareCue locally on `http://localhost:3000`:

```bash
npm install
npm run dev
```

For production builds:

```bash
npm run build
NODE_ENV=production npm start
```

---

## Hardware Data Formats

- **ESP32-CAM**: Streams MJPEG over HTTP on the same Wi-Fi / phone hotspot (`http://<ESP32_IP>:81/stream`).
- **Arduino Uno + MPU6050 (USB Web Serial at `115200` baud)**: Sends one newline-terminated JSON object every `100 ms`:
  ```json
  {"state":"still","motion":0.012}
  ```
  where `state` is `"still"`, `"restless"`, or `"jerky"` and `motion` is a float.
- **Microphone**: Processed locally via Web Audio `AnalyserNode` (never recorded or uploaded).
