"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  CheckCircle,
  ClipboardText,
  Copy,
  EnvelopeSimple,
  GithubLogo,
  InstagramLogo,
  LinkedinLogo,
  MapPin,
  Phone,
  WarningCircle,
} from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useLanguage } from "@/context/LanguageContext";

type CopyField = "email" | "phone";

function CopyActionButton({
  field,
  value,
  labelPrefix,
  copyText,
  copiedText,
  copiedField,
  onCopy,
  shouldReduceMotion,
}: {
  field: CopyField;
  value: string;
  labelPrefix: string;
  copyText: string;
  copiedText: string;
  copiedField: CopyField | null;
  onCopy: (field: CopyField, value: string) => void;
  shouldReduceMotion: boolean;
}) {
  const isCopied = copiedField === field;
  const motionTransition = { duration: 0.16, ease: [0.23, 1, 0.32, 1] as const };

  return (
    <button
      type="button"
      onClick={() => onCopy(field, value)}
      aria-label={`${copyText} ${labelPrefix}`}
      className={`tap-feedback shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
        isCopied
          ? "border-emerald-500/40 bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
          : "border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:border-[var(--accent-border)] hover:text-[var(--foreground)]"
      }`}
    >
      <AnimatePresence mode="wait" initial={false}>
        {isCopied ? (
          <motion.span
            key={`copied-${field}`}
            initial={
              shouldReduceMotion
                ? { opacity: 1 }
                : { opacity: 0, scale: 0.92, filter: "blur(2px)" }
            }
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.92, filter: "blur(2px)" }
            }
            transition={motionTransition}
            className="inline-flex items-center gap-1"
          >
            <Check size={13} weight="bold" aria-hidden="true" />
            <span>{copiedText}</span>
          </motion.span>
        ) : (
          <motion.span
            key={`copy-${field}`}
            initial={
              shouldReduceMotion
                ? { opacity: 1 }
                : { opacity: 0, scale: 0.92, filter: "blur(2px)" }
            }
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.92, filter: "blur(2px)" }
            }
            transition={motionTransition}
            className="inline-flex items-center gap-1"
          >
            <Copy size={13} weight="duotone" aria-hidden="true" />
            <span>{copyText}</span>
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}

export default function Contact() {
  const { language, t } = useLanguage();
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errors, setErrors] = useState<{ name?: string; email?: string; message?: string }>({});
  const [copiedField, setCopiedField] = useState<CopyField | null>(null);
  const copyTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) {
        window.clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  const handleCopy = async (field: CopyField, value: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = value;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }

      setCopiedField(field);
      if (copyTimeoutRef.current) {
        window.clearTimeout(copyTimeoutRef.current);
      }
      copyTimeoutRef.current = window.setTimeout(() => {
        setCopiedField((prev) => (prev === field ? null : prev));
      }, 2200);
    } catch {
      // Silently ignore if clipboard permissions are denied
    }
  };

  const validate = () => {
    const newErrors: typeof errors = {};
    if (!formData.name.trim()) {
      newErrors.name = t.contact.errors.name[language];
    }
    if (!formData.email.trim()) {
      newErrors.email = t.contact.errors.emailReq[language];
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = t.contact.errors.emailVal[language];
    }
    if (!formData.message.trim()) {
      newErrors.message = t.contact.errors.message[language];
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof typeof errors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setStatus("loading");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setStatus("success");
        setFormData({ name: "", email: "", message: "" });
      } else {
        setStatus("error");
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      setStatus("error");
    }
  };

  return (
    <section
      id="contacto"
      className="relative py-24 px-4 sm:px-6 border-t border-[var(--border)] bg-transparent font-sans"
    >
      <div className="max-w-7xl mx-auto relative z-10">
        {/* Stacked Section Header */}
        <div className="max-w-2xl mb-12">
          <motion.h2
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
            className="text-3xl md:text-5xl font-bold tracking-tight text-[var(--foreground)] mb-4 leading-[1.08]"
          >
            {t.contact.title[language]}
          </motion.h2>
          <motion.p
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45, delay: 0.06, ease: [0.23, 1, 0.32, 1] }}
            className="text-[var(--text-secondary)] text-base md:text-lg leading-relaxed max-w-[60ch]"
          >
            {t.contact.subtitle[language]}
          </motion.p>
        </div>

        {/* Project Brief Callout */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
          className="surface-card p-6 sm:p-7 rounded-2xl mb-6 flex flex-col md:flex-row md:items-center justify-between gap-5 relative overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-blue-500/[0.06] via-transparent to-sky-500/[0.04] pointer-events-none"
          />
          <div className="relative z-10 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent)] flex items-center justify-center shrink-0">
              <ClipboardText size={22} weight="duotone" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg sm:text-xl font-bold text-[var(--foreground)] tracking-tight">
                {t.contact.briefCtaTitle[language]}
              </h3>
              <p className="text-sm text-[var(--text-secondary)] max-w-2xl">
                {t.contact.briefCtaDesc[language]}
              </p>
            </div>
          </div>

          <Link
            href="/brief"
            className="group relative z-10 tap-feedback shrink-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-[#ffffff] bg-[var(--accent)] hover:bg-[var(--accent-hover)] transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <span>{t.contact.briefCtaButton[language]}</span>
            <ArrowRight
              size={16}
              weight="bold"
              aria-hidden="true"
              className="transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-1"
            />
          </Link>
        </motion.div>

        {/* Contact Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Side: Quick Form */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, delay: 0.04, ease: [0.23, 1, 0.32, 1] }}
            className="lg:col-span-7 surface-card p-6 sm:p-8 rounded-2xl"
          >
            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
              {/* Name Field */}
              <div className="flex flex-col gap-2">
                <label htmlFor="name" className="text-sm font-medium text-[var(--text-secondary)]">
                  {t.contact.nameLabel[language]}
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  autoComplete="name"
                  value={formData.name}
                  onChange={handleChange}
                  disabled={status === "loading"}
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? "name-error" : undefined}
                  className={`w-full px-3.5 py-2.5 bg-[var(--surface-subtle)] border rounded-xl text-base text-[var(--foreground)] placeholder-[var(--text-muted)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/40 ${
                    errors.name
                      ? "border-rose-500/80 focus:border-rose-500"
                      : "border-[var(--border)] focus:border-[var(--accent)]"
                  }`}
                  placeholder={t.contact.namePlaceholder[language]}
                />
                <AnimatePresence initial={false}>
                  {errors.name && (
                    <motion.span
                      id="name-error"
                      role="alert"
                      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                      transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                      className="inline-flex items-center gap-1.5 text-xs text-rose-500"
                    >
                      <WarningCircle size={14} weight="bold" aria-hidden="true" />
                      <span>{errors.name}</span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>

              {/* Email Field */}
              <div className="flex flex-col gap-2">
                <label htmlFor="email" className="text-sm font-medium text-[var(--text-secondary)]">
                  {t.contact.emailLabel[language]}
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  autoComplete="email"
                  spellCheck={false}
                  value={formData.email}
                  onChange={handleChange}
                  disabled={status === "loading"}
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? "email-error" : undefined}
                  className={`w-full px-3.5 py-2.5 bg-[var(--surface-subtle)] border rounded-xl text-base text-[var(--foreground)] placeholder-[var(--text-muted)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/40 ${
                    errors.email
                      ? "border-rose-500/80 focus:border-rose-500"
                      : "border-[var(--border)] focus:border-[var(--accent)]"
                  }`}
                  placeholder={t.contact.emailPlaceholder[language]}
                />
                <AnimatePresence initial={false}>
                  {errors.email && (
                    <motion.span
                      id="email-error"
                      role="alert"
                      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                      transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                      className="inline-flex items-center gap-1.5 text-xs text-rose-500"
                    >
                      <WarningCircle size={14} weight="bold" aria-hidden="true" />
                      <span>{errors.email}</span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>

              {/* Message Field */}
              <div className="flex flex-col gap-2">
                <label htmlFor="message" className="text-sm font-medium text-[var(--text-secondary)]">
                  {t.contact.messageLabel[language]}
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={4}
                  value={formData.message}
                  onChange={handleChange}
                  disabled={status === "loading"}
                  aria-invalid={!!errors.message}
                  aria-describedby={errors.message ? "message-error" : undefined}
                  className={`w-full px-3.5 py-2.5 bg-[var(--surface-subtle)] border rounded-xl text-base text-[var(--foreground)] placeholder-[var(--text-muted)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/40 resize-none ${
                    errors.message
                      ? "border-rose-500/80 focus:border-rose-500"
                      : "border-[var(--border)] focus:border-[var(--accent)]"
                  }`}
                  placeholder={t.contact.messagePlaceholder[language]}
                />
                <AnimatePresence initial={false}>
                  {errors.message && (
                    <motion.span
                      id="message-error"
                      role="alert"
                      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                      transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                      className="inline-flex items-center gap-1.5 text-xs text-rose-500"
                    >
                      <WarningCircle size={14} weight="bold" aria-hidden="true" />
                      <span>{errors.message}</span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>

              {/* Success & Error Messages */}
              <AnimatePresence mode="wait" initial={false}>
                {status === "success" && (
                  <motion.div
                    key="status-success"
                    initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
                    className="p-4 bg-[var(--accent-soft)] border border-[var(--accent-border)] text-sm text-[var(--accent)] rounded-xl flex items-center gap-2.5"
                  >
                    <CheckCircle size={18} weight="duotone" aria-hidden="true" className="shrink-0" />
                    <span>{t.contact.status.success[language]}</span>
                  </motion.div>
                )}

                {status === "error" && (
                  <motion.div
                    key="status-error"
                    initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
                    className="p-4 bg-rose-500/10 border border-rose-500/30 text-sm text-rose-500 rounded-xl flex items-center gap-2.5"
                  >
                    <WarningCircle size={18} weight="duotone" aria-hidden="true" className="shrink-0" />
                    <span>{t.contact.status.error[language]}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Submit button */}
              <button
                type="submit"
                disabled={status === "loading"}
                className="group tap-feedback w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold text-[#ffffff] bg-[var(--accent)] hover:bg-[var(--accent-hover)] rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                <span>
                  {status === "loading" ? t.contact.status.loading[language] : t.contact.status.submit[language]}
                </span>
                {status !== "loading" && (
                  <ArrowRight
                    size={15}
                    weight="bold"
                    aria-hidden="true"
                    className="transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5"
                  />
                )}
              </button>
            </form>
          </motion.div>

          {/* Right Side: Contact Info & Socials */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.23, 1, 0.32, 1] }}
            className="lg:col-span-5 surface-card p-6 sm:p-8 rounded-2xl flex flex-col justify-between gap-8"
          >
            {/* Profile Header with Photo & Availability */}
            <div className="flex items-center gap-4 pb-6 border-b border-[var(--border)]">
              <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border border-[var(--border)] ring-2 ring-[var(--accent-border)] shrink-0 bg-[var(--surface-subtle)] shadow-sm">
                <Image
                  src="/Omar.jpg"
                  alt="Omar Pérez"
                  fill
                  sizes="80px"
                  className="object-cover object-top"
                  priority
                />
              </div>
              <div className="flex flex-col gap-1">
                <div className="inline-flex items-center gap-2 text-xs text-emerald-500 uppercase tracking-wide font-semibold">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                  <span>{language === "es" ? "Disponible para proyectos" : "Available for work"}</span>
                </div>
                <h3 className="text-xl font-bold text-[var(--foreground)] tracking-tight">
                  Omar Pérez
                </h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  {language === "es"
                    ? "Desarrollador Full Stack & Estudiante de Ingeniería en Informática"
                    : "Full Stack Developer & Computer Engineering Student"}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {t.contact.direct[language]}
              </h3>

              <div className="grid grid-cols-1 gap-3 pt-1">
                {/* Email Row with 1-Click Copy */}
                <div className="flex items-center justify-between gap-2.5 p-2.5 sm:p-3 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] hover:border-[var(--border-strong)] transition-colors">
                  <a
                    href="mailto:omarapp1921@gmail.com"
                    className="tap-feedback flex items-center gap-3.5 min-w-0 flex-1 group rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                  >
                    <div className="w-9 h-9 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
                      <EnvelopeSimple size={18} weight="duotone" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wide">
                        {t.contact.email[language]}
                      </span>
                      <span className="text-sm font-medium text-[var(--foreground)] group-hover:text-[var(--accent)] transition-colors truncate block">
                        omarapp1921@gmail.com
                      </span>
                    </div>
                  </a>

                  <CopyActionButton
                    field="email"
                    value="omarapp1921@gmail.com"
                    labelPrefix={t.contact.email[language]}
                    copyText={t.contact.copy[language]}
                    copiedText={t.contact.copied[language]}
                    copiedField={copiedField}
                    onCopy={handleCopy}
                    shouldReduceMotion={shouldReduceMotion}
                  />
                </div>

                {/* Phone Row with 1-Click Copy */}
                <div className="flex items-center justify-between gap-2.5 p-2.5 sm:p-3 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] hover:border-[var(--border-strong)] transition-colors">
                  <a
                    href="tel:+584246434673"
                    className="tap-feedback flex items-center gap-3.5 min-w-0 flex-1 group rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                  >
                    <div className="w-9 h-9 rounded-lg bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                      <Phone size={18} weight="duotone" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wide">
                        {t.contact.phone[language]}
                      </span>
                      <span className="text-sm font-medium text-[var(--foreground)] group-hover:text-[var(--accent)] transition-colors truncate block">
                        +58 424 6434673
                      </span>
                    </div>
                  </a>

                  <CopyActionButton
                    field="phone"
                    value="+58 424 6434673"
                    labelPrefix={t.contact.phone[language]}
                    copyText={t.contact.copy[language]}
                    copiedText={t.contact.copied[language]}
                    copiedField={copiedField}
                    onCopy={handleCopy}
                    shouldReduceMotion={shouldReduceMotion}
                  />
                </div>

                {/* Location Row */}
                <div className="flex items-center gap-3.5 p-2.5 sm:p-3 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)]">
                  <div className="w-9 h-9 rounded-lg bg-orange-500/12 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0">
                    <MapPin size={18} weight="duotone" aria-hidden="true" />
                  </div>
                  <div>
                    <span className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wide">
                      {t.contact.location[language]}
                    </span>
                    <p className="text-sm font-medium text-[var(--foreground)]">
                      {t.contact.locationValue[language]}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Social Panel */}
            <div className="space-y-3 pt-4 border-t border-[var(--border)]">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {t.contact.socials[language]}
              </h3>
              <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
                <a
                  href="https://github.com/omarapp19"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tap-feedback min-h-[42px] flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-2 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] hover:border-[var(--accent-border)] text-xs sm:text-sm font-semibold text-[var(--foreground)] hover:text-[var(--accent)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  <GithubLogo size={16} weight="duotone" aria-hidden="true" className="shrink-0" />
                  <span>GitHub</span>
                </a>
                <a
                  href="https://www.linkedin.com/in/omar-perez-a25454176/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tap-feedback min-h-[42px] flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-2 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] hover:border-[var(--accent-border)] text-xs sm:text-sm font-semibold text-[var(--foreground)] hover:text-[var(--accent)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  <LinkedinLogo size={16} weight="duotone" aria-hidden="true" className="shrink-0" />
                  <span>LinkedIn</span>
                </a>
                <a
                  href="https://www.instagram.com/omarapp/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tap-feedback min-h-[42px] flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-2 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] hover:border-[var(--accent-border)] text-xs sm:text-sm font-semibold text-[var(--foreground)] hover:text-[var(--accent)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  <InstagramLogo size={16} weight="duotone" aria-hidden="true" className="shrink-0" />
                  <span>Instagram</span>
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
