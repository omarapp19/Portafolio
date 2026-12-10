"use client";

import { useState, useEffect, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { List, X, ArrowUpRight, ClipboardText, Sun, Moon } from "@phosphor-icons/react";
import { motion, AnimatePresence, useReducedMotion, useScroll, useSpring } from "motion/react";
import { useLanguage } from "@/context/LanguageContext";

const THEME_EVENT = "omar-theme-change";

function subscribeClient() {
  return () => {};
}

function subscribeTheme(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  window.addEventListener(THEME_EVENT, callback);
  return () => {
    observer.disconnect();
    window.removeEventListener(THEME_EVENT, callback);
  };
}

function getThemeSnapshot(): "dark" | "light" {
  return document.documentElement.classList.contains("light") ? "light" : "dark";
}

function getThemeServerSnapshot(): "dark" | "light" {
  return "dark";
}

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("inicio");
  const { language, setLanguage, t } = useLanguage();
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isBrief = pathname === "/brief";
  const mounted = useSyncExternalStore(
    subscribeClient,
    () => true,
    () => false
  );
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getThemeServerSnapshot
  );

  const toggleTheme = () => {
    const nextIsLight = theme !== "light";
    if (nextIsLight) {
      document.documentElement.classList.add("light");
      try {
        localStorage.setItem("theme", "light");
      } catch {}
    } else {
      document.documentElement.classList.remove("light");
      try {
        localStorage.setItem("theme", "dark");
      } catch {}
    }
    window.dispatchEvent(new Event(THEME_EVENT));
  };

  const navItems = [
    { id: "inicio", name: t.navbar.inicio[language], href: "#inicio" },
    { id: "proyectos", name: t.navbar.proyectos[language], href: "#proyectos" },
    { id: "tech-stack", name: t.navbar.techStack[language], href: "#tech-stack" },
    { id: "experiencia", name: t.navbar.trayectoria[language], href: "#experiencia" },
  ];

  useEffect(() => {
    if (!isHome) return;
    const sectionIds = ["inicio", "proyectos", "tech-stack", "experiencia", "contacto"];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: "-25% 0px -55% 0px",
        threshold: [0.1, 0.25, 0.5],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isHome]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    setIsOpen(false);
    if (!isHome) return;
    e.preventDefault();
    const id = href.replace("#", "");
    setActiveSection(id);
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: shouldReduceMotion ? "auto" : "smooth" });
    }
  };

  return (
    <header className="fixed top-3 left-0 right-0 z-50 px-4 sm:px-6 pointer-events-none">
      <nav
        aria-label={language === "es" ? "Navegación principal" : "Primary navigation"}
        className="pointer-events-auto relative overflow-hidden max-w-7xl mx-auto h-16 px-4 sm:px-5 rounded-2xl bg-[var(--surface)]/95 backdrop-blur-md nav-surface border border-[var(--border)] shadow-[var(--card-shadow)] flex items-center justify-between gap-4"
      >
        {/* GPU-accelerated page scroll progress rail */}
        {isHome && (
          <motion.div
            aria-hidden="true"
            className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--accent)] origin-left pointer-events-none"
            style={{ scaleX: shouldReduceMotion ? scrollYProgress : smoothProgress }}
          />
        )}
        {/* Brand Logo */}
        <Link
          href="/#inicio"
          onClick={(e) => handleLinkClick(e, "#inicio")}
          className="flex items-center gap-3 group text-[var(--foreground)] font-semibold text-base tracking-tight shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          <div className="relative w-9 h-9 rounded-full overflow-hidden border-2 border-[var(--accent-border)] shrink-0">
            <Image
              src="/Omar.jpg"
              alt="Omar Pérez"
              fill
              sizes="36px"
              className="object-cover object-top"
              priority
            />
          </div>
          <span className="font-[family-name:var(--font-display)] font-bold text-base sm:text-lg whitespace-nowrap">
            Omar Pérez<span className="text-[var(--accent)]">.</span>
          </span>
        </Link>

        {/* Desktop Navigation Links (Single Line) */}
        <div className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => {
            const isActive = isHome && activeSection === item.id;
            return (
              <Link
                key={item.id}
                href={`/${item.href}`}
                onClick={(e) => handleLinkClick(e, item.href)}
                aria-current={isActive ? "page" : undefined}
                className={`relative px-3 py-2 text-sm font-medium rounded-xl whitespace-nowrap transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                  isActive
                    ? "text-[var(--accent)] bg-[var(--accent-soft)] font-semibold"
                    : "text-[var(--text-secondary)] hover:text-[var(--foreground)] hover:bg-[var(--surface-subtle)]"
                }`}
              >
                {item.name}
              </Link>
            );
          })}
          <Link
            href="/brief"
            aria-current={isBrief ? "page" : undefined}
            className={`relative inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-xl whitespace-nowrap transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
              isBrief
                ? "text-[var(--accent)] bg-[var(--accent-soft)] font-semibold"
                : "text-[var(--text-secondary)] hover:text-[var(--foreground)] hover:bg-[var(--surface-subtle)]"
            }`}
          >
            <ClipboardText size={15} weight="duotone" aria-hidden="true" />
            <span>{t.navbar.brief[language]}</span>
          </Link>
        </div>

        {/* Desktop Right Actions */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          {mounted && (
            <button
              type="button"
              onClick={toggleTheme}
              className="min-[1400px]:hidden tap-feedback w-9 h-9 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] hover:border-[var(--border-strong)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--foreground)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              aria-label={theme === "light" ? "Cambiar a modo oscuro" : "Cambiar a modo claro"}
              title={theme === "light" ? "Modo Oscuro" : "Modo Claro"}
            >
              {theme === "light" ? (
                <Moon size={16} weight="duotone" className="text-[var(--accent)]" />
              ) : (
                <Sun size={16} weight="duotone" className="text-orange-400" />
              )}
            </button>
          )}

          {/* Language Segmented Control */}
          <div
            role="group"
            aria-label={language === "es" ? "Idioma" : "Language"}
            className="flex items-center p-1 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] text-xs font-semibold"
          >
            <button
              type="button"
              onClick={() => setLanguage("es")}
              className={`px-2.5 py-1 rounded-lg transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                language === "es"
                  ? "bg-[var(--surface)] text-[var(--foreground)] shadow-sm"
                  : "text-[var(--text-muted)] hover:text-[var(--foreground)]"
              }`}
            >
              ES
            </button>
            <button
              type="button"
              onClick={() => setLanguage("en")}
              className={`px-2.5 py-1 rounded-lg transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                language === "en"
                  ? "bg-[var(--surface)] text-[var(--foreground)] shadow-sm"
                  : "text-[var(--text-muted)] hover:text-[var(--foreground)]"
              }`}
            >
              EN
            </button>
          </div>

          {/* Primary Locked CTA */}
          <Link
            href="/#contacto"
            onClick={(e) => handleLinkClick(e, "#contacto")}
            className="tap-feedback inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#ffffff] bg-[var(--accent)] hover:bg-[var(--accent-hover)] rounded-xl whitespace-nowrap shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--accent)]"
          >
            <span>{t.navbar.contactame[language]}</span>
            <ArrowUpRight size={15} weight="bold" aria-hidden="true" />
          </Link>
        </div>

        {/* Mobile Actions: Theme Toggle + Menu Button */}
        <div className="flex items-center gap-2 lg:hidden">
          {mounted && (
            <button
              type="button"
              onClick={toggleTheme}
              className="tap-feedback min-w-[40px] min-h-[40px] rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--foreground)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              aria-label={theme === "light" ? "Cambiar a modo oscuro" : "Cambiar a modo claro"}
            >
              {theme === "light" ? (
                <Moon size={18} weight="duotone" className="text-[var(--accent)]" />
              ) : (
                <Sun size={18} weight="duotone" className="text-orange-400" />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--foreground)] hover:bg-[var(--surface-subtle)] rounded-xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            aria-label={isOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={isOpen}
          >
            {isOpen ? <X size={20} weight="bold" /> : <List size={20} weight="bold" />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
            className="pointer-events-auto max-w-7xl mx-auto mt-2 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-[var(--card-shadow-hover)] lg:hidden overflow-hidden"
          >
            <div className="flex flex-col p-4 gap-1.5">
              {navItems.map((item) => {
                const isActive = isHome && activeSection === item.id;
                return (
                  <Link
                    key={item.id}
                    href={`/${item.href}`}
                    onClick={(e) => handleLinkClick(e, item.href)}
                    className={`min-h-[44px] px-3.5 rounded-xl flex items-center text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-[var(--accent-soft)] text-[var(--accent)] font-semibold"
                        : "text-[var(--text-secondary)] hover:text-[var(--foreground)] hover:bg-[var(--surface-subtle)]"
                    }`}
                  >
                    {item.name}
                  </Link>
                );
              })}

              <Link
                href="/brief"
                onClick={() => setIsOpen(false)}
                className={`min-h-[44px] px-3.5 rounded-xl flex items-center gap-2 text-sm font-medium transition-colors ${
                  isBrief
                    ? "bg-[var(--accent-soft)] text-[var(--accent)] font-semibold"
                    : "text-[var(--text-secondary)] hover:text-[var(--foreground)] hover:bg-[var(--surface-subtle)]"
                }`}
              >
                <ClipboardText size={16} weight="duotone" aria-hidden="true" />
                <span>{t.navbar.brief[language]}</span>
              </Link>

              <Link
                href="/#contacto"
                onClick={(e) => handleLinkClick(e, "#contacto")}
                className="tap-feedback min-h-[44px] mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#ffffff] bg-[var(--accent)] hover:bg-[var(--accent-hover)] rounded-xl"
              >
                <span>{t.navbar.contactame[language]}</span>
                <ArrowUpRight size={15} weight="bold" aria-hidden="true" />
              </Link>

              {/* Mobile Language Switcher */}
              <div className="flex items-center gap-2 mt-2 pt-3 border-t border-[var(--border)] text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setLanguage("es");
                    setIsOpen(false);
                  }}
                  className={`flex-1 min-h-[40px] rounded-xl border text-center transition-colors cursor-pointer ${
                    language === "es"
                      ? "bg-[var(--surface-subtle)] border-[var(--border-strong)] text-[var(--foreground)]"
                      : "border-transparent text-[var(--text-muted)] hover:text-[var(--foreground)]"
                  }`}
                >
                  ESPAÑOL
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLanguage("en");
                    setIsOpen(false);
                  }}
                  className={`flex-1 min-h-[40px] rounded-xl border text-center transition-colors cursor-pointer ${
                    language === "en"
                      ? "bg-[var(--surface-subtle)] border-[var(--border-strong)] text-[var(--foreground)]"
                      : "border-transparent text-[var(--text-muted)] hover:text-[var(--foreground)]"
                  }`}
                >
                  ENGLISH
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
