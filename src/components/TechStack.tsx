"use client";

import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import {
  Atom,
  Browser,
  Palette,
  Code,
  Terminal,
  Cpu,
  Database,
  Cloud,
  Globe,
  GitBranch,
  Gear,
  Robot,
  Brain,
  ArrowsClockwise,
  Link as LinkIcon,
  Sparkle,
  Stack,
  HardDrives,
  CloudCheck,
  Lightning,
  DeviceMobile,
  CheckSquare,
  ArrowUpRight,
  X,
} from "@phosphor-icons/react";
import { useLanguage } from "@/context/LanguageContext";

type LevelFilter = "all" | "advanced" | "solid";

interface ProjectRef {
  id: string;
  label: string;
}

interface TechItem {
  name: string;
  level: string;
  isAdvanced?: boolean;
  icon: React.ReactNode;
  note: { es: string; en: string };
  projects?: ProjectRef[];
}

type DomainTone = "cobalt" | "emerald" | "amber" | "sky";

interface Category {
  id: string;
  title: string;
  description: string;
  tone: DomainTone;
  domainIcon: React.ReactNode;
  items: TechItem[];
}

const DOMAIN_STYLES: Record<
  DomainTone,
  {
    accentBar: string;
    iconBox: string;
    iconColor: string;
    pill: string;
    activeRing: string;
  }
> = {
  cobalt: {
    accentBar: "bg-blue-500",
    iconBox: "bg-blue-500/12 border-blue-500/25 text-blue-600 dark:text-blue-400",
    iconColor: "text-blue-600 dark:text-blue-400",
    pill: "bg-blue-500/12 text-blue-700 dark:text-blue-300 border-blue-500/25",
    activeRing: "border-blue-500 bg-blue-500/10",
  },
  emerald: {
    accentBar: "bg-emerald-500",
    iconBox: "bg-emerald-500/12 border-emerald-500/25 text-emerald-600 dark:text-emerald-400",
    iconColor: "text-emerald-600 dark:text-emerald-400",
    pill: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
    activeRing: "border-emerald-500 bg-emerald-500/10",
  },
  amber: {
    accentBar: "bg-orange-500",
    iconBox: "bg-orange-500/12 border-orange-500/25 text-orange-600 dark:text-orange-400",
    iconColor: "text-orange-600 dark:text-orange-400",
    pill: "bg-orange-500/12 text-orange-700 dark:text-orange-300 border-orange-500/25",
    activeRing: "border-orange-500 bg-orange-500/10",
  },
  sky: {
    accentBar: "bg-sky-500",
    iconBox: "bg-sky-500/12 border-sky-500/25 text-sky-600 dark:text-sky-400",
    iconColor: "text-sky-600 dark:text-sky-400",
    pill: "bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/25",
    activeRing: "border-sky-500 bg-sky-500/10",
  },
};

export default function TechStack() {
  const { language, t } = useLanguage();
  const shouldReduceMotion = useReducedMotion();
  const [levelFilter, setLevelFilter] = useState<LevelFilter>("all");
  const [selectedTech, setSelectedTech] = useState<{
    categoryId: string;
    item: TechItem;
  } | null>(null);

  const categories: Category[] = [
    {
      id: "frontend",
      title: t.techStack.categories.frontend[language],
      description: t.techStack.descriptions.frontend[language],
      tone: "cobalt",
      domainIcon: <Stack size={22} weight="duotone" />,
      items: [
        {
          name: "React",
          level: t.techStack.levels.solid[language],
          icon: <Atom size={18} weight="duotone" />,
          note: {
            es: "Arquitectura de interfaces modulares, estados complejos e interacciones en tiempo real.",
            en: "Modular UI architecture, complex state flows, and real-time interactions.",
          },
          projects: [
            { id: "01", label: "ASP Live (Landing)" },
            { id: "11", label: "Valkar C.A." },
            { id: "12", label: "Analista de Pagos ERP" },
          ],
        },
        {
          name: "Next.js",
          level: t.techStack.levels.advanced[language],
          isAdvanced: true,
          icon: <Browser size={18} weight="duotone" />,
          note: {
            es: "App Router, Server Components, rutas API y optimización de SEO y rendimiento.",
            en: "App Router, Server Components, API routes, and SEO performance optimization.",
          },
          projects: [
            { id: "02", label: "ASP Live App" },
            { id: "07", label: "Proyecto Nehemías" },
            { id: "05", label: "Grupo Serex" },
          ],
        },
        {
          name: "TypeScript",
          level: t.techStack.levels.advanced[language],
          isAdvanced: true,
          icon: <Code size={18} weight="duotone" />,
          note: {
            es: "Tipado estricto de dominio, contratos API seguros y bases de código escalables.",
            en: "Strict domain typing, safe API contracts, and maintainable codebases.",
          },
          projects: [
            { id: "01", label: "ASP Live (Landing)" },
            { id: "02", label: "ASP Live App" },
            { id: "08", label: "Unidos" },
          ],
        },
        {
          name: "JavaScript",
          level: t.techStack.levels.advanced[language],
          isAdvanced: true,
          icon: <Code size={18} weight="duotone" />,
          note: {
            es: "Lógica de cliente avanzada, Canvas 2D interactivo y manipulación eficiente del DOM.",
            en: "Advanced client logic, interactive 2D Canvas, and fast DOM interactions.",
          },
          projects: [
            { id: "03", label: "Pizza Builder" },
            { id: "04", label: "Arma tu Antojo" },
            { id: "06", label: "Super Samán App" },
          ],
        },
        {
          name: "React Native / Expo",
          level: t.techStack.levels.solid[language],
          icon: <DeviceMobile size={18} weight="duotone" />,
          note: {
            es: "Aplicaciones móviles offline-first con SQLite local, audio y experiencia nativa.",
            en: "Offline-first mobile apps with local SQLite, audio streaming, and native UX.",
          },
          projects: [{ id: "10", label: "Radio Kabod App" }],
        },
        {
          name: "Tailwind CSS",
          level: t.techStack.levels.solid[language],
          icon: <Palette size={18} weight="duotone" />,
          note: {
            es: "Sistemas de diseño consistentes, temas claro/oscuro y layouts responsivos sin fricción.",
            en: "Consistent design systems, light/dark theming, and crisp responsive layouts.",
          },
          projects: [
            { id: "11", label: "Valkar C.A." },
            { id: "09", label: "Kabod 102.1 FM" },
            { id: "12", label: "Analista de Pagos ERP" },
          ],
        },
        {
          name: "Angular",
          level: t.techStack.levels.solid[language],
          icon: <Code size={18} weight="duotone" />,
          note: {
            es: "Aplicaciones empresariales estructuradas con TypeScript, formularios reactivos y servicios.",
            en: "Structured enterprise apps with TypeScript, reactive forms, and modular services.",
          },
        },
        {
          name: "WordPress",
          level: t.techStack.levels.solid[language],
          icon: <Globe size={18} weight="duotone" />,
          note: {
            es: "Sitios corporativos y tiendas administrables con WooCommerce y SEO técnico.",
            en: "Corporate sites and manageable online stores with WooCommerce and technical SEO.",
          },
        },
      ],
    },
    {
      id: "backend",
      title: t.techStack.categories.backend[language],
      description: t.techStack.descriptions.backend[language],
      tone: "emerald",
      domainIcon: <HardDrives size={22} weight="duotone" />,
      items: [
        {
          name: "Node.js",
          level: t.techStack.levels.solid[language],
          icon: <Terminal size={18} weight="duotone" />,
          note: {
            es: "Servicios backend, webhooks, automatizaciones y procesamiento de datos en servidor.",
            en: "Backend services, webhooks, automations, and server-side processing.",
          },
        },
        {
          name: "Express.js",
          level: t.techStack.levels.solid[language],
          icon: <Cpu size={18} weight="duotone" />,
          note: {
            es: "APIs REST rápidas con validación, autenticación y arquitectura modular.",
            en: "Fast REST APIs with validation, authentication, and modular routing.",
          },
          projects: [{ id: "07", label: "Proyecto Nehemías" }],
        },
        {
          name: "PostgreSQL",
          level: t.techStack.levels.solid[language],
          icon: <Database size={18} weight="duotone" />,
          note: {
            es: "Modelado relacional, integridad transaccional para inventarios, pagos y auditoría.",
            en: "Relational modeling and transactional integrity for inventory, payments, and audits.",
          },
          projects: [{ id: "07", label: "Proyecto Nehemías" }],
        },
        {
          name: "Supabase",
          level: t.techStack.levels.solid[language],
          icon: <Database size={18} weight="duotone" />,
          note: {
            es: "Base de datos Postgres, Auth, RLS y sincronización entre ERP y tienda en línea.",
            en: "Postgres database, Auth, RLS, and real-time sync between ERP and storefront.",
          },
          projects: [
            { id: "11", label: "Valkar C.A." },
            { id: "12", label: "Analista de Pagos ERP" },
            { id: "08", label: "Unidos" },
          ],
        },
        {
          name: "Prisma",
          level: t.techStack.levels.solid[language],
          icon: <Database size={18} weight="duotone" />,
          note: {
            es: "ORM tipado y migraciones seguras para consultas complejas en TypeScript.",
            en: "Type-safe ORM and schema migrations for complex TypeScript queries.",
          },
          projects: [{ id: "07", label: "Proyecto Nehemías" }],
        },
        {
          name: "MySQL",
          level: t.techStack.levels.solid[language],
          icon: <Database size={18} weight="duotone" />,
          note: {
            es: "Diseño y optimización de consultas en sistemas administrativos y comercios.",
            en: "Schema design and query tuning for retail and administrative systems.",
          },
        },
        {
          name: "Python",
          level: t.techStack.levels.solid[language],
          icon: <Code size={18} weight="duotone" />,
          note: {
            es: "Scripts de análisis, automatización de precios, scraping ético y flujos de datos.",
            en: "Automation scripts, pricing analysis, and structured data workflows.",
          },
        },
        {
          name: "Java",
          level: t.techStack.levels.solid[language],
          icon: <Cpu size={18} weight="duotone" />,
          note: {
            es: "Programación orientada a objetos, estructuras de datos y base algorítmica.",
            en: "Object-oriented architecture, data structures, and algorithmic foundations.",
          },
        },
      ],
    },
    {
      id: "infra",
      title: t.techStack.categories.infra[language],
      description: t.techStack.descriptions.infra[language],
      tone: "amber",
      domainIcon: <CloudCheck size={22} weight="duotone" />,
      items: [
        {
          name: "Vercel",
          level: t.techStack.levels.advanced[language],
          isAdvanced: true,
          icon: <Globe size={18} weight="duotone" />,
          note: {
            es: "Despliegues de producción instantáneos, previews por rama y funciones serverless.",
            en: "Instant production deployments, branch previews, and serverless functions.",
          },
          projects: [
            { id: "11", label: "Valkar C.A." },
            { id: "09", label: "Kabod 102.1 FM" },
            { id: "05", label: "Grupo Serex" },
          ],
        },
        {
          name: "Firebase",
          level: t.techStack.levels.advanced[language],
          isAdvanced: true,
          icon: <Database size={18} weight="duotone" />,
          note: {
            es: "Autenticación, Firestore en tiempo real y sincronización para apps en vivo.",
            en: "Authentication, real-time Firestore, and live event synchronization.",
          },
          projects: [{ id: "02", label: "ASP Live App" }],
        },
        {
          name: "Git / GitHub",
          level: t.techStack.levels.advanced[language],
          isAdvanced: true,
          icon: <GitBranch size={18} weight="duotone" />,
          note: {
            es: "Flujos con ramas, revisión de cambios, control de versiones y automatización.",
            en: "Branch workflows, clean commit history, pull requests, and automation.",
          },
        },
        {
          name: "Cloudflare R2",
          level: t.techStack.levels.solid[language],
          icon: <Cloud size={18} weight="duotone" />,
          note: {
            es: "Almacenamiento de objetos y pistas multitrack de audio sin costos de egreso.",
            en: "Object storage and audio multitrack delivery without egress fees.",
          },
          projects: [{ id: "02", label: "ASP Live App" }],
        },
        {
          name: "CI/CD Pipelines",
          level: t.techStack.levels.solid[language],
          icon: <ArrowsClockwise size={18} weight="duotone" />,
          note: {
            es: "Validación automática de lint, compilación y publicación continua en producción.",
            en: "Automated lint, build checks, and continuous production releases.",
          },
        },
        {
          name: "Playwright",
          level: t.techStack.levels.solid[language],
          icon: <CheckSquare size={18} weight="duotone" />,
          note: {
            es: "Pruebas end-to-end, inspección visual multi-viewport y validación de flujos críticos.",
            en: "End-to-end testing, multi-viewport visual verification, and critical flow checks.",
          },
        },
      ],
    },
    {
      id: "automation",
      title: t.techStack.categories.automation[language],
      description: t.techStack.descriptions.automation[language],
      tone: "sky",
      domainIcon: <Lightning size={22} weight="duotone" />,
      items: [
        {
          name: "Claude (Anthropic)",
          level: t.techStack.levels.advanced[language],
          isAdvanced: true,
          icon: <Sparkle size={18} weight="duotone" />,
          note: {
            es: "Ingeniería asistida por agentes, análisis de documentos y generación estructurada.",
            en: "Agentic software workflows, document parsing, and structured generation.",
          },
        },
        {
          name: "ThinköAI",
          level: t.techStack.levels.advanced[language],
          isAdvanced: true,
          icon: <Brain size={18} weight="duotone" />,
          note: {
            es: "Diseño de flujos inteligentes y extracción automática de datos operativos.",
            en: "Smart workflow orchestration and automated operational data extraction.",
          },
        },
        {
          name: "n8n",
          level: t.techStack.levels.solid[language],
          icon: <Gear size={18} weight="duotone" />,
          note: {
            es: "Automatizaciones conectando WhatsApp, Notion, monitoreo de precios y alertas.",
            en: "Workflow automations connecting WhatsApp, Notion, price monitors, and alerts.",
          },
        },
        {
          name: "Agentes de IA",
          level: t.techStack.levels.solid[language],
          icon: <Robot size={18} weight="duotone" />,
          note: {
            es: "Asistentes integrados para importar ventas, clasificar facturas y asistir operaciones.",
            en: "Embedded assistants for sales imports, invoice parsing, and daily operations.",
          },
          projects: [{ id: "12", label: "Analista de Pagos ERP" }],
        },
        {
          name: "Integraciones API",
          level: t.techStack.levels.solid[language],
          icon: <LinkIcon size={18} weight="duotone" />,
          note: {
            es: "Sincronización de tasa BCV, notificaciones, pasarelas y webhooks externos.",
            en: "BCV exchange-rate feeds, notifications, payment gateways, and webhooks.",
          },
          projects: [
            { id: "11", label: "Valkar C.A." },
            { id: "12", label: "Analista de Pagos ERP" },
          ],
        },
      ],
    },
  ];

  const handleProjectJump = (projectId: string) => {
    window.dispatchEvent(new CustomEvent("omar-focus-project", { detail: { projectId } }));
  };

  const levelFilters: { key: LevelFilter; label: string }[] = [
    { key: "all", label: t.techStack.levels.all[language] },
    { key: "advanced", label: t.techStack.levels.advanced[language] },
    { key: "solid", label: t.techStack.levels.solid[language] },
  ];

  return (
    <section
      id="tech-stack"
      className="relative py-24 px-4 sm:px-6 border-t border-[var(--border)] bg-transparent font-sans"
    >
      <div className="max-w-7xl mx-auto relative z-10">
        {/* Stacked Section Header */}
        <div className="max-w-2xl mb-8">
          <motion.h2
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
            className="text-3xl md:text-5xl font-bold tracking-tight text-[var(--foreground)] mb-4 leading-[1.08]"
          >
            {t.techStack.title[language]}
          </motion.h2>
          <motion.p
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45, delay: 0.06, ease: [0.23, 1, 0.32, 1] }}
            className="text-[var(--text-secondary)] text-base md:text-lg leading-relaxed max-w-[60ch]"
          >
            {t.techStack.subtitle[language]}
          </motion.p>
        </div>

        {/* Interactive Proficiency Filter + Hint */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div
            role="tablist"
            aria-label={language === "es" ? "Filtrar por nivel" : "Filter by proficiency"}
            className="flex flex-wrap items-center gap-2"
          >
            {levelFilters.map((filter) => {
              const isSelected = levelFilter === filter.key;
              return (
                <button
                  key={filter.key}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setLevelFilter(filter.key)}
                  className={`relative tap-feedback min-h-[38px] px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                    isSelected
                      ? "text-white"
                      : "text-[var(--text-secondary)] bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--border-strong)] hover:text-[var(--foreground)]"
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="stack-level-pill"
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 380, damping: 30 }
                      }
                      className="absolute inset-0 rounded-full bg-[var(--accent)] -z-10 shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{filter.label}</span>
                </button>
              );
            })}
          </div>

          <span className="text-xs font-medium text-[var(--text-muted)]">
            {t.techStack.clickHint[language]}
          </span>
        </div>

        {/* Architectural Horizontal Capability Lanes */}
        <div className="flex flex-col gap-5">
          {categories.map((category, idx) => {
            const style = DOMAIN_STYLES[category.tone];
            const activeTray =
              selectedTech?.categoryId === category.id ? selectedTech.item : null;

            return (
              <motion.div
                key={category.id}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.45,
                  delay: Math.min(idx * 0.05, 0.15),
                  ease: [0.23, 1, 0.32, 1],
                }}
                className="surface-card rounded-2xl p-6 sm:p-7 relative overflow-hidden"
              >
                {/* Animated Left Chromatic Drafting Stripe */}
                <motion.div
                  aria-hidden="true"
                  initial={shouldReduceMotion ? false : { scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.55, delay: 0.1, ease: [0.23, 1, 0.32, 1] }}
                  className={`absolute left-0 top-0 bottom-0 w-1 origin-top ${style.accentBar}`}
                />

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
                  {/* Left Domain Identity */}
                  <div className="lg:col-span-4 flex items-start gap-4">
                    <div
                      className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${style.iconBox}`}
                      aria-hidden="true"
                    >
                      {category.domainIcon}
                    </div>
                    <div className="flex flex-col gap-1">
                      <h3 className="text-lg sm:text-xl font-bold text-[var(--foreground)] leading-snug">
                        {category.title}
                      </h3>
                      <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                        {category.description}
                      </p>
                    </div>
                  </div>

                  {/* Right Interactive Technology Chips Grid */}
                  <div className="lg:col-span-8 flex flex-col gap-3">
                    <div className="grid grid-cols-1 min-[440px]:grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
                      {category.items.map((item) => {
                        const matchesFilter =
                          levelFilter === "all" ||
                          (levelFilter === "advanced" && item.isAdvanced) ||
                          (levelFilter === "solid" && !item.isAdvanced);
                        const isSelected = activeTray?.name === item.name;

                        return (
                          <button
                            key={item.name}
                            type="button"
                            onClick={() =>
                              setSelectedTech((prev) =>
                                prev?.item.name === item.name
                                  ? null
                                  : { categoryId: category.id, item }
                              )
                            }
                            aria-expanded={isSelected}
                            className={`tap-feedback text-left flex items-center gap-3 p-3 rounded-xl border transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                              isSelected
                                ? style.activeRing
                                : "bg-[var(--surface-subtle)] border-[var(--border)] hover:border-[var(--border-strong)] hover:-translate-y-0.5"
                            } ${matchesFilter ? "opacity-100 scale-100" : "opacity-35 scale-[0.97]"}`}
                          >
                            <div className={`shrink-0 ${style.iconColor}`} aria-hidden="true">
                              {item.icon}
                            </div>
                            <div className="min-w-0 flex flex-col gap-0.5">
                              <span className="text-sm font-semibold text-[var(--foreground)] leading-snug">
                                {item.name}
                              </span>
                              <span
                                className={`inline-flex w-fit text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded border ${
                                  item.isAdvanced
                                    ? style.pill
                                    : "bg-[var(--surface)] text-[var(--text-muted)] border-[var(--border)]"
                                }`}
                              >
                                {item.level}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Expanding Applied-Projects Detail Tray */}
                    <AnimatePresence mode="wait">
                      {activeTray && (
                        <motion.div
                          key={activeTray.name}
                          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                          animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                          transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                          className="p-4 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-strong)] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-2">
                              <span className={`text-sm font-bold ${style.iconColor}`}>
                                {activeTray.name}
                              </span>
                              <span className="text-xs text-[var(--text-muted)]">
                                {activeTray.level}
                              </span>
                            </div>
                            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                              {activeTray.note[language]}
                            </p>
                            {activeTray.projects && activeTray.projects.length > 0 && (
                              <div className="flex flex-wrap items-center gap-2 pt-1">
                                <span className="text-xs font-semibold text-[var(--text-muted)]">
                                  {t.techStack.usedIn[language]}
                                </span>
                                {activeTray.projects.map((proj) => (
                                  <button
                                    key={proj.id}
                                    type="button"
                                    onClick={() => handleProjectJump(proj.id)}
                                    className="tap-feedback inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent-border)] text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white transition-colors cursor-pointer"
                                  >
                                    <span>{proj.label}</span>
                                    <ArrowUpRight size={12} weight="bold" aria-hidden="true" />
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => setSelectedTech(null)}
                            aria-label={language === "es" ? "Cerrar detalle" : "Close detail"}
                            className="self-start sm:self-center w-8 h-8 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--foreground)] cursor-pointer shrink-0"
                          >
                            <X size={14} weight="bold" />
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
