"use client";

import { useState, useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import {
  ArrowUpRight,
  LockSimple,
  Eye,
  X,
  CaretLeft,
  CaretRight,
  Desktop,
  DeviceMobile,
} from "@phosphor-icons/react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useMotionTemplate,
  useReducedMotion,
} from "motion/react";
import { useLanguage } from "@/context/LanguageContext";

type FilterKey = "all" | "web" | "apps" | "systems";
type ProjectTone = "cobalt" | "sky" | "emerald" | "amber" | "indigo" | "coral";

interface Project {
  id: string;
  filterGroup: Exclude<FilterKey, "all">;
  tone: ProjectTone;
  category: string;
  title: string;
  description: string;
  image: string;
  mobileImage?: string;
  tags: string[];
  link?: string;
  url?: string;
  objectFit?: "cover" | "contain";
  presentation?: "default" | "mobile-mockup";
}

const TONE_MAP: Record<
  ProjectTone,
  {
    badge: string;
    stage: string;
  }
> = {
  cobalt: {
    badge: "bg-blue-500/12 text-blue-600 dark:text-blue-400 border-blue-500/25",
    stage: "bg-gradient-to-br from-blue-600/20 via-[var(--surface-subtle)] to-sky-500/15",
  },
  sky: {
    badge: "bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/25",
    stage: "bg-gradient-to-br from-sky-500/20 via-[var(--surface-subtle)] to-cyan-500/15",
  },
  emerald: {
    badge: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 border-emerald-500/25",
    stage: "bg-gradient-to-br from-emerald-500/20 via-[var(--surface-subtle)] to-teal-500/15",
  },
  amber: {
    badge: "bg-orange-500/12 text-orange-700 dark:text-orange-400 border-orange-500/25",
    stage: "bg-gradient-to-br from-orange-500/20 via-[var(--surface-subtle)] to-amber-500/15",
  },
  indigo: {
    badge: "bg-indigo-500/12 text-indigo-700 dark:text-indigo-400 border-indigo-500/25",
    stage: "bg-gradient-to-br from-indigo-500/20 via-[var(--surface-subtle)] to-blue-500/15",
  },
  coral: {
    badge: "bg-rose-500/12 text-rose-700 dark:text-rose-400 border-rose-500/25",
    stage: "bg-gradient-to-br from-rose-500/18 via-[var(--surface-subtle)] to-orange-500/15",
  },
};

function getDisplayDomain(url?: string): string | null {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

function getBentoSpan(index: number, total: number): string {
  if (total === 1) return "lg:col-span-12";
  if (total % 2 === 1) {
    if (index === 0) return "lg:col-span-12";
    const pairPos = index - 1;
    const row = Math.floor(pairPos / 2);
    const isFirstInPair = pairPos % 2 === 0;
    if (row % 2 === 0) {
      return isFirstInPair ? "lg:col-span-7" : "lg:col-span-5";
    }
    return isFirstInPair ? "lg:col-span-5" : "lg:col-span-7";
  }
  const row = Math.floor(index / 2);
  const isFirstInPair = index % 2 === 0;
  if (row % 2 === 0) {
    return isFirstInPair ? "lg:col-span-7" : "lg:col-span-5";
  }
  return isFirstInPair ? "lg:col-span-5" : "lg:col-span-7";
}

function AndroidDeviceFrame({
  src,
  alt,
  sizes,
}: {
  src: string;
  alt: string;
  sizes: string;
}) {
  return (
    <div className="relative w-full h-full rounded-[22px] sm:rounded-[28px] border-[4px] sm:border-[6px] border-[#1e2433] bg-[#0b0f19] ring-1 ring-white/15 overflow-hidden p-[2px]">
      <div className="relative w-full h-full rounded-[17px] sm:rounded-[21px] overflow-hidden bg-[#ffffff] flex flex-col">
        {/* Android status bar */}
        <div className="relative h-4 sm:h-5 shrink-0 bg-[#ffffff] flex items-center justify-between px-3 text-[7px] sm:text-[8px] font-semibold text-[#0f172a] select-none z-20">
          <span>12:18</span>
          <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#111827] border border-[#1e293b] flex items-center justify-center">
            <span className="w-1 h-1 rounded-full bg-blue-500/70" />
          </div>
          <span>100%</span>
        </div>

        {/* App Viewport */}
        <div className="relative flex-1 w-full overflow-hidden">
          <Image src={src} alt={alt} fill sizes={sizes} className="object-cover object-top" />
        </div>
      </div>
    </div>
  );
}

function InteractiveProjectStage({
  project,
  isFullWidth,
  stageClass,
  previewLabel,
  onOpenPreview,
}: {
  project: Project;
  isFullWidth: boolean;
  stageClass: string;
  previewLabel: string;
  onOpenPreview: (project: Project) => void;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawGlareX = useMotionValue(50);
  const rawGlareY = useMotionValue(50);
  const rawGlareOpacity = useMotionValue(0);

  const rotateX = useSpring(rawRotateX, { stiffness: 220, damping: 24 });
  const rotateY = useSpring(rawRotateY, { stiffness: 220, damping: 24 });
  const glareOpacity = useSpring(rawGlareOpacity, { stiffness: 220, damping: 26 });
  const glareBackground = useMotionTemplate`radial-gradient(280px circle at ${rawGlareX}% ${rawGlareY}%, rgba(255, 255, 255, 0.16), transparent 70%)`;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || e.pointerType !== "mouse" || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rawRotateY.set((px - 0.5) * 6);
    rawRotateX.set((0.5 - py) * 6);
    rawGlareX.set(px * 100);
    rawGlareY.set(py * 100);
    rawGlareOpacity.set(1);
  };

  const handlePointerLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    rawGlareOpacity.set(0);
  };

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ perspective: 900 }}
      className={`${isFullWidth ? "lg:col-span-7" : ""} relative aspect-[16/10] w-full`}
    >
      <motion.button
        type="button"
        onClick={() => onOpenPreview(project)}
        aria-label={`${previewLabel}: ${project.title}`}
        style={
          shouldReduceMotion
            ? undefined
            : { rotateX, rotateY, transformStyle: "preserve-3d" }
        }
        className={`relative block w-full h-full rounded-xl border border-[var(--border)] overflow-visible text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${stageClass}`}
      >
        {/* Architectural dot matrix backdrop */}
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-xl overflow-hidden pointer-events-none"
        >
          <div
            className="absolute inset-0 opacity-45"
            style={{
              backgroundImage:
                "radial-gradient(circle, var(--grid-dot-color) 1px, transparent 1px)",
              backgroundSize: "16px 16px",
            }}
          />
          {!shouldReduceMotion && (
            <motion.div
              className="absolute inset-0 pointer-events-none"
              style={{
                opacity: glareOpacity,
                background: glareBackground,
              }}
            />
          )}
        </div>

        {project.presentation === "mobile-mockup" ? (
          <div className="relative w-full h-full flex items-center justify-center p-4 sm:p-5 overflow-hidden rounded-xl">
            <div className="relative h-[94%] aspect-[9/19.2] max-h-full z-10 transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-translate-y-1.5 group-hover:scale-[1.03] drop-shadow-[0_20px_34px_rgba(15,23,42,0.45)]">
              <div className="hidden sm:block absolute -left-[3px] top-[20%] w-[2px] h-7 rounded-l bg-[#2d313d]" />
              <div className="hidden sm:block absolute -left-[3px] top-[32%] w-[2px] h-10 rounded-l bg-[#2d313d]" />
              <div className="hidden sm:block absolute -right-[3px] top-[26%] w-[2px] h-11 rounded-r bg-[#2d313d]" />
              <AndroidDeviceFrame
                src={project.image}
                alt={project.title}
                sizes="(max-width: 1024px) 50vw, 25vw"
              />
            </div>
          </div>
        ) : (
          <div className="relative w-full h-full p-3 sm:p-4">
            {/* Main Screenshot Container */}
            <div className="relative w-full h-full rounded-lg overflow-hidden border border-[var(--border)] bg-[var(--surface)] shadow-sm">
              <Image
                src={project.image}
                alt={project.title}
                fill
                sizes="(max-width: 1024px) 100vw, 55vw"
                className={`transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.02] ${
                  project.objectFit === "contain"
                    ? "object-contain p-2 bg-white/95"
                    : "object-cover object-top"
                }`}
              />
            </div>

            {/* Overlapping Mobile Mockup */}
            {project.mobileImage && (
              <div className="absolute right-2 sm:right-4 -bottom-3 sm:-bottom-4 w-[24%] min-w-[68px] max-w-[114px] aspect-[9/19.5] z-20 transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-translate-y-2.5 group-hover:rotate-[-2.5deg] drop-shadow-[0_14px_24px_rgba(15,23,42,0.5)]">
                <div className="relative w-full h-full rounded-[14px] sm:rounded-[20px] overflow-hidden border-[3px] sm:border-[5px] border-[#1e2433] bg-[#0b0f19] ring-1 ring-white/15">
                  <Image
                    src={project.mobileImage}
                    alt={`${project.title} mobile`}
                    fill
                    sizes="15vw"
                    className="object-cover object-top"
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </motion.button>
    </div>
  );
}

const subscribeClient = () => () => {};

export default function Projects() {
  const { language, t } = useLanguage();
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState<"desktop" | "mobile">("desktop");
  const [highlightedProjectId, setHighlightedProjectId] = useState<string | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const mounted = useSyncExternalStore(
    subscribeClient,
    () => true,
    () => false
  );

  const projectsList: Project[] = [
    {
      id: "01",
      filterGroup: "web",
      tone: "cobalt",
      category: t.projects.categories.website[language],
      title: "ASP Live (Landing)",
      description:
        language === "es"
          ? "Landing page oficial de ASP Live, plataforma para músicos y bandas que centraliza repertorios, cifrados dinámicos, multitracks y logística en vivo."
          : "Official landing page for ASP Live, a platform for musicians and bands centralizing repertoires, dynamic chord charts, multitracks, and live logistics.",
      image: "/projects/asplive-landing.png",
      mobileImage: "/projects/asplive-landing-mobile.png",
      tags: ["TypeScript", "React", "Tailwind CSS", "Motion", "Vite"],
      link: "https://www.asplive.app/",
      url: "asplive.app",
    },
    {
      id: "02",
      filterGroup: "apps",
      tone: "sky",
      category: t.projects.categories.pwa[language],
      title: "ASP Live App",
      description:
        language === "es"
          ? "PWA en tiempo real para músicos y bandas con transposición de acordes, reproductor multitrack, setlists, chat de banda, agenda e inventario."
          : "Real-time PWA for musicians and bands featuring chord transposition, multitrack player, setlists, band chat, scheduling, and inventory.",
      image: "/projects/asplive-app.webp",
      mobileImage: "/projects/asplive-app-mobile.webp",
      tags: ["TypeScript", "Next.js", "React", "Firebase", "Cloudflare R2"],
      link: "https://go.asplive.app/",
      url: "go.asplive.app",
    },
    {
      id: "11",
      filterGroup: "systems",
      tone: "amber",
      category: language === "es" ? "Tienda en línea" : "Online store",
      title: "Valkar C.A.",
      description:
        language === "es"
          ? "Tienda en línea de lubricantes y repuestos automotrices con búsqueda por vehículo, precios en dólares y bolívares a tasa BCV, venta al detal y al mayor, pedidos y pagos conectados al ERP."
          : "Online store for automotive lubricants and spare parts with search by vehicle, prices in USD and bolivars at the BCV rate, retail and wholesale sales, and orders connected to the ERP.",
      image: "/projects/valkar-tienda.png",
      tags: ["React", "Vite", "Tailwind CSS", "Supabase", "Vercel"],
      link: "https://tienda.valkar.com.ve",
    },
    {
      id: "12",
      filterGroup: "systems",
      tone: "cobalt",
      category: language === "es" ? "Sistema de gestión (ERP)" : "Management system (ERP)",
      title: "Analista de Pagos ERP",
      description:
        language === "es"
          ? "Sistema de gestión para comercios: punto de venta, inventario y kardex, compras, cuentas por cobrar y por pagar, estadísticas y asistente de IA para importar ventas con tasas BCV."
          : "Business management system: point of sale, inventory and kardex, purchasing, receivables and payables, analytics, and an AI assistant to import sales with BCV rates.",
      image: "/projects/erp-analista-de-pagos.png",
      tags: ["React", "Vite", "Tailwind CSS", "Supabase", "Recharts", "PWA"],
    },
    {
      id: "13",
      filterGroup: "apps",
      tone: "emerald",
      category: language === "es" ? "Plataforma educativa" : "E-learning platform",
      title: "Sinergia Ministerial",
      description:
        language === "es"
          ? "Plataforma educativa de cursos en línea y workshops en vivo con chat moderado, rutas formativas, cuentas de usuario y emisión de certificados."
          : "Online learning platform featuring self-paced courses, live interactive workshops with moderated chat, learning paths, user accounts, and certificates.",
      image: "/projects/sinergia-ministerial.png",
      mobileImage: "/projects/sinergia-ministerial-mobile.png",
      tags: ["TypeScript", "Next.js", "React", "Supabase", "Tailwind CSS"],
      link: "https://www.sinergiaministerial.com/",
      url: "sinergiaministerial.com",
    },
    {
      id: "14",
      filterGroup: "systems",
      tone: "coral",
      category: language === "es" ? "Tienda en línea" : "Online store",
      title: "ValCheck",
      description:
        language === "es"
          ? "Tienda en línea dual de joyería y maquillaje con selector de universo visual, catálogo por categorías, carrito de compras y precios en dólares y bolívares."
          : "Dual online storefront for jewelry and makeup featuring an interactive brand portal, categorized catalog, shopping cart, and USD/bolivar pricing.",
      image: "/projects/val-check.png",
      mobileImage: "/projects/val-check-mobile.png",
      tags: ["TypeScript", "React", "Vite", "Tailwind CSS", "E-commerce"],
      link: "https://www.val-check.com/",
      url: "val-check.com",
    },
    {
      id: "07",
      filterGroup: "systems",
      tone: "emerald",
      category: t.projects.categories.impact[language],
      title: "Proyecto Nehemías",
      description:
        language === "es"
          ? "Plataforma de gestión humanitaria y transparencia para comunidades afectadas por los terremotos en Venezuela, con balance público auditable, comprobantes y fotos de entrega."
          : "Humanitarian management platform with radical transparency for communities affected by Venezuela's earthquakes, featuring a publicly auditable balance, receipts, and delivery photos.",
      image: "/projects/nehemias2026.png",
      tags: ["Next.js", "Express", "PostgreSQL", "Prisma", "Turborepo"],
      link: "https://nehemias2026.com/",
      objectFit: "contain",
    },
    {
      id: "08",
      filterGroup: "systems",
      tone: "sky",
      category: t.projects.categories.impact[language],
      title: "Unidos (Centros de Acopio)",
      description:
        language === "es"
          ? "Plataforma cívica sin fines de lucro que conecta a la ciudadanía con los centros de acopio activos, con mapa geolocalizado y estadísticas de donación en tiempo real."
          : "Nonprofit civic platform connecting citizens with active donation centers, featuring a geolocated map and real-time donation statistics.",
      image: "/projects/unidos-centros-acopio.png",
      tags: ["React", "TypeScript", "Supabase", "Vercel"],
      link: "https://centrodeacopiovenezuela.com/",
      objectFit: "contain",
    },
    {
      id: "09",
      filterGroup: "web",
      tone: "amber",
      category: t.projects.categories.website[language],
      title: "Kabod 102.1 FM",
      description:
        language === "es"
          ? "Landing page y plataforma web de transmisión radial en vivo 24/7 para Kabod 102.1 FM, con reproductor en tiempo real, parrilla de programación y contenido devocional."
          : "Official landing page and 24/7 live streaming web platform for Kabod 102.1 FM, featuring a real-time audio player, weekly schedule, and devotional content.",
      image: "/projects/Macbook-Air-kabod1021.vercel.app.png",
      mobileImage: "/projects/Samsung-Galaxy-S20-kabod1021.vercel.app.png",
      tags: ["React", "TypeScript", "Tailwind CSS", "Vite", "Audio Streaming"],
      link: "https://kabod1021.vercel.app/",
    },
    {
      id: "10",
      filterGroup: "apps",
      tone: "amber",
      category: t.projects.categories.android[language],
      title: "Radio Kabod 102.1 FM App",
      description:
        language === "es"
          ? "Aplicación móvil Android para sintonizar la señal radial en directo en alta calidad (128 kbps), con temporizador de apagado, acceso a WhatsApp de cabina y peticiones de oración."
          : "Native Android mobile app for streaming live radio in high quality (128 kbps), featuring a sleep timer, direct studio WhatsApp access, and prayer requests.",
      image: "/projects/kabod app.png",
      tags: ["Android", "Audio Streaming", "Mobile UI", "Radio Player"],
      link: "https://kabod1021.vercel.app/",
      presentation: "mobile-mockup",
    },
    {
      id: "03",
      filterGroup: "apps",
      tone: "coral",
      category: t.projects.categories.webapp[language],
      title: "Pizza Builder",
      description:
        language === "es"
          ? "Constructor interactivo en tiempo real para personalización de ingredientes, mitades y armado visual de pedidos."
          : "Interactive real-time builder for ingredient customization, split toppings, and visual ordering.",
      image: "/projects/pizza-builder-v2.png",
      tags: ["JavaScript", "React", "Tailwind CSS", "Motion"],
      link: "https://pizzabuilder.vercel.app/",
    },
    {
      id: "04",
      filterGroup: "web",
      tone: "coral",
      category: t.projects.categories.website[language],
      title: "Arma tu Antojo",
      description:
        language === "es"
          ? "Catálogo interactivo y Progressive Web App optimizada para pedidos móviles con interacción drag and drop."
          : "Interactive catalog and Progressive Web App optimized for mobile orders with drag-and-drop interaction.",
      image: "/projects/armatuantojo-v2.png",
      tags: ["JavaScript", "React", "Tailwind CSS", "Netlify"],
      link: "https://armatuantojo.netlify.app/",
    },
    {
      id: "05",
      filterGroup: "web",
      tone: "indigo",
      category: t.projects.categories.corporate[language],
      title: "Grupo Serex",
      description:
        language === "es"
          ? "Portal corporativo de consultoría integral y logística optimizado para SEO y alto rendimiento."
          : "Corporate portal for comprehensive consulting and logistics optimized for SEO and high performance.",
      image: "/projects/gruposerex.png",
      tags: ["TypeScript", "Next.js", "Tailwind CSS", "Vercel"],
      link: "https://gruposerex.com/",
    },
    {
      id: "06",
      filterGroup: "apps",
      tone: "emerald",
      category: t.projects.categories.pwa[language],
      title: "Super Samán App",
      description:
        language === "es"
          ? "Aplicación interna de control de inventario por pasillos, compras sugeridas y automatización operativa."
          : "Internal application for aisle-by-aisle inventory control, suggested purchasing, and operations automation.",
      image: "/projects/supersaman.png",
      mobileImage: "/projects/saman mobil.png",
      tags: ["JavaScript", "React", "Tailwind CSS", "Netlify"],
    },
  ];

  const filterOptions: { key: FilterKey; label: string; count: number }[] = [
    { key: "all", label: t.projects.filters.all[language], count: projectsList.length },
    {
      key: "web",
      label: t.projects.filters.web[language],
      count: projectsList.filter((p) => p.filterGroup === "web").length,
    },
    {
      key: "apps",
      label: t.projects.filters.apps[language],
      count: projectsList.filter((p) => p.filterGroup === "apps").length,
    },
    {
      key: "systems",
      label: t.projects.filters.systems[language],
      count: projectsList.filter((p) => p.filterGroup === "systems").length,
    },
  ];

  const visibleProjects =
    activeFilter === "all"
      ? projectsList
      : projectsList.filter((p) => p.filterGroup === activeFilter);

  const selectedProjectIndex = selectedProjectId
    ? visibleProjects.findIndex((p) => p.id === selectedProjectId)
    : -1;
  const selectedProject =
    selectedProjectIndex >= 0 ? visibleProjects[selectedProjectIndex] : null;

  const visibleProjectIdsKey = visibleProjects.map((p) => p.id).join(",");

  const openPreview = (project: Project) => {
    setSelectedProjectId(project.id);
    setPreviewMode("desktop");
  };

  const closePreview = () => {
    setSelectedProjectId(null);
  };

  const navigateModal = (dir: -1 | 1) => {
    if (selectedProjectIndex < 0) return;
    const nextIndex =
      (selectedProjectIndex + dir + visibleProjects.length) % visibleProjects.length;
    setSelectedProjectId(visibleProjects[nextIndex].id);
    setPreviewMode("desktop");
  };

  // Keyboard navigation & Escape handler for modal
  useEffect(() => {
    if (!selectedProjectId) return;
    const visibleIds = visibleProjectIdsKey ? visibleProjectIdsKey.split(",") : [];
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedProjectId(null);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        if (visibleIds.length === 0) return;
        const idx = visibleIds.indexOf(selectedProjectId);
        if (idx < 0) return;
        const dir = e.key === "ArrowLeft" ? -1 : 1;
        const nextIdx = (idx + dir + visibleIds.length) % visibleIds.length;
        setSelectedProjectId(visibleIds[nextIdx]);
        setPreviewMode("desktop");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedProjectId, visibleProjectIdsKey]);

  // Listen for project jump events from TechStack
  useEffect(() => {
    const onOpenProjectEvent = (event: Event) => {
      const customEvent = event as CustomEvent<{ projectId?: string }>;
      const targetId = customEvent.detail?.projectId;
      if (!targetId) return;
      setActiveFilter("all");
      setHighlightedProjectId(targetId);
      setTimeout(() => {
        const el = document.getElementById(`project-card-${targetId}`);
        if (el) {
          el.scrollIntoView({
            behavior: shouldReduceMotion ? "auto" : "smooth",
            block: "center",
          });
        }
      }, 60);
      setTimeout(() => {
        setHighlightedProjectId((prev) => (prev === targetId ? null : prev));
      }, 2200);
    };

    window.addEventListener("omar-focus-project", onOpenProjectEvent);
    return () => window.removeEventListener("omar-focus-project", onOpenProjectEvent);
  }, [shouldReduceMotion]);

  return (
    <section
      id="proyectos"
      className="relative py-24 px-4 sm:px-6 border-t border-[var(--border)] bg-transparent font-sans"
    >
      <div className="max-w-7xl mx-auto relative z-10">
        {/* Stacked Section Header */}
        <div className="max-w-2xl mb-10">
          <motion.h2
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
            className="text-3xl md:text-5xl font-bold tracking-tight text-[var(--foreground)] mb-4 leading-[1.08]"
          >
            {t.projects.title[language]}
          </motion.h2>
          <motion.p
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45, delay: 0.06, ease: [0.23, 1, 0.32, 1] }}
            className="text-[var(--text-secondary)] text-base md:text-lg leading-relaxed max-w-[60ch]"
          >
            {t.projects.subtitle[language]}
          </motion.p>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label={language === "es" ? "Filtrar proyectos por tipo" : "Filter projects by type"}
          className="flex flex-wrap items-center gap-2 mb-10"
        >
          {filterOptions.map((option) => {
            const isSelected = activeFilter === option.key;
            return (
              <button
                key={option.key}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveFilter(option.key)}
                className={`relative tap-feedback min-h-[40px] px-4 py-2 rounded-full text-sm font-semibold transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                  isSelected
                    ? "text-white"
                    : "text-[var(--text-secondary)] bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--border-strong)] hover:text-[var(--foreground)]"
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="projects-filter-pill"
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 380, damping: 30 }
                    }
                    className="absolute inset-0 rounded-full bg-[var(--accent)] -z-10 shadow-sm"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-2">
                  <span>{option.label}</span>
                  <span
                    className={`text-xs font-mono px-1.5 py-0.5 rounded-full ${
                      isSelected
                        ? "bg-black/20 text-white"
                        : "bg-[var(--surface-subtle)] text-[var(--text-muted)]"
                    }`}
                  >
                    {option.count}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Asymmetric Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {visibleProjects.map((project, index) => {
            const spanClass = getBentoSpan(index, visibleProjects.length);
            const toneStyle = TONE_MAP[project.tone];
            const isFullWidth = spanClass === "lg:col-span-12";
            const isHighlighted = highlightedProjectId === project.id;

            return (
              <motion.article
                id={`project-card-${project.id}`}
                key={`${activeFilter}-${project.id}`}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 18, scale: 0.985 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: 0.4,
                  delay: Math.min((index % 2) * 0.06, 0.12),
                  ease: [0.23, 1, 0.32, 1],
                }}
                className={`${spanClass} surface-card surface-card-interactive group rounded-2xl p-5 sm:p-6 flex flex-col gap-5 transition-all duration-300 ${
                  isFullWidth ? "lg:grid lg:grid-cols-12 lg:items-center lg:gap-8" : ""
                } ${isHighlighted ? "ring-2 ring-[var(--accent)] border-[var(--accent)]" : ""}`}
              >
                {/* Interactive 3D Tilt Stage */}
                <InteractiveProjectStage
                  project={project}
                  isFullWidth={isFullWidth}
                  stageClass={toneStyle.stage}
                  previewLabel={t.projects.preview[language]}
                  onOpenPreview={openPreview}
                />

                {/* Project Info & Bottom-Pinned Actions */}
                <div
                  className={`${
                    isFullWidth ? "lg:col-span-5" : ""
                  } flex-1 flex flex-col gap-3 pt-1`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-md border text-[11px] font-semibold uppercase tracking-wider ${toneStyle.badge}`}
                    >
                      {project.category}
                    </span>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--foreground)] leading-tight group-hover:text-[var(--accent)] transition-colors duration-200">
                    {project.title}
                  </h3>

                  <p className="text-sm sm:text-[15px] text-[var(--text-secondary)] leading-relaxed">
                    {project.description}
                  </p>

                  {/* Tech Stack Chips */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 rounded-md text-xs font-medium bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--text-secondary)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Pinned CTA & Quick Preview Row */}
                  <div className="mt-auto pt-4 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {project.link ? (
                        <a
                          href={project.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="tap-feedback inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent)] hover:text-[var(--accent-hover)] whitespace-nowrap rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                        >
                          <span>{t.projects.visit[language]}</span>
                          <span className="w-6 h-6 rounded-full bg-[var(--accent-soft)] flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                            <ArrowUpRight size={13} weight="bold" aria-hidden="true" />
                          </span>
                        </a>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)]">
                          <LockSimple size={14} weight="bold" aria-hidden="true" />
                          <span>{t.projects.internal[language]}</span>
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => openPreview(project)}
                        className="tap-feedback inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] hover:border-[var(--border-strong)] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--foreground)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                      >
                        <Eye size={13} weight="duotone" aria-hidden="true" />
                        <span>{t.projects.preview[language]}</span>
                      </button>
                    </div>

                    {getDisplayDomain(project.link) && (
                      <span className="text-xs font-mono text-[var(--text-muted)] truncate max-w-[160px]">
                        {getDisplayDomain(project.link)}
                      </span>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Interactive Project Preview Modal (Portaled above fixed Navbar) */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {selectedProject && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                onClick={closePreview}
                role="dialog"
                aria-modal="true"
                aria-label={selectedProject.title}
                className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
              >
            <motion.div
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 10 }}
              animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 6 }}
              transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="surface-card w-full max-w-4xl rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90dvh]"
            >
              {/* Modal Top Bar */}
              <div className="px-5 py-4 border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-md border text-[11px] font-semibold uppercase tracking-wider shrink-0 ${
                      TONE_MAP[selectedProject.tone].badge
                    }`}
                  >
                    {selectedProject.category}
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-[var(--foreground)] truncate">
                    {selectedProject.title}
                  </h3>
                </div>

                <div className="flex items-center gap-2 ml-auto">
                  {selectedProject.mobileImage && (
                    <div className="flex items-center p-1 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)]">
                      <button
                        type="button"
                        onClick={() => setPreviewMode("desktop")}
                        className={`relative px-2.5 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                          previewMode === "desktop"
                            ? "text-white"
                            : "text-[var(--text-secondary)] hover:text-[var(--foreground)]"
                        }`}
                      >
                        {previewMode === "desktop" && (
                          <motion.span
                            layoutId="modal-device-pill"
                            transition={
                              shouldReduceMotion
                                ? { duration: 0 }
                                : { type: "spring", stiffness: 400, damping: 32 }
                            }
                            className="absolute inset-0 rounded-lg bg-[var(--accent)]"
                          />
                        )}
                        <Desktop size={13} weight="bold" className="relative z-10" />
                        <span className="relative z-10">{t.projects.desktopView[language]}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPreviewMode("mobile")}
                        className={`relative px-2.5 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                          previewMode === "mobile"
                            ? "text-white"
                            : "text-[var(--text-secondary)] hover:text-[var(--foreground)]"
                        }`}
                      >
                        {previewMode === "mobile" && (
                          <motion.span
                            layoutId="modal-device-pill"
                            transition={
                              shouldReduceMotion
                                ? { duration: 0 }
                                : { type: "spring", stiffness: 400, damping: 32 }
                            }
                            className="absolute inset-0 rounded-lg bg-[var(--accent)]"
                          />
                        )}
                        <DeviceMobile size={13} weight="bold" className="relative z-10" />
                        <span className="relative z-10">{t.projects.mobileView[language]}</span>
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={closePreview}
                    aria-label={t.projects.closePreview[language]}
                    className="tap-feedback w-9 h-9 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] hover:border-[var(--border-strong)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--foreground)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                  >
                    <X size={17} weight="bold" />
                  </button>
                </div>
              </div>

              {/* Modal Visual Viewport */}
              <div
                className={`relative w-full aspect-[16/9] max-h-[55dvh] p-4 sm:p-6 flex items-center justify-center overflow-hidden ${
                  TONE_MAP[selectedProject.tone].stage
                }`}
              >
                <AnimatePresence mode="wait">
                  {selectedProject.presentation === "mobile-mockup" ||
                  (previewMode === "mobile" && selectedProject.mobileImage) ? (
                    <motion.div
                      key={`${selectedProject.id}-mobile`}
                      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
                      animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
                      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                      className="h-full max-h-[420px] aspect-[9/19.2] drop-shadow-2xl"
                    >
                      <AndroidDeviceFrame
                        src={
                          selectedProject.presentation === "mobile-mockup"
                            ? selectedProject.image
                            : (selectedProject.mobileImage as string)
                        }
                        alt={`${selectedProject.title} mobile view`}
                        sizes="320px"
                      />
                    </motion.div>
                  ) : (
                    <motion.div
                      key={`${selectedProject.id}-desktop`}
                      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
                      animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
                      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
                      transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                      className="relative w-full h-full rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--surface)] shadow-lg"
                    >
                      <Image
                        src={selectedProject.image}
                        alt={selectedProject.title}
                        fill
                        sizes="(max-width: 1024px) 95vw, 850px"
                        className={
                          selectedProject.objectFit === "contain"
                            ? "object-contain p-3 bg-white"
                            : "object-cover object-top"
                        }
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Modal Body & Navigation Footer */}
              <div className="p-5 sm:p-6 flex flex-col gap-4 overflow-y-auto">
                <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                  {selectedProject.description}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {selectedProject.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 rounded-md text-xs font-medium bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--text-secondary)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="pt-3 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => navigateModal(-1)}
                      aria-label={t.projects.prev[language]}
                      className="tap-feedback min-h-[38px] px-3 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] hover:border-[var(--border-strong)] inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--foreground)] cursor-pointer"
                    >
                      <CaretLeft size={14} weight="bold" />
                      <span>{language === "es" ? "Anterior" : "Prev"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateModal(1)}
                      aria-label={t.projects.next[language]}
                      className="tap-feedback min-h-[38px] px-3 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] hover:border-[var(--border-strong)] inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--foreground)] cursor-pointer"
                    >
                      <span>{language === "es" ? "Siguiente" : "Next"}</span>
                      <CaretRight size={14} weight="bold" />
                    </button>
                  </div>

                  {selectedProject.link ? (
                    <a
                      href={selectedProject.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tap-feedback inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-[var(--accent)] hover:bg-[var(--accent-hover)] transition-colors"
                    >
                      <span>{t.projects.visit[language]}</span>
                      <ArrowUpRight size={15} weight="bold" aria-hidden="true" />
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)]">
                      <LockSimple size={14} weight="bold" aria-hidden="true" />
                      <span>{t.projects.internal[language]}</span>
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
          document.body
        )}
    </section>
  );
}
