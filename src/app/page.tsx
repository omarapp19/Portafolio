import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Projects from "@/components/Projects";
import TechStack from "@/components/TechStack";
import ExperienceEducation from "@/components/ExperienceEducation";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import BackgroundNebulae from "@/components/ui/BackgroundNebulae";

export default function Home() {
  return (
    <>
      {/* Crisp architectural dot grid & chromatic canopy */}
      <BackgroundNebulae />

      {/* Navigation Bar */}
      <Navbar />

      {/* Main Content Sections */}
      <main className="w-full min-h-screen bg-transparent text-[var(--foreground)] flex flex-col relative z-10">
        {/* Interactive Hero Section */}
        <Hero />

        {/* Filterable Asymmetric Bento Showcase */}
        <Projects />

        {/* Color-Coded Technical Capabilities Lanes */}
        <TechStack />

        {/* Academic Spotlight & Certifications */}
        <ExperienceEducation />

        {/* Contact Form & Profile */}
        <Contact />
      </main>

      {/* Footer */}
      <Footer />
    </>
  );
}
