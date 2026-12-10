import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BackgroundNebulae from "@/components/ui/BackgroundNebulae";
import ProjectBriefWizard from "@/components/ProjectBriefWizard";

export const metadata: Metadata = {
  title: "Iniciar Proyecto | Brief Técnico - Omar Pérez",
  description:
    "Formulario estructurado para definir tu idea, negocio, tipo de proyecto, funcionalidades, integraciones y plazo para comenzar a desarrollarlo.",
  openGraph: {
    title: "Brief de Proyecto | Omar Pérez",
    description:
      "Cuéntame sobre tu negocio, tipo de proyecto y funciones que necesitas para estimar y construir tu solución.",
    url: "https://omarapp.dev/brief",
    siteName: "Omar Pérez Portfolio",
    type: "website",
  },
};

export default function BriefPage() {
  return (
    <>
      <BackgroundNebulae />
      <Navbar />
      <main className="w-full min-h-screen bg-transparent text-[var(--foreground)] flex flex-col relative z-10">
        <ProjectBriefWizard />
      </main>
      <Footer />
    </>
  );
}
