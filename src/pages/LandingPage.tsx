import { Footer } from '../components/Footer';
import { Hero } from '../components/website/Hero';
import { LandingSections } from '../components/website/LandingSections';
import { Navbar } from '../components/website/Navbar';

export function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F5F8FA] text-[#0B2545]">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <LandingSections />
      </main>
      <Footer />
    </div>
  );
}
