import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Bell,
  Brain,
  Camera,
  Cpu,
  Eye,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';

function RevealSection({
  id,
  className = '',
  children,
}: {
  id?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section
      id={id}
      ref={ref}
      className={`transition-all duration-500 ease-out ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
      } ${className}`}
    >
      {children}
    </section>
  );
}

const PROBLEM_STATS = [
  {
    headline: '40 to 80%',
    body: 'of people with dementia in care homes live with significant pain',
  },
  {
    headline: 'Continuous gap',
    body: 'Nobody can watch every bed all the time',
  },
  {
    headline: 'Manual scales',
    body: 'Observation scales need a nurse at the bedside',
  },
];

const WHO_FACES_IT = [
  'Stroke patients',
  'People with dementia',
  'Non-verbal autistic children',
  'ICU patients',
  'Small clinics and caregivers',
];

const SOLUTION_STEPS = [
  {
    title: 'Sense',
    icon: Eye,
    desc: 'Reads face tension (ESP32-CAM), arm movement (MPU6050), and vocal sound (local mic).',
  },
  {
    title: 'Understand',
    icon: Brain,
    desc: 'Compares each signal against the patient’s own 30-second calm baseline.',
  },
  {
    title: 'Fuse',
    icon: Activity,
    desc: 'Combines face (40%), movement (30%), and sound (30%) smoothed over 2 seconds.',
  },
  {
    title: 'Alert',
    icon: Bell,
    desc: 'Flags MILD when 1 signal rises, and EMERGENCY when 2 or more rise together.',
  },
  {
    title: 'Explain',
    icon: MessageSquare,
    desc: 'Sends plain-language reasons to caregivers so they know what changed.',
  },
];

const DIFFERENTIATORS = [
  'Learns each patient’s normal baseline in 30 seconds',
  'Emergency requires 2 of 3 signals together to cut false alarms',
  'Every alert explains why in plain words with confidence',
  'Watches continuously on the bedside laptop with local privacy',
  'Low cost hardware — sensors under Rs 3,000 (estimate)',
];

const TIMELINE_STEPS = [
  { step: '01', title: 'Bedside setup', detail: 'Camera on bed frame and wristband sensor on arm' },
  { step: '02', title: '30-second calm baseline', detail: 'Learns resting face, motion, and sound' },
  { step: '03', title: 'Live dashboard', detail: 'Tracks smoothed discomfort score in real time' },
  { step: '04', title: 'Emergency SMS with reason', detail: 'Alerts caregiver when 2+ cues persist' },
  { step: '05', title: 'Caregiver checks in', detail: 'Human judgement reviews the patient' },
];

const IMPACT_COUNTERS = [
  { value: '4', label: 'Patient groups supported', tag: 'Target scope' },
  { value: 'Under 5 s', label: 'Target time to alert', tag: 'Design target' },
  { value: 'Under Rs 3,000', label: 'Bedside sensor kit cost', tag: 'Hardware estimate' },
  { value: '80%+', label: 'Multi-cue recall target', tag: 'Design target' },
];

const TEAM_MEMBERS = [
  { name: 'Harrish P G', role: 'Team Lead', initials: 'HP', tilt: '-rotate-1' },
  { name: 'Jaya Prakash V', role: 'Front-end Developer', initials: 'JP', tilt: 'rotate-1' },
  { name: 'Kamallesh V', role: 'Back-end Developer', initials: 'KV', tilt: '-rotate-1' },
  { name: 'Kesavan A B', role: 'Review and Audit Panel', initials: 'KA', tilt: 'rotate-1' },
  { name: 'Sri Lakshmi P', role: 'Presentation Lead', initials: 'SL', tilt: '-rotate-1' },
];

const LIMITS_ETHICS = [
  {
    title: 'Prototype trained on volunteers',
    detail: 'Thresholds and landmark heuristics are calibrated in lab trials and require clinical validation.',
  },
  {
    title: 'Assists and never diagnoses',
    detail: 'CareCue surfaces observable cues suggesting discomfort. Clinical judgement stays with caregivers.',
  },
  {
    title: 'Misses and false alarms possible',
    detail: 'Lighting, occlusion, or restless sleep can affect scores; multi-signal fusion reduces but does not remove noise.',
  },
  {
    title: 'No video or audio stored',
    detail: 'Camera frames and microphone audio stay in browser memory on the bedside laptop and are never uploaded.',
  },
];

export function LandingSections() {
  return (
    <>
      {/* 2. Problem */}
      <RevealSection id="problem" className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-[#0B2545] sm:text-3xl">
            The unspoken bedside challenge
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Millions of patients recover or live with conditions that limit speech, leaving subtle physical discomfort unnoticed between nursing rounds.
          </p>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-3">
          {PROBLEM_STATS.map((item) => (
            <div key={item.headline} className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-2xl font-bold tracking-tight text-[#0B2545]">{item.headline}</p>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Who faces it
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {WHO_FACES_IT.map((group) => (
              <span
                key={group}
                className="rounded-lg border border-slate-200 bg-[#F5F8FA] px-3 py-1.5 text-xs font-medium text-[#0B2545]"
              >
                {group}
              </span>
            ))}
          </div>
        </div>
      </RevealSection>

      {/* 3. Solution */}
      <RevealSection id="solution" className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-[#0B2545] sm:text-3xl">
              Three bedside signals fused with calm logic
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              CareCue watches face tension, arm movement, and vocal sound together — alerting caregivers only when observable cues rise above that patient&apos;s normal.
            </p>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {SOLUTION_STEPS.map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.title} className="rounded-xl border border-slate-200 bg-[#F5F8FA] p-4">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#13A89E]/15 text-[#13A89E]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-[#0B2545]">{s.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{s.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-7 rounded-xl border border-slate-200 bg-[#0B2545] p-6 text-white">
            <h3 className="text-base font-semibold">What makes CareCue different</h3>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 text-xs text-slate-200">
              {DIFFERENTIATORS.map((diff) => (
                <div key={diff} className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[#13A89E] shrink-0" />
                  <span>{diff}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </RevealSection>

      {/* 4. How it works */}
      <RevealSection id="how-it-works" className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-[#0B2545] sm:text-3xl">
            How it works at the bedside
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            From sensor setup to caregiver notification in five straightforward steps.
          </p>
        </div>

        {/* Horizontal Timeline */}
        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {TIMELINE_STEPS.map((item) => (
            <div key={item.step} className="rounded-xl border border-slate-200 bg-white p-4">
              <span className="font-mono text-xs font-bold text-[#13A89E]">{item.step}</span>
              <h3 className="mt-1.5 text-sm font-semibold text-[#0B2545]">{item.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.detail}</p>
            </div>
          ))}
        </div>

        {/* Three Level Cards */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-[#2E9E5B]/40 bg-white p-5">
            <span className="inline-block rounded-md bg-[#2E9E5B]/12 px-2.5 py-1 text-xs font-bold text-[#2E9E5B]">
              CALM
            </span>
            <h3 className="mt-3 text-sm font-semibold text-[#0B2545]">0 signals above baseline</h3>
            <p className="mt-1 text-xs text-slate-600">
              Face, movement, and sound stay within the patient&apos;s recorded resting baseline.
            </p>
          </div>

          <div className="rounded-xl border border-[#E0A100]/50 bg-white p-5">
            <span className="inline-block rounded-md bg-[#E0A100]/15 px-2.5 py-1 text-xs font-bold text-[#9a6d00]">
              MILD
            </span>
            <h3 className="mt-3 text-sm font-semibold text-[#0B2545]">1 signal up for 3+ seconds</h3>
            <p className="mt-1 text-xs text-slate-600">
              Logged to the timeline for caregiver awareness without sending an urgent SMS.
            </p>
          </div>

          <div className="rounded-xl border border-[#D64545]/50 bg-white p-5">
            <span className="inline-block rounded-md bg-[#D64545]/12 px-2.5 py-1 text-xs font-bold text-[#D64545]">
              EMERGENCY
            </span>
            <h3 className="mt-3 text-sm font-semibold text-[#0B2545]">2+ signals up together</h3>
            <p className="mt-1 text-xs text-slate-600">
              Triggers the red banner, calm audio chime, and automatic caregiver SMS with the reason.
            </p>
          </div>
        </div>
      </RevealSection>

      {/* 5. Demo Teaser */}
      <RevealSection className="border-y border-slate-200 bg-white">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#13A89E]">
              Live Bedside Application
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-[#0B2545]">
              Preview sensors or run Demo Mode right in your browser
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Connect an ESP32-CAM over Wi-Fi and an Arduino Uno MPU6050 over USB Web Serial, or skip straight to Demo Mode to test the full 30-second baseline, multi-signal fusion, and SMS alert pipeline.
            </p>
            <div className="pt-2">
              <Link
                to="/app"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#0B2545] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#143763]"
              >
                <span>Try the monitor</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-200 bg-[#F5F8FA] p-4 -rotate-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0B2545]">
                <Camera className="h-4 w-4 text-[#13A89E]" />
                <span>Device Preview</span>
              </div>
              <p className="mt-1.5 text-xs text-slate-600">
                Pre-flight check with 10 FPS Face Landmarks &amp; 15s MPU6050 threshold graph.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-[#F5F8FA] p-4 rotate-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0B2545]">
                <Cpu className="h-4 w-4 text-[#13A89E]" />
                <span>Live Fusion &amp; SMS</span>
              </div>
              <p className="mt-1.5 text-xs text-slate-600">
                2-minute discomfort score chart, Twilio SMS dispatch, and WhatsApp/SMS fallback.
              </p>
            </div>
          </div>
        </div>
      </RevealSection>

      {/* 6. Impact */}
      <RevealSection className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-[#0B2545] sm:text-3xl">
            Design targets &amp; affordability
          </h2>
          <p className="mt-2 text-xs text-slate-500">
            All metrics below are prototype design targets and hardware cost estimates for Team ASTRA.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {IMPACT_COUNTERS.map((item) => (
            <div key={item.label} className="rounded-xl border border-slate-200 bg-white p-5">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-[#13A89E]">
                {item.tag}
              </span>
              <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#0B2545]">
                {item.value}
              </p>
              <p className="mt-1 text-xs text-slate-600">{item.label}</p>
            </div>
          ))}
        </div>
      </RevealSection>

      {/* 7. Team */}
      <RevealSection id="team" className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-[#0B2545] sm:text-3xl">
              Team ASTRA
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              RMD Engineering College · Track 03: Health for Those Who Can&apos;t Speak Up
            </p>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {TEAM_MEMBERS.map((member) => (
              <div
                key={member.name}
                className={`rounded-xl border border-slate-200 bg-[#F5F8FA] p-4 transition-transform duration-200 hover:-translate-y-1 hover:rotate-0 ${member.tilt}`}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0B2545] text-sm font-bold text-white">
                  {member.initials}
                </div>
                <h3 className="mt-3 text-sm font-bold text-[#0B2545]">{member.name}</h3>
                <p className="mt-0.5 text-xs font-medium text-[#13A89E]">{member.role}</p>
                <p className="mt-2 text-[11px] text-slate-500">
                  RMD Engineering College · Photo slot
                </p>
              </div>
            ))}
          </div>
        </div>
      </RevealSection>

      {/* 8. Limits & Ethics */}
      <RevealSection className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-5 w-5 text-[#13A89E]" />
          <h2 className="text-2xl font-bold tracking-tight text-[#0B2545]">
            Limits &amp; responsible ethics
          </h2>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {LIMITS_ETHICS.map((item) => (
            <div key={item.title} className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="text-sm font-semibold text-[#0B2545]">{item.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.detail}</p>
            </div>
          ))}
        </div>
      </RevealSection>
    </>
  );
}
