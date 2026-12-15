import { AlertTriangle, Camera, Cpu, Terminal, Wifi, X } from 'lucide-react';

interface SetupGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SetupGuideModal({ isOpen, onClose }: SetupGuideModalProps) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="setup-guide-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B2545]/50 p-4 backdrop-blur-[1px]"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 id="setup-guide-title" className="text-base font-bold text-[#0B2545]">
              CareCue Hardware & Local Setup Guide
            </h2>
            <p className="text-xs text-slate-500">
              Team ASTRA · RMD Engineering College · Track 03
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close setup guide"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-6 text-xs leading-relaxed text-[#0B2545]">
          <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#E0A100]" />
            <div className="space-y-1">
              <p className="font-semibold">Run on http://localhost for Live Hardware</p>
              <p>
                CareCue must run locally on <span className="font-mono font-semibold">http://localhost:3000</span> via{' '}
                <span className="font-mono font-semibold">npm run dev</span> for live ESP32-CAM and Arduino Uno hardware. Browsers block an{' '}
                <span className="font-mono">https://</span> page from loading an{' '}
                <span className="font-mono">http://</span> ESP32-CAM stream, and the Web Serial connection to the Arduino Uno may not work inside the AI Studio preview frame.
              </p>
            </div>
          </div>

          <div className="space-y-2 rounded-xl border border-slate-200 bg-[#F5F8FA] p-4">
            <div className="flex items-center gap-2 font-semibold text-[#0B2545]">
              <Camera className="h-4 w-4 text-[#13A89E]" />
              <span>1. Finding the ESP32-CAM IP Address</span>
            </div>
            <p className="text-slate-700">
              Connect the ESP32-CAM to your laptop or power supply and open the Arduino Serial Monitor to read the printed IP address (for example, <span className="font-mono">192.168.43.120</span>). Enter only the IP address in Setup / Devices and click <strong>Connect</strong>.
            </p>
            <div className="flex items-center gap-2 text-slate-600 pt-1">
              <Wifi className="h-3.5 w-3.5 text-[#13A89E]" />
              <span>Phone hotspot, laptop, and ESP32-CAM must be on the same Wi-Fi.</span>
            </div>
          </div>

          <div className="space-y-2 rounded-xl border border-slate-200 bg-[#F5F8FA] p-4">
            <div className="flex items-center gap-2 font-semibold text-[#0B2545]">
              <Cpu className="h-4 w-4 text-[#13A89E]" />
              <span>2. Connecting Arduino Uno + MPU6050 (USB Web Serial)</span>
            </div>
            <p className="text-slate-700">
              Use Google Chrome or Microsoft Edge on desktop. Close the Arduino IDE Serial Monitor first so the USB port is not busy, then click <strong>Connect MPU6050 (USB)</strong> at <span className="font-mono">115200</span> baud.
            </p>
            <pre className="overflow-x-auto rounded-lg bg-[#0B2545] p-3 font-mono text-[11px] text-slate-100">
              {`// Expected JSON line every 100 ms at 115200 baud:\n{"state":"still","motion":0.012}\n// state must be "still", "restless", or "jerky"`}
            </pre>
          </div>

          <div className="space-y-2 rounded-xl border border-slate-200 bg-[#F5F8FA] p-4">
            <div className="flex items-center gap-2 font-semibold text-[#0B2545]">
              <Terminal className="h-4 w-4 text-[#13A89E]" />
              <span>3. Running Locally</span>
            </div>
            <pre className="overflow-x-auto rounded-lg bg-[#0B2545] p-3 font-mono text-[11px] text-slate-100">
              {`npm install\nnpm run dev\n# Open http://localhost:3000 in Chrome or Edge`}
            </pre>
          </div>
        </div>

        <div className="flex justify-end border-t border-slate-200 px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#0B2545] px-4 py-2 text-xs font-semibold text-white hover:bg-[#143763]"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
