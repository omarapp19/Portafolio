"use client";

import React, { createContext, useContext, useCallback, useSyncExternalStore } from "react";

export type Language = "es" | "en";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: typeof translations;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const translations = {
  navbar: {
    inicio: { es: "Inicio", en: "Home" },
    proyectos: { es: "Proyectos", en: "Projects" },
    techStack: { es: "Tech Stack", en: "Tech Stack" },
    trayectoria: { es: "Trayectoria", en: "Timeline" },
    brief: { es: "Iniciar Proyecto", en: "Start Project" },
    contacto: { es: "Contacto", en: "Contact" },
    contactame: { es: "Contáctame", en: "Contact Me" },
  },
  hero: {
    scroll: { es: "Desplazar para explorar", en: "Scroll to explore" },
    developer: { es: "DESARROLLADOR", en: "DEVELOPER" },
  },
  projects: {
    title: { es: "Proyectos Seleccionados", en: "Selected Projects" },
    subtitle: {
      es: "Una selección de plataformas web, aplicaciones móviles y sistemas de gestión construidos de principio a fin.",
      en: "A selection of web platforms, mobile apps, and management systems built from end to end.",
    },
    filters: {
      all: { es: "Todos", en: "All" },
      web: { es: "Web y Landing", en: "Web & Landing" },
      apps: { es: "Apps y PWA", en: "Apps & PWA" },
      systems: { es: "Sistemas e Impacto", en: "Systems & Impact" },
    },
    categories: {
      website: { es: "SITIO WEB", en: "WEBSITE" },
      pwa: { es: "APLICACIÓN WEB / PWA", en: "WEB APP / PWA" },
      webapp: { es: "APLICACIÓN WEB", en: "WEB APP" },
      corporate: { es: "PLATAFORMA CORPORATIVA", en: "CORPORATE PLATFORM" },
      impact: { es: "PLATAFORMA DE IMPACTO SOCIAL", en: "SOCIAL IMPACT PLATFORM" },
      android: { es: "APP ANDROID", en: "ANDROID APP" },
    },
    visit: { es: "Visitar sitio", en: "Visit website" },
    preview: { es: "Vista rápida", en: "Quick preview" },
    desktopView: { es: "Escritorio", en: "Desktop" },
    mobileView: { es: "Móvil", en: "Mobile" },
    closePreview: { es: "Cerrar vista previa", en: "Close preview" },
    internal: { es: "Uso interno", en: "Internal system" },
    prev: { es: "Proyecto anterior", en: "Previous project" },
    next: { es: "Siguiente proyecto", en: "Next project" },
  },
  techStack: {
    title: { es: "Habilidades Técnicas", en: "Technical Skills" },
    subtitle: {
      es: "Tecnologías y herramientas que domino para construir productos rápidos, escalables y mantenibles.",
      en: "Technologies and tools I master to build fast, scalable, and maintainable products.",
    },
    categories: {
      frontend: { es: "Frontend y Móvil", en: "Frontend & Mobile" },
      backend: { es: "Backend y Bases de Datos", en: "Backend & Databases" },
      infra: { es: "Infraestructura, Testing y CI/CD", en: "Infrastructure, Testing & CI/CD" },
      automation: { es: "IA y Automatización", en: "AI & Automation" },
    },
    descriptions: {
      frontend: {
        es: "Interfaces reactivas, diseño de sistemas, PWAs y aplicaciones móviles.",
        en: "Reactive interfaces, design systems, PWAs, and mobile applications.",
      },
      backend: {
        es: "APIs robustas, modelado relacional y sincronización en tiempo real.",
        en: "Robust APIs, relational modeling, and real-time synchronization.",
      },
      infra: {
        es: "Despliegue continuo, almacenamiento en la nube y pruebas automatizadas.",
        en: "Continuous deployment, cloud object storage, and automated testing.",
      },
      automation: {
        es: "Desarrollo asistido con agentes, flujos automatizados e integración de modelos de IA.",
        en: "Agentic development workflows, smart automation, and AI model integrations.",
      },
    },
    levels: {
      all: { es: "Todo el stack", en: "Full stack" },
      solid: { es: "Sólido", en: "Solid" },
      advanced: { es: "Avanzado", en: "Advanced" },
    },
    usedIn: { es: "Aplicado en proyectos:", en: "Used in projects:" },
    clickHint: { es: "Haz clic en una tecnología para ver proyectos relacionados", en: "Click any technology to explore related projects" },
    viewProject: { es: "Ver en proyectos", en: "View in projects" },
  },
  experience: {
    title: { es: "Trayectoria y Certificaciones", en: "Timeline & Certifications" },
    subtitle: {
      es: "Formación universitaria, certificaciones técnicas e insignias verificadas que respaldan mi desarrollo continuo.",
      en: "University education, technical certifications, and verified badges supporting my continuous growth.",
    },
    coursesTitle: { es: "CURSOS Y CERTIFICADOS", en: "COURSES & CERTIFICATES" },
    educationTitle: { es: "FORMACIÓN ACADÉMICA", en: "ACADEMIC EDUCATION" },
    degree: { es: "Ingeniería en Informática", en: "Computer Engineering" },
    degreeStatus: { es: "Último año", en: "Final year" },
    degreeProgress: { es: "Progreso de carrera", en: "Degree progress" },
    filterAll: { es: "Todos", en: "All" },
    achievementsTitle: { es: "LOGROS", en: "ACHIEVEMENTS" },
    badgesTitle: { es: "Insignias Verificadas (Python)", en: "Verified Badges (Python)" },
    badgesHint: { es: "Pasa el cursor o haz clic para verificar", en: "Hover or click to verify" },
    list: {
      c1: { es: "Curso Práctico de HTML y CSS", en: "HTML and CSS Practical Course" },
      c2: { es: "Curso Práctico de C++", en: "C++ Practical Course" },
      c3: { es: "Curso de Computación Básica", en: "Basic Computing Course" },
      c4: { es: "Curso de E-Commerce", en: "E-Commerce Course" },
      c5: { es: "Curso de Business Model Canvas", en: "Business Model Canvas Course" },
      c6: {
        es: "Curso de Creación de Tiendas en Línea con WooCommerce",
        en: "Online Store Creation with WooCommerce Course",
      },
    },
  },
  contact: {
    title: { es: "Contacto", en: "Contact" },
    subtitle: {
      es: "Escríbeme para colaborar en un producto, consultar disponibilidad o cotizar tu proyecto.",
      en: "Write to me to collaborate on a product, check availability, or scope your project.",
    },
    nameLabel: { es: "Nombre Completo", en: "Full Name" },
    namePlaceholder: { es: "Ej. Carlos Mendoza", en: "e.g., Carlos Mendoza" },
    emailLabel: { es: "Correo Electrónico", en: "Email Address" },
    emailPlaceholder: { es: "Ej. carlos@empresa.com", en: "e.g., carlos@company.com" },
    messageLabel: { es: "Mensaje", en: "Message" },
    messagePlaceholder: { es: "Cuéntame sobre tu proyecto...", en: "Tell me about your project..." },
    errors: {
      name: { es: "El nombre completo es obligatorio.", en: "Full name is required." },
      emailReq: { es: "El correo electrónico es obligatorio.", en: "Email address is required." },
      emailVal: { es: "Ingresa una dirección de correo electrónico válida.", en: "Please enter a valid email address." },
      message: { es: "El mensaje no puede estar vacío.", en: "Message cannot be empty." },
    },
    status: {
      success: { es: "Mensaje enviado con éxito. Te responderé muy pronto.", en: "Message sent successfully. I will reply very soon." },
      error: { es: "No se pudo enviar el mensaje. Inténtalo de nuevo.", en: "Could not send the message. Please try again." },
      loading: { es: "Enviando...", en: "Sending..." },
      submit: { es: "Enviar Mensaje", en: "Send Message" },
    },
    direct: { es: "Contacto Directo", en: "Direct Contact" },
    briefCtaTitle: {
      es: "¿Quieres iniciar un proyecto o solicitar presupuesto?",
      en: "Ready to start a project or request a quote?",
    },
    briefCtaDesc: {
      es: "Llena el formulario guiado con los datos de tu negocio, tipo de plataforma y funciones que necesitas.",
      en: "Fill out the guided project brief with your business details, platform type, and required features.",
    },
    briefCtaButton: {
      es: "Llenar Brief de Proyecto",
      en: "Fill Project Brief",
    },
    email: { es: "Correo", en: "Email" },
    phone: { es: "Teléfono", en: "Phone" },
    location: { es: "Ubicación", en: "Location" },
    locationValue: { es: "Maracaibo, Venezuela", en: "Maracaibo, Venezuela" },
    socials: { es: "Redes Sociales", en: "Social Media" },
    copy: { es: "Copiar", en: "Copy" },
    copied: { es: "Copiado", en: "Copied" },
  },
  footer: {
    rights: { es: "Todos los derechos reservados.", en: "All rights reserved." },
    credits: {
      es: "Made in Maracaibo · Powered by Laura's love",
      en: "Made in Maracaibo · Powered by Laura's love",
    },
  },
};

const LANGUAGE_EVENT = "omar-language-change";

function subscribeLanguage(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(LANGUAGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(LANGUAGE_EVENT, callback);
  };
}

function getLanguageSnapshot(): Language {
  try {
    const saved = localStorage.getItem("language");
    if (saved === "es" || saved === "en") {
      return saved;
    }
    const browserLang = navigator.language.slice(0, 2);
    return browserLang === "es" ? "es" : "en";
  } catch {
    return "en";
  }
}

function getLanguageServerSnapshot(): Language {
  return "en";
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const language = useSyncExternalStore(
    subscribeLanguage,
    getLanguageSnapshot,
    getLanguageServerSnapshot
  );

  const setLanguage = useCallback((lang: Language) => {
    try {
      localStorage.setItem("language", lang);
    } catch (e) {
      console.warn("Failed to save language preference to localStorage", e);
    }
    window.dispatchEvent(new Event(LANGUAGE_EVENT));
  }, []);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t: translations }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
