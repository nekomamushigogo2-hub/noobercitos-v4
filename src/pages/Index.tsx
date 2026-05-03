import { LandingNav, Hero, LogoMarquee } from "@/components/landing/Hero";
import { ProblemSolution } from "@/components/landing/ProblemSolution";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { CtaFooter } from "@/components/landing/CtaFooter";

const Index = () => (
  <main className="min-h-screen bg-background">
    <LandingNav />
    <Hero />
    <LogoMarquee />
    <ProblemSolution />
    <HowItWorks />
    <CtaFooter />
  </main>
);

export default Index;
