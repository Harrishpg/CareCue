import { ArrowRight, CheckCircle2, Circle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCareCue } from '../../context/CareCueContext';
import { FacePreview } from './FacePreview';
import { MotionPreview } from './MotionPreview';

export function DevicePreview() {
  const navigate = useNavigate();
  const { camera, face, motion, updateDemo } = useCareCue();

  const cameraConnected = camera.cameraState.status === 'connected';
  const faceDetected = face.faceDetected;
  const motionConnected = motion.status === 'connected';
  const receivingMotion = motion.receivingData;

  const allReady = cameraConnected && faceDetected && motionConnected && receivingMotion;

  const checklist = [
    { label: 'Camera connected', ok: cameraConnected },
    { label: 'Face detected', ok: faceDetected },
    { label: 'Movement sensor connected', ok: motionConnected },
    { label: 'Receiving movement data', ok: receivingMotion },
  ];

  const handleSkipDemo = () => {
    updateDemo({ enabled: true });
    navigate('/app/dashboard');
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[#0B2545]">Device Preview &amp; Pre-Check</h1>
        <p className="mt-0.5 text-xs text-slate-600">
          Verify your ESP32-CAM and Arduino MPU6050 before starting live monitoring, or skip into Demo Mode.
        </p>
      </div>

      {/* Two Cards Side by Side */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 items-stretch">
        <FacePreview />
        <MotionPreview />
      </div>

      {/* Checklist + Continue / Skip */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2.5">
            <h2 className="text-sm font-semibold text-[#0B2545]">Pre-Monitoring Checklist</h2>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
              {checklist.map((item) => (
                <div key={item.label} className="flex items-center gap-2 text-xs">
                  {item.ok ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2E9E5B]" />
                  ) : (
                    <Circle className="h-4 w-4 shrink-0 text-slate-300" />
                  )}
                  <span className={item.ok ? 'font-semibold text-[#0B2545]' : 'text-slate-500'}>
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleSkipDemo}
              className="text-xs font-semibold text-slate-600 underline underline-offset-4 hover:text-[#0B2545]"
            >
              Skip (demo mode)
            </button>

            <button
              type="button"
              disabled={!allReady}
              onClick={() => navigate('/app/dashboard')}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#13A89E] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0f8f86] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
            >
              <span>Continue to dashboard</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
