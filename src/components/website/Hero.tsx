import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CollageGrid } from './CollageGrid';

export function Hero() {
  return (
    <section id="home" className="border-b border-slate-200 bg-white">
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16 lg:px-8">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs font-semibold tracking-wide text-[#13A89E] uppercase">
            Track 03 · Health for Those Who Can&apos;t Speak Up
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-[#0B2545] sm:text-4xl lg:text-[42px] lg:leading-[1.15]">
            Listening for what patients can&apos;t say
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-slate-600">
            A low-cost bedside system that helps caregivers notice pain in patients who can&apos;t say it.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to="/app"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#13A89E] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0f8f86]"
            >
              <span>Open monitor</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <a
              href="#how-it-works"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-200 bg-[#F5F8FA] px-5 py-2.5 text-sm font-semibold text-[#0B2545] transition-colors hover:bg-slate-200/70"
            >
              See how it works
            </a>
          </div>

          <p className="text-xs text-slate-500">
            Team ASTRA · RMD Engineering College · Assists caregivers and never diagnoses.
          </p>
        </div>

        <div className="lg:col-span-6">
          <CollageGrid />
        </div>
      </div>
    </section>
  );
}
