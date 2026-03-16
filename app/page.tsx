import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { TrustedLogos } from "@/components/landing/TrustedLogos";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0B0B0F] font-[var(--font-sans)]">
      <Navbar />
      <main>
        <Hero />
        <TrustedLogos />
      </main>
    </div>
  );
}
