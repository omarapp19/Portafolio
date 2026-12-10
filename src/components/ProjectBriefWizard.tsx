"use client";

import { useState, useRef, useSyncExternalStore } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  AppWindow,
  ArrowLeft,
  ArrowRight,
  ChartBar,
  Check,
  CheckCircle,
  ClipboardText,
  Copy,
  DeviceMobile,
  DownloadSimple,
  Globe,
  PaperPlaneTilt,
  Robot,
  ShoppingBag,
  Trash,
  WhatsappLogo,
} from "@phosphor-icons/react";
import { useLanguage } from "@/context/LanguageContext";
import {
  BRAND_STATUS_OPTIONS,
  BUDGET_OPTIONS,
  FEATURE_OPTIONS,
  INITIAL_BRIEF_DATA,
  INTEGRATION_OPTIONS,
  PROJECT_STAGE_OPTIONS,
  PROJECT_TYPE_OPTIONS,
  ProjectBriefFormData,
  TIMELINE_OPTIONS,
  VISUAL_STYLE_OPTIONS,
  findOptionLabels,
  generateBriefMarkdown,
} from "@/lib/brief";

const DRAFT_STORAGE_KEY = "omar_portfolio_project_brief_draft_v2";
const DRAFT_EVENT = "omar-brief-draft-change";

let cachedDraftRaw: string | null = null;
let cachedDraftObj: ProjectBriefFormData = INITIAL_BRIEF_DATA;

function subscribeDraft(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(DRAFT_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(DRAFT_EVENT, callback);
  };
}

function getDraftSnapshot(): ProjectBriefFormData {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) {
      cachedDraftRaw = null;
      cachedDraftObj = INITIAL_BRIEF_DATA;
      return INITIAL_BRIEF_DATA;
    }
    if (raw === cachedDraftRaw) {
      return cachedDraftObj;
    }
    const parsed = JSON.parse(raw) as Partial<ProjectBriefFormData>;
    cachedDraftRaw = raw;
    cachedDraftObj = { ...INITIAL_BRIEF_DATA, ...parsed };
    return cachedDraftObj;
  } catch {
    return cachedDraftObj;
  }
}

function getDraftServerSnapshot(): ProjectBriefFormData {
  return INITIAL_BRIEF_DATA;
}

function writeDraft(next: ProjectBriefFormData) {
  const serialized = JSON.stringify(next);
  cachedDraftRaw = serialized;
  cachedDraftObj = next;
  try {
    localStorage.setItem(DRAFT_STORAGE_KEY, serialized);
  } catch {
    // Ignorar errores de cuota
  }
  window.dispatchEvent(new Event(DRAFT_EVENT));
}

function clearDraftStorage() {
  cachedDraftRaw = null;
  cachedDraftObj = INITIAL_BRIEF_DATA;
  try {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    // Ignorar
  }
  window.dispatchEvent(new Event(DRAFT_EVENT));
}

interface StepConfig {
  id: number;
  title: { es: string; en: string };
  short: { es: string; en: string };
}

const STEPS: StepConfig[] = [
  {
    id: 1,
    title: { es: "Tu negocio y contacto", en: "Your business & contact" },
    short: { es: "1. Tu negocio", en: "1. Business" },
  },
  {
    id: 2,
    title: { es: "Qué vamos a construir", en: "What we are building" },
    short: { es: "2. Proyecto y funciones", en: "2. Project & features" },
  },
  {
    id: 3,
    title: { es: "Detalles finales y envío", en: "Final details & submit" },
    short: { es: "3. Plazo y envío", en: "3. Timeline & submit" },
  },
];

const PROJECT_TYPE_ICONS: Record<string, React.ReactNode> = {
  landing: <Globe size={18} weight="duotone" />,
  ecommerce: <ShoppingBag size={18} weight="duotone" />,
  webapp_saas: <AppWindow size={18} weight="duotone" />,
  erp_internal: <ChartBar size={18} weight="duotone" />,
  mobile_app: <DeviceMobile size={18} weight="duotone" />,
  automation_ai: <Robot size={18} weight="duotone" />,
};

interface SubmitResult {
  briefId: string;
  emailSent: boolean;
  localFallback?: boolean;
  markdown: string;
  message: string;
}

export default function ProjectBriefWizard() {
  const { language } = useLanguage();
  const shouldReduceMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);

  const [step, setStep] = useState(1);
  const formData = useSyncExternalStore(
    subscribeDraft,
    getDraftSnapshot,
    getDraftServerSnapshot
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [submitError, setSubmitError] = useState("");
  const [submitResult, setSubmitResult] = useState<SubmitResult | null>(null);
  const [copied, setCopied] = useState(false);

  const ensureCardVisible = () => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < 96 || rect.top > window.innerHeight * 0.55) {
      el.scrollIntoView({
        behavior: shouldReduceMotion ? "auto" : "smooth",
        block: "start",
      });
    }
  };

  const updateField = <K extends keyof ProjectBriefFormData>(
    key: K,
    value: ProjectBriefFormData[K]
  ) => {
    writeDraft({ ...formData, [key]: value });
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const toggleArrayItem = (
    key: "projectTypes" | "features" | "visualStyles" | "integrations",
    value: string
  ) => {
    const current = formData[key];
    let next: string[];
    if (key === "integrations") {
      if (value === "none") {
        next = current.includes("none") ? [] : ["none"];
      } else {
        const withoutNone = current.filter((item) => item !== "none");
        next = withoutNone.includes(value)
          ? withoutNone.filter((item) => item !== value)
          : [...withoutNone, value];
      }
    } else {
      next = current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value];
    }
    writeDraft({ ...formData, [key]: next });

    if (errors[key]) {
      setErrors((prev) => {
        const nextErrs = { ...prev };
        delete nextErrs[key];
        return nextErrs;
      });
    }
  };

  const validateStep = (targetStep: number): boolean => {
    const nextErrors: Record<string, string> = {};

    if (targetStep === 1) {
      if (!formData.clientName.trim()) {
        nextErrors.clientName =
          language === "es" ? "Escribe tu nombre completo." : "Please enter your full name.";
      }
      if (!formData.businessActivity.trim()) {
        nextErrors.businessActivity =
          language === "es"
            ? "Indica brevemente a qué se dedica tu negocio."
            : "Briefly describe what your business does.";
      }
      if (!formData.email.trim()) {
        nextErrors.email =
          language === "es" ? "Tu correo es obligatorio." : "Your email is required.";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
        nextErrors.email =
          language === "es" ? "Ingresa un correo válido." : "Please enter a valid email.";
      }
    }

    if (targetStep === 2) {
      if (formData.projectTypes.length === 0) {
        nextErrors.projectTypes =
          language === "es"
            ? "Elige al menos un tipo de proyecto."
            : "Choose at least one project type.";
      }
      if (!formData.mainGoal.trim()) {
        nextErrors.mainGoal =
          language === "es"
            ? "Cuéntame en una línea qué quieres lograr."
            : "Briefly describe what you want to achieve.";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNext = () => {
    if (!validateStep(step)) return;
    setStep((prev) => Math.min(STEPS.length, prev + 1));
    ensureCardVisible();
  };

  const handlePrev = () => {
    setStep((prev) => Math.max(1, prev - 1));
    ensureCardVisible();
  };

  const handleJumpToStep = (target: number) => {
    if (target === step) return;
    if (target < step) {
      setStep(target);
      return;
    }
    for (let s = step; s < target; s++) {
      if (!validateStep(s)) {
        setStep(s);
        return;
      }
    }
    setStep(target);
  };

  const handleResetDraft = () => {
    clearDraftStorage();
    setErrors({});
    setStep(1);
    setStatus("idle");
    setSubmitResult(null);
    setSubmitError("");
  };

  const completeWithLocalFallback = () => {
    const now = new Date();
    const briefId = `BRF-${now.getTime().toString(36).toUpperCase()}`;
    const markdown = generateBriefMarkdown(formData, briefId, now.toISOString());
    setSubmitResult({
      briefId,
      emailSent: false,
      localFallback: true,
      markdown,
      message: "Brief generado localmente.",
    });
    setStatus("success");
    clearDraftStorage();
    window.scrollTo({ top: 0, behavior: shouldReduceMotion ? "auto" : "smooth" });
  };

  const handleSubmit = async () => {
    if (!validateStep(1)) {
      setStep(1);
      return;
    }
    if (!validateStep(2)) {
      setStep(2);
      return;
    }

    setStatus("submitting");
    setSubmitError("");

    try {
      const response = await fetch("/api/brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const contentType = response.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        completeWithLocalFallback();
        return;
      }

      const payload = (await response.json()) as SubmitResult & { error?: string };

      if (!response.ok) {
        if (response.status === 400 && payload.error) {
          setStatus("error");
          setSubmitError(payload.error);
          return;
        }
        completeWithLocalFallback();
        return;
      }

      setSubmitResult(payload);
      setStatus("success");
      clearDraftStorage();
      window.scrollTo({ top: 0, behavior: shouldReduceMotion ? "auto" : "smooth" });
    } catch (error) {
      console.error("Brief submit error (using client fallback):", error);
      completeWithLocalFallback();
    }
  };

  const handleCopyMarkdown = async () => {
    if (!submitResult?.markdown) return;
    try {
      await navigator.clipboard.writeText(submitResult.markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignorar
    }
  };

  const handleDownloadMarkdown = () => {
    if (!submitResult?.markdown) return;
    const blob = new Blob([submitResult.markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const slug = (formData.companyName || formData.clientName || "proyecto")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    a.href = url;
    a.download = `brief-${slug || "proyecto"}-${submitResult.briefId.toLowerCase()}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const buildWhatsappUrl = () => {
    const projectTypesText = findOptionLabels(
      formData.projectTypes,
      PROJECT_TYPE_OPTIONS,
      language
    ).join(", ");
    const featuresText = findOptionLabels(formData.features, FEATURE_OPTIONS, language).join(", ");
    const msg =
      language === "es"
        ? `Hola Omar, acabo de llenar el brief de mi proyecto (${submitResult?.briefId || ""}).\n\nNombre: ${formData.clientName}\nNegocio: ${formData.companyName || formData.businessActivity}\nTipo: ${projectTypesText}${featuresText ? `\nFunciones: ${featuresText}` : ""}\nObjetivo: ${formData.mainGoal.slice(0, 180)}`
        : `Hi Omar, I just completed my project brief (${submitResult?.briefId || ""}).\n\nName: ${formData.clientName}\nBusiness: ${formData.companyName || formData.businessActivity}\nType: ${projectTypesText}${featuresText ? `\nFeatures: ${featuresText}` : ""}\nGoal: ${formData.mainGoal.slice(0, 180)}`;
    return `https://wa.me/584246434673?text=${encodeURIComponent(msg)}`;
  };

  const progressPercent = (step / STEPS.length) * 100;

  const inputClass = (hasError?: boolean) =>
    `w-full px-3.5 py-2.5 rounded-xl border text-sm text-[var(--foreground)] placeholder:text-[var(--text-muted)] bg-[var(--surface-subtle)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/40 ${
      hasError
        ? "border-rose-500/80 focus:border-rose-500"
        : "border-[var(--border)] focus:border-[var(--accent)]"
    }`;

  if (status === "success" && submitResult) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-28 pb-24 relative z-10 font-sans">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
          className="surface-card rounded-2xl p-6 sm:p-9 space-y-7"
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 border-b border-[var(--border)] pb-6">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-500 flex items-center justify-center shrink-0">
              <CheckCircle size={28} weight="fill" />
            </div>
            <div className="space-y-1">
              <span className="inline-block text-xs font-mono tracking-wider uppercase text-emerald-500 font-semibold">
                {submitResult.briefId}
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold text-[var(--foreground)] tracking-tight">
                {language === "es"
                  ? "Brief listo y registrado"
                  : "Project brief ready"}
              </h1>
              <p className="text-sm sm:text-base text-[var(--text-secondary)]">
                {submitResult.emailSent
                  ? language === "es"
                    ? "Recibí tu brief en mi correo junto con la ficha técnica. También puedes enviarme un toque por WhatsApp para agilizar."
                    : "I received your brief by email with the technical spec attached. You can also send a quick WhatsApp ping."
                  : language === "es"
                    ? "Tu ficha técnica quedó armada al instante. Envíamela por WhatsApp con un clic o descárgala para arrancar."
                    : "Your technical brief is ready. Send it to me on WhatsApp in one tap or download the file to get started."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={buildWhatsappUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="tap-feedback inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-500 text-[#ffffff] transition-colors shadow-sm"
            >
              <WhatsappLogo size={18} weight="fill" />
              {language === "es" ? "Enviar aviso por WhatsApp" : "Send via WhatsApp"}
            </a>

            <button
              type="button"
              onClick={handleDownloadMarkdown}
              className="tap-feedback inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--border-strong)] text-[var(--foreground)] transition-colors cursor-pointer"
            >
              <DownloadSimple size={17} />
              {language === "es" ? "Descargar (.md)" : "Download (.md)"}
            </button>

            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="tap-feedback inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--border-strong)] text-[var(--foreground)] transition-colors cursor-pointer"
            >
              {copied ? <Check size={17} className="text-emerald-500" /> : <Copy size={17} />}
              {copied
                ? language === "es"
                  ? "Copiado"
                  : "Copied"
                : language === "es"
                  ? "Copiar resumen"
                  : "Copy summary"}
            </button>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
              <ClipboardText size={15} />
              {language === "es"
                ? "Especificación técnica generada"
                : "Generated technical brief"}
            </span>
            <pre className="p-4 sm:p-5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] text-xs sm:text-sm text-[var(--foreground)] font-mono leading-relaxed whitespace-pre-wrap break-words max-h-[340px] overflow-y-auto">
              {submitResult.markdown}
            </pre>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[var(--border)]">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-[var(--foreground)] transition-colors"
            >
              <ArrowLeft size={16} />
              {language === "es" ? "Volver al portafolio" : "Back to portfolio"}
            </Link>
            <button
              type="button"
              onClick={handleResetDraft}
              className="text-xs text-[var(--text-muted)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
            >
              {language === "es" ? "Llenar otro brief" : "Fill out another brief"}
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-28 pb-24 relative z-10 font-sans">
      {/* Top breadcrumb & reset */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-[var(--foreground)] transition-colors"
        >
          <ArrowLeft size={16} />
          {language === "es" ? "Volver al portafolio" : "Back to portfolio"}
        </Link>

        <button
          type="button"
          onClick={handleResetDraft}
          className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] hover:text-rose-500 transition-colors cursor-pointer"
        >
          <Trash size={14} />
          {language === "es" ? "Limpiar" : "Reset"}
        </button>
      </div>

      {/* Compact Page Title */}
      <div className="mb-7">
        <div className="flex items-center gap-2.5 mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
            {language === "es" ? "Brief Rápido" : "Quick Project Brief"}
          </span>
          <span className="text-xs text-[var(--text-muted)]">
            {language === "es" ? "· 3 pasos (~1 min)" : "· 3 steps (~1 min)"}
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--foreground)] mb-2 leading-[1.1]">
          {language === "es"
            ? "Cuéntame sobre tu proyecto"
            : "Tell me about your project"}
        </h1>
        <p className="text-[var(--text-secondary)] text-sm sm:text-base leading-relaxed">
          {language === "es"
            ? "Responde lo esencial de tu negocio y lo que quieres lograr para poder cotizar y arrancar rápido."
            : "Share the essentials about your business and goals so I can estimate and start building fast."}
        </p>
      </div>

      {/* 3-Step Segmented Stepper */}
      <div ref={cardRef} className="scroll-mt-24 mb-5 space-y-2.5">
        <div className="grid grid-cols-3 gap-2">
          {STEPS.map((item) => {
            const isActive = item.id === step;
            const isCompleted = item.id < step;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleJumpToStep(item.id)}
                className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  isActive
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--foreground)]"
                    : isCompleted
                      ? "border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] hover:border-[var(--border-strong)]"
                      : "border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-muted)] opacity-80 hover:opacity-100"
                }`}
              >
                <span className="text-xs font-semibold truncate">{item.short[language]}</span>
                {isCompleted && (
                  <Check size={14} weight="bold" className="text-emerald-500 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        <div className="w-full h-1.5 rounded-full bg-[var(--surface-subtle)] border border-[var(--border)] overflow-hidden">
          <div
            className="h-full bg-[var(--accent)] transition-all duration-200 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Main Card */}
      <div className="surface-card rounded-2xl p-5 sm:p-8">
        <h2 className="text-lg sm:text-xl font-bold text-[var(--foreground)] tracking-tight mb-5 pb-4 border-b border-[var(--border)]">
          {STEPS[step - 1].title[language]}
        </h2>

        <motion.div
          key={step}
          initial={shouldReduceMotion ? false : { opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
          className="space-y-5"
        >
          {/* PASO 1: TU NEGOCIO Y CONTACTO */}
          {step === 1 && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="clientName" className="text-sm font-medium text-[var(--foreground)]">
                    {language === "es" ? "Tu nombre *" : "Your name *"}
                  </label>
                  <input
                    id="clientName"
                    type="text"
                    value={formData.clientName}
                    onChange={(e) => updateField("clientName", e.target.value)}
                    placeholder={language === "es" ? "Ej. Carlos Mendoza" : "e.g., Carlos Mendoza"}
                    aria-invalid={!!errors.clientName}
                    className={inputClass(!!errors.clientName)}
                  />
                  {errors.clientName && (
                    <span className="text-xs text-rose-500">{errors.clientName}</span>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="companyName" className="text-sm font-medium text-[var(--foreground)]">
                    {language === "es" ? "Empresa o proyecto" : "Company or brand"}
                  </label>
                  <input
                    id="companyName"
                    type="text"
                    value={formData.companyName}
                    onChange={(e) => updateField("companyName", e.target.value)}
                    placeholder={language === "es" ? "Ej. Repuestos El Sol" : "e.g., Acme Studio"}
                    className={inputClass(false)}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="businessActivity" className="text-sm font-medium text-[var(--foreground)]">
                  {language === "es"
                    ? "¿A qué se dedica tu negocio? *"
                    : "What does your business do? *"}
                </label>
                <textarea
                  id="businessActivity"
                  rows={2}
                  value={formData.businessActivity}
                  onChange={(e) => updateField("businessActivity", e.target.value)}
                  placeholder={
                    language === "es"
                      ? "Ej. Venta de repuestos automotrices, clínica dental, restaurante, iglesia, servicios contables..."
                      : "e.g., Auto parts retail & wholesale, dental clinic, restaurant, consulting..."
                  }
                  aria-invalid={!!errors.businessActivity}
                  className={`${inputClass(!!errors.businessActivity)} resize-none`}
                />
                {errors.businessActivity && (
                  <span className="text-xs text-rose-500">{errors.businessActivity}</span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="email" className="text-sm font-medium text-[var(--foreground)]">
                    {language === "es" ? "Correo electrónico *" : "Email *"}
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    placeholder="nombre@empresa.com"
                    aria-invalid={!!errors.email}
                    className={inputClass(!!errors.email)}
                  />
                  {errors.email && (
                    <span className="text-xs text-rose-500">{errors.email}</span>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="whatsapp" className="text-sm font-medium text-[var(--foreground)]">
                    {language === "es" ? "WhatsApp / Teléfono" : "WhatsApp / Phone"}
                  </label>
                  <input
                    id="whatsapp"
                    type="tel"
                    value={formData.whatsapp}
                    onChange={(e) => updateField("whatsapp", e.target.value)}
                    placeholder="+58 424 000 0000"
                    className={inputClass(false)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="currentWebsite" className="text-sm font-medium text-[var(--foreground)]">
                    {language === "es" ? "Web o Instagram actual (opcional)" : "Current website or social (optional)"}
                  </label>
                  <input
                    id="currentWebsite"
                    type="text"
                    value={formData.currentWebsite}
                    onChange={(e) => updateField("currentWebsite", e.target.value)}
                    placeholder="https://... o @marca"
                    className={inputClass(false)}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="targetAudience" className="text-sm font-medium text-[var(--foreground)]">
                    {language === "es" ? "¿Quiénes lo usarán? (opcional)" : "Target users (optional)"}
                  </label>
                  <input
                    id="targetAudience"
                    type="text"
                    value={formData.targetAudience}
                    onChange={(e) => updateField("targetAudience", e.target.value)}
                    placeholder={language === "es" ? "Ej. Clientes, vendedores, admin..." : "e.g., Customers, sales team..."}
                    className={inputClass(false)}
                  />
                </div>
              </div>
            </>
          )}

          {/* PASO 2: PROYECTO, OBJETIVO Y FUNCIONES */}
          {step === 2 && (
            <>
              <div className="flex flex-col gap-2">
                <span className="text-sm font-medium text-[var(--foreground)]">
                  {language === "es"
                    ? "¿Qué tipo de proyecto necesitas? *"
                    : "What type of project do you need? *"}
                </span>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {PROJECT_TYPE_OPTIONS.map((option) => {
                    const active = formData.projectTypes.includes(option.id);
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => toggleArrayItem("projectTypes", option.id)}
                        className={`tap-feedback text-left p-3 rounded-xl border transition-colors cursor-pointer flex flex-col gap-1.5 ${
                          active
                            ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                            : "border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--border-strong)]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className={active ? "text-[var(--accent)]" : "text-[var(--text-muted)]"}>
                            {PROJECT_TYPE_ICONS[option.id]}
                          </span>
                          {active && <Check size={14} weight="bold" className="text-[var(--accent)]" />}
                        </div>
                        <span className="text-xs sm:text-sm font-semibold text-[var(--foreground)] leading-snug">
                          {option.label[language]}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {errors.projectTypes && (
                  <span className="text-xs text-rose-500">{errors.projectTypes}</span>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-sm font-medium text-[var(--foreground)]">
                  {language === "es" ? "Punto de partida" : "Starting point"}
                </span>
                <div className="flex flex-wrap gap-2">
                  {PROJECT_STAGE_OPTIONS.map((option) => {
                    const active = formData.projectStage === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() =>
                          updateField(
                            "projectStage",
                            option.id as ProjectBriefFormData["projectStage"]
                          )
                        }
                        className={`tap-feedback px-3 py-1.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                          active
                            ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--foreground)] font-semibold"
                            : "border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                        }`}
                      >
                        {option.label[language]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="mainGoal" className="text-sm font-medium text-[var(--foreground)]">
                  {language === "es"
                    ? "¿Qué problema resuelve o qué quieres lograr? *"
                    : "What problem does it solve or what is the main goal? *"}
                </label>
                <textarea
                  id="mainGoal"
                  rows={2}
                  value={formData.mainGoal}
                  onChange={(e) => updateField("mainGoal", e.target.value)}
                  placeholder={
                    language === "es"
                      ? "Ej. Que los clientes vean el catálogo con precios en USD/Bs y envíen su pedido ordenado..."
                      : "e.g., Let customers browse products and place orders online..."
                  }
                  aria-invalid={!!errors.mainGoal}
                  className={`${inputClass(!!errors.mainGoal)} resize-none`}
                />
                {errors.mainGoal && (
                  <span className="text-xs text-rose-500">{errors.mainGoal}</span>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-[var(--foreground)]">
                    {language === "es"
                      ? "Funciones clave que necesitas (toca las que apliquen)"
                      : "Key features needed (select any)"}
                  </span>
                  {formData.features.length > 0 && (
                    <span className="text-xs font-mono font-semibold text-[var(--accent)]">
                      {formData.features.length}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {FEATURE_OPTIONS.map((item) => {
                    const active = formData.features.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleArrayItem("features", item.id)}
                        className={`tap-feedback inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                          active
                            ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--foreground)] font-semibold"
                            : "border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                        }`}
                      >
                        {active && <Check size={12} weight="bold" className="text-[var(--accent)]" />}
                        <span>{item.label[language]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="customFeatures" className="text-sm font-medium text-[var(--foreground)]">
                  {language === "es"
                    ? "Detalles o funciones específicas (opcional)"
                    : "Specific details or workflows (optional)"}
                </label>
                <input
                  id="customFeatures"
                  type="text"
                  value={formData.customFeatures}
                  onChange={(e) => updateField("customFeatures", e.target.value)}
                  placeholder={
                    language === "es"
                      ? "Ej. Ventas al mayor/detal, descuentos por pronto pago, roles de vendedores..."
                      : "e.g., Retail & wholesale tiers, discounts, seller roles..."
                  }
                  className={inputClass(false)}
                />
              </div>
            </>
          )}

          {/* PASO 3: DETALLES FINALES Y ENVIO */}
          {step === 3 && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <span className="text-sm font-medium text-[var(--foreground)]">
                    {language === "es" ? "Logo y marca" : "Logo & brand"}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {BRAND_STATUS_OPTIONS.map((option) => {
                      const active = formData.brandStatus === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() =>
                            updateField(
                              "brandStatus",
                              option.id as ProjectBriefFormData["brandStatus"]
                            )
                          }
                          className={`tap-feedback px-3 py-1.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                            active
                              ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--foreground)] font-semibold"
                              : "border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                          }`}
                        >
                          {option.label[language]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <span className="text-sm font-medium text-[var(--foreground)]">
                    {language === "es" ? "Estilo visual" : "Visual style"}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {VISUAL_STYLE_OPTIONS.map((option) => {
                      const active = formData.visualStyles.includes(option.id);
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => toggleArrayItem("visualStyles", option.id)}
                          className={`tap-feedback inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                            active
                              ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--foreground)] font-semibold"
                              : "border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                          }`}
                        >
                          {active && <Check size={11} weight="bold" className="text-[var(--accent)]" />}
                          {option.label[language]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-sm font-medium text-[var(--foreground)]">
                  {language === "es" ? "Integraciones necesarias" : "Integrations"}
                </span>
                <div className="flex flex-wrap gap-2">
                  {INTEGRATION_OPTIONS.map((option) => {
                    const active = formData.integrations.includes(option.id);
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => toggleArrayItem("integrations", option.id)}
                        className={`tap-feedback inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                          active
                            ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--foreground)] font-semibold"
                            : "border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                        }`}
                      >
                        {active && <Check size={11} weight="bold" className="text-[var(--accent)]" />}
                        {option.label[language]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <span className="text-sm font-medium text-[var(--foreground)]">
                    {language === "es" ? "Plazo deseado" : "Desired timeline"}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {TIMELINE_OPTIONS.map((option) => {
                      const active = formData.timeline === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() =>
                            updateField(
                              "timeline",
                              option.id as ProjectBriefFormData["timeline"]
                            )
                          }
                          className={`tap-feedback px-3 py-1.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                            active
                              ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--foreground)] font-semibold"
                              : "border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                          }`}
                        >
                          {option.label[language]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <span className="text-sm font-medium text-[var(--foreground)]">
                    {language === "es" ? "Presupuesto estimado" : "Estimated budget"}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {BUDGET_OPTIONS.map((option) => {
                      const active = formData.budget === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() =>
                            updateField("budget", option.id as ProjectBriefFormData["budget"])
                          }
                          className={`tap-feedback px-3 py-1.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                            active
                              ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--foreground)] font-semibold"
                              : "border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                          }`}
                        >
                          {option.label[language]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="references" className="text-sm font-medium text-[var(--foreground)]">
                    {language === "es" ? "Webs o apps de referencia (opcional)" : "Reference links (optional)"}
                  </label>
                  <input
                    id="references"
                    type="text"
                    value={formData.references}
                    onChange={(e) => updateField("references", e.target.value)}
                    placeholder={language === "es" ? "Enlaces o nombres de ejemplo..." : "Links or example apps..."}
                    className={inputClass(false)}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="extraNotes" className="text-sm font-medium text-[var(--foreground)]">
                    {language === "es" ? "Notas adicionales (opcional)" : "Extra notes (optional)"}
                  </label>
                  <input
                    id="extraNotes"
                    type="text"
                    value={formData.extraNotes}
                    onChange={(e) => updateField("extraNotes", e.target.value)}
                    placeholder={language === "es" ? "Dominio, fotos o cualquier otro detalle..." : "Domain, assets, or any detail..."}
                    className={inputClass(false)}
                  />
                </div>
              </div>

              {status === "error" && submitError && (
                <div role="alert" className="p-3.5 rounded-xl border border-rose-500/40 bg-rose-500/10 text-xs sm:text-sm text-rose-500">
                  {submitError}
                </div>
              )}
            </>
          )}
        </motion.div>

        {/* Footer Controls */}
        <div className="flex items-center justify-between gap-4 mt-7 pt-5 border-t border-[var(--border)]">
          {step > 1 ? (
            <button
              type="button"
              onClick={handlePrev}
              disabled={status === "submitting"}
              className="tap-feedback inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--border-strong)] text-sm font-medium text-[var(--foreground)] transition-colors cursor-pointer disabled:opacity-50"
            >
              <ArrowLeft size={16} />
              {language === "es" ? "Anterior" : "Back"}
            </button>
          ) : (
            <div />
          )}

          {step < STEPS.length ? (
            <button
              type="button"
              onClick={handleNext}
              className="tap-feedback inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-[#ffffff] bg-[var(--accent)] hover:bg-[var(--accent-hover)] transition-colors cursor-pointer shadow-sm"
            >
              <span>{language === "es" ? "Siguiente" : "Next"}</span>
              <ArrowRight size={16} />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={status === "submitting"}
              className="tap-feedback inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-[#ffffff] bg-[var(--accent)] hover:bg-[var(--accent-hover)] transition-colors cursor-pointer shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <PaperPlaneTilt size={16} weight="fill" />
              <span>
                {status === "submitting"
                  ? language === "es"
                    ? "Enviando..."
                    : "Submitting..."
                  : language === "es"
                    ? "Enviar Brief del Proyecto"
                    : "Submit Project Brief"}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
