export function CollageGrid() {
  return (
    <div
      className="relative mx-auto grid max-w-[560px] grid-cols-12 gap-3.5 py-4 select-none"
      aria-label="CareCue system collage preview"
    >
      {/* Tile 1: Dashboard Mockup (top-left wide) */}
      <div className="col-span-7 -rotate-2 rounded-xl border border-slate-200 bg-white p-3.5 transition-transform duration-200 hover:-translate-y-1 hover:rotate-0">
        <div className="flex items-center justify-between text-[11px] font-semibold text-[#0B2545]">
          <span>Bed 04 · Live Fusion</span>
          <span className="font-mono text-[#13A89E]">78 / 100</span>
        </div>
        <div className="mt-2.5 space-y-2">
          <div>
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>Face tension</span>
              <span className="font-mono">74</span>
            </div>
            <div className="mt-1 h-1.5 w-full rounded-full bg-slate-100">
              <div className="h-full w-[74%] rounded-full bg-[#13A89E]" />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>Arm movement</span>
              <span className="font-mono">68</span>
            </div>
            <div className="mt-1 h-1.5 w-full rounded-full bg-slate-100">
              <div className="h-full w-[68%] rounded-full bg-[#E0A100]" />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>Vocal sound</span>
              <span className="font-mono">24</span>
            </div>
            <div className="mt-1 h-1.5 w-full rounded-full bg-slate-100">
              <div className="h-full w-[24%] rounded-full bg-[#0B2545]" />
            </div>
          </div>
        </div>
      </div>

      {/* Tile 2: Face-landmark illustration (top-right, clear photo slot) */}
      <div className="col-span-5 rotate-2 translate-y-2 rounded-xl border border-slate-200 bg-[#0B2545] p-3 text-white transition-transform duration-200 hover:-translate-y-1 hover:rotate-0">
        <div className="flex items-center justify-between text-[10px] text-slate-300">
          <span>Face Landmarks</span>
          <span className="font-mono text-[#13A89E]">10 FPS</span>
        </div>
        <div className="mt-2 flex items-center justify-center rounded-lg border border-dashed border-[#13A89E]/50 bg-[#10325C] py-3">
          <svg viewBox="0 0 96 76" className="h-16 w-20" aria-hidden="true">
            <rect
              x="16"
              y="6"
              width="64"
              height="64"
              rx="6"
              fill="none"
              stroke="#13A89E"
              strokeWidth="1.8"
              strokeDasharray="4 2"
            />
            <ellipse cx="48" cy="38" rx="18" ry="23" fill="none" stroke="#334155" strokeWidth="1.2" />
            {/* Brow dots */}
            <circle cx="38" cy="27" r="1.8" fill="#5EEAD4" />
            <circle cx="43" cy="26" r="1.8" fill="#5EEAD4" />
            <circle cx="53" cy="26" r="1.8" fill="#5EEAD4" />
            <circle cx="58" cy="27" r="1.8" fill="#5EEAD4" />
            {/* Eye dots */}
            <circle cx="39" cy="34" r="1.8" fill="#13A89E" />
            <circle cx="57" cy="34" r="1.8" fill="#13A89E" />
            {/* Mouth dots */}
            <circle cx="42" cy="50" r="1.6" fill="#2DD4BF" />
            <circle cx="48" cy="51" r="1.6" fill="#2DD4BF" />
            <circle cx="54" cy="50" r="1.6" fill="#2DD4BF" />
          </svg>
        </div>
        <p className="mt-1.5 text-center text-[9px] text-slate-300">
          Photo slot · Replace with bedside demo frame
        </p>
      </div>

      {/* Tile 3: Movement waveform (middle-left) */}
      <div className="col-span-5 -rotate-1 -translate-y-1 rounded-xl border border-slate-200 bg-white p-3 transition-transform duration-200 hover:-translate-y-2 hover:rotate-0">
        <div className="flex items-center justify-between text-[10px]">
          <span className="font-semibold text-[#0B2545]">MPU6050 Motion</span>
          <span className="font-mono text-[#E0A100]">RESTLESS</span>
        </div>
        <svg viewBox="0 0 180 56" className="mt-2 h-12 w-full" aria-hidden="true">
          <line x1="0" y1="36" x2="180" y2="36" stroke="#E0A100" strokeDasharray="3 3" strokeWidth="1" />
          <line x1="0" y1="16" x2="180" y2="16" stroke="#D64545" strokeDasharray="3 3" strokeWidth="1" />
          <path
            d="M0 44 L18 43 L30 40 L42 42 L56 26 L68 38 L82 19 L96 34 L110 22 L124 39 L138 28 L156 41 L180 39"
            fill="none"
            stroke="#13A89E"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <p className="text-[10px] font-mono text-slate-500">0.084 g · 115200 baud</p>
      </div>

      {/* Tile 4: Phone showing an SMS alert (middle-right overlapping) */}
      <div className="col-span-7 rotate-1 rounded-xl border border-slate-200 bg-[#0B2545] p-3 text-white transition-transform duration-200 hover:-translate-y-1 hover:rotate-0">
        <div className="flex items-center justify-between text-[10px] text-slate-300">
          <span>Caregiver SMS Alert</span>
          <span className="rounded bg-[#D64545] px-1.5 py-0.5 text-[9px] font-bold text-white">
            EMERGENCY
          </span>
        </div>
        <div className="mt-2 rounded-lg bg-white p-2.5 text-[11px] leading-snug text-[#0B2545]">
          CareCue EMERGENCY · Bed 04 · grimace + restless arm · confidence 82%. Please check on the
          patient. <span className="text-slate-500">(Assistive alert, not a diagnosis.)</span>
        </div>
      </div>

      {/* Tile 5: Sensor kit illustration (bottom-left, clear photo slot) */}
      <div className="col-span-7 rotate-1 rounded-xl border border-slate-200 bg-white p-3 transition-transform duration-200 hover:-translate-y-1 hover:rotate-0">
        <div className="flex items-center justify-between text-[10px] font-semibold text-[#0B2545]">
          <span>Bedside Sensor Kit</span>
          <span className="text-slate-400">Photo slot · Hardware kit</span>
        </div>
        <div className="mt-2 grid grid-cols-3 gap-2 text-center text-[10px]">
          <div className="rounded-lg border border-dashed border-slate-300 bg-[#F5F8FA] p-2">
            <svg viewBox="0 0 36 28" className="mx-auto h-6 w-8 text-[#0B2545]" aria-hidden="true">
              <rect x="4" y="4" width="28" height="20" rx="3" fill="none" stroke="currentColor" strokeWidth="1.6" />
              <circle cx="18" cy="14" r="5" fill="none" stroke="#13A89E" strokeWidth="1.6" />
            </svg>
            <p className="mt-1 font-medium text-[#0B2545]">ESP32-CAM</p>
          </div>
          <div className="rounded-lg border border-dashed border-slate-300 bg-[#F5F8FA] p-2">
            <svg viewBox="0 0 36 28" className="mx-auto h-6 w-8 text-[#0B2545]" aria-hidden="true">
              <rect x="6" y="6" width="24" height="16" rx="2" fill="none" stroke="currentColor" strokeWidth="1.6" />
              <path d="M12 14h12M18 10v8" stroke="#13A89E" strokeWidth="1.6" />
            </svg>
            <p className="mt-1 font-medium text-[#0B2545]">MPU6050</p>
          </div>
          <div className="rounded-lg border border-dashed border-slate-300 bg-[#F5F8FA] p-2">
            <svg viewBox="0 0 36 28" className="mx-auto h-6 w-8 text-[#0B2545]" aria-hidden="true">
              <rect x="14" y="4" width="8" height="12" rx="4" fill="none" stroke="#13A89E" strokeWidth="1.6" />
              <path d="M10 13a8 8 0 0 0 16 0M18 21v4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
            <p className="mt-1 font-medium text-[#0B2545]">Local Mic</p>
          </div>
        </div>
      </div>

      {/* Tile 6: Calm / Mild / Emergency Status Chip Tile (bottom-right) */}
      <div className="col-span-5 -rotate-2 rounded-xl border border-slate-200 bg-white p-3 transition-transform duration-200 hover:-translate-y-1 hover:rotate-0">
        <p className="text-[10px] font-semibold text-slate-500">Alert Levels</p>
        <div className="mt-2 space-y-1.5 text-[11px] font-bold">
          <div className="flex items-center justify-between rounded-md bg-[#2E9E5B]/12 px-2.5 py-1 text-[#2E9E5B]">
            <span>CALM</span>
            <span className="font-mono text-[10px]">0 cues</span>
          </div>
          <div className="flex items-center justify-between rounded-md bg-[#E0A100]/15 px-2.5 py-1 text-[#9a6d00]">
            <span>MILD</span>
            <span className="font-mono text-[10px]">1 cue</span>
          </div>
          <div className="flex items-center justify-between rounded-md bg-[#D64545]/12 px-2.5 py-1 text-[#D64545]">
            <span>EMERGENCY</span>
            <span className="font-mono text-[10px]">2+ cues</span>
          </div>
        </div>
      </div>
    </div>
  );
}
