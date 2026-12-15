export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-4 py-4 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p className="font-medium text-[#0B2545]">
          Team ASTRA · RMD Engineering College · Prototype, not a medical device
        </p>
        <p className="text-slate-500">
          Assists caregivers, does not diagnose. Clinical judgement stays with caregivers.
        </p>
      </div>
    </footer>
  );
}
