"use client";

import { useEffect, useState, useRef, useSyncExternalStore } from "react";
import { Sun, Moon, CaretRight, CaretLeft } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";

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

export default function ThemeToggle() {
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

  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoverOpenedAtRef = useRef<number>(0);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    };
  }, []);

  const handleMouseEnter = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    if (!isOpen) {
      hoverOpenedAtRef.current = Date.now();
      setIsOpen(true);
    }
  };

  const handleMouseLeave = () => {
    closeTimeoutRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 280);
  };

  const handleToggleOpen = () => {
    if (Date.now() - hoverOpenedAtRef.current < 400) {
      hoverOpenedAtRef.current = 0;
      return;
    }
    setIsOpen((prev) => !prev);
  };

  const toggleTheme = (newTheme: "dark" | "light") => {
    if (newTheme === theme) return;
    if (newTheme === "light") {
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

  if (!mounted) return null;

  const isLight = theme === "light";

  return (
    <div
      ref={containerRef}
      className={`hidden min-[1400px]:flex fixed left-0 top-1/2 -translate-y-1/2 z-40 items-center select-none transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${
        isOpen ? "translate-x-0" : "-translate-x-[calc(100%-2.5rem)]"
      }`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Solid Architectural Control Panel */}
      <div
        aria-hidden={!isOpen}
        className="py-3.5 px-3 flex flex-col items-center gap-2.5 bg-[var(--surface)] text-[var(--foreground)] border border-l-0 border-[var(--border)] shadow-[var(--card-shadow-hover)] rounded-br-2xl rounded-tr-none"
      >
        <span className="text-[10px] font-mono tracking-wider uppercase text-[var(--text-muted)] font-semibold">
          Tema
        </span>

        <div className="relative flex flex-col gap-2 p-1 rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] items-center">
          {/* Sliding Capsule Indicator */}
          <motion.div
            className="absolute w-7 h-7 rounded-full border"
            style={{
              backgroundColor: isLight ? "rgba(249, 115, 22, 0.16)" : "rgba(59, 130, 246, 0.22)",
              borderColor: isLight ? "rgba(234, 88, 12, 0.45)" : "rgba(59, 130, 246, 0.5)",
            }}
            animate={{ y: isLight ? 0 : 36 }}
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 380, damping: 28 }
            }
          />

          <button
            type="button"
            tabIndex={isOpen ? 0 : -1}
            onClick={() => toggleTheme("light")}
            className={`w-7 h-7 flex items-center justify-center rounded-full transition-colors z-10 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
              isLight ? "text-orange-600" : "text-[var(--text-muted)] hover:text-[var(--foreground)]"
            }`}
            aria-label="Modo claro"
            title="Modo Claro"
          >
            <Sun size={15} weight={isLight ? "fill" : "regular"} />
          </button>

          <button
            type="button"
            tabIndex={isOpen ? 0 : -1}
            onClick={() => toggleTheme("dark")}
            className={`w-7 h-7 flex items-center justify-center rounded-full transition-colors z-10 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
              !isLight ? "text-[var(--accent)]" : "text-[var(--text-muted)] hover:text-[var(--foreground)]"
            }`}
            aria-label="Modo oscuro"
            title="Modo Oscuro"
          >
            <Moon size={15} weight={!isLight ? "fill" : "regular"} />
          </button>
        </div>
      </div>

      {/* Permanently Attached Handle Tab */}
      <button
        type="button"
        onClick={handleToggleOpen}
        className="w-10 h-20 rounded-r-2xl flex flex-col items-center justify-center gap-1.5 cursor-pointer bg-[var(--surface)] border border-l-0 border-[var(--border)] text-[var(--text-secondary)] shadow-[var(--card-shadow)] hover:bg-[var(--surface-elevated)] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        aria-label={isOpen ? "Cerrar panel de tema" : "Abrir panel de tema"}
        aria-expanded={isOpen}
        title={isOpen ? "Cerrar panel de tema" : "Cambiar a modo " + (isLight ? "oscuro" : "claro")}
      >
        {isOpen ? (
          <CaretLeft size={16} weight="bold" className="text-[var(--text-muted)]" />
        ) : (
          <>
            <span className={isLight ? "text-orange-600" : "text-[var(--accent)]"}>
              {isLight ? <Sun size={16} weight="fill" /> : <Moon size={16} weight="fill" />}
            </span>
            <CaretRight size={11} className="text-[var(--text-muted)]" />
          </>
        )}
      </button>
    </div>
  );
}
