"use client";

import { useState, useRef, type PointerEvent as ReactPointerEvent } from "react";
import Image, { type StaticImageData } from "next/image";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import {
  ArrowUpRight,
  Certificate,
  GraduationCap,
  Medal,
} from "@phosphor-icons/react";
import { useLanguage } from "@/context/LanguageContext";
import pythonBadge1 from "../../public/projects/python 1.png";
import pythonBadge2 from "../../public/projects/python 2.png";

type IssuerFilter = "all" | "Platzi" | "Cisco Networking Academy";
type BadgeKey = "p1" | "p2";

interface Certification {
  title: string;
  issuer: "Platzi" | "Cisco Networking Academy";
  link: string;
  badgeKey?: BadgeKey;
}

interface InteractiveBadgeCardProps {
  badgeKey: BadgeKey;
  title: string;
  imageSrc: StaticImageData;
  imageAlt: string;
  link: string;
  accentColor: string;
  isHighlighted: boolean;
  onHighlightChange: (key: BadgeKey | null) => void;
  shouldReduceMotion: boolean;
}

function InteractiveBadgeCard({
  badgeKey,
  title,
  imageSrc,
  imageAlt,
  link,
  accentColor,
  isHighlighted,
  onHighlightChange,
  shouldReduceMotion,
}: InteractiveBadgeCardProps) {
  const cardRef = useRef<HTMLAnchorElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothRotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [14, -14]), {
    stiffness: 320,
    damping: 24,
  });
  const smoothRotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-14, 14]), {
    stiffness: 320,
    damping: 24,
  });

  const glareX = useSpring(useTransform(mouseX, [-0.5, 0.5], [15, 85]), {
    stiffness: 260,
    damping: 26,
  });
  const glareY = useSpring(useTransform(mouseY, [-0.5, 0.5], [15, 85]), {
    stiffness: 260,
    damping: 26,
  });

  const glareBackground = useMotionTemplate`radial-gradient(140px circle at ${glareX}% ${glareY}%, rgba(255, 255, 255, 0.34), transparent 70%)`;

  const handlePointerMove = (e: ReactPointerEvent<HTMLAnchorElement>) => {
    if (shouldReduceMotion || e.pointerType !== "mouse" || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(nx);
    mouseY.set(ny);
  };

  const handlePointerEnter = (e: ReactPointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType === "mouse") {
      setIsHovered(true);
    }
    onHighlightChange(badgeKey);
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    mouseX.set(0);
    mouseY.set(0);
    onHighlightChange(null);
  };

  const activeVisual = isHovered || isHighlighted;

  return (
    <motion.a
      ref={cardRef}
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${title} (Cisco Networking Academy)`}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onFocus={() => onHighlightChange(badgeKey)}
      onBlur={() => onHighlightChange(null)}
      animate={
        shouldReduceMotion
          ? undefined
          : {
              y: activeVisual ? -4 : 0,
              scale: activeVisual ? 1.04 : 1,
            }
      }
      transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
      style={
        shouldReduceMotion
          ? undefined
          : {
              rotateX: smoothRotateX,
              rotateY: smoothRotateY,
              transformStyle: "preserve-3d",
            }
      }
      className={`group relative rounded-2xl p-3 flex flex-col items-center gap-2 border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] active:scale-[0.97] ${
        activeVisual
          ? "border-sky-500/60 bg-[var(--surface-elevated)] shadow-lg"
          : "border-[var(--border)] bg-[var(--surface-subtle)]/80 hover:border-sky-500/40"
      }`}
    >
      {/* Dynamic specular glare */}
      {!shouldReduceMotion && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-200"
          style={{
            background: glareBackground,
            opacity: activeVisual ? 1 : 0,
          }}
        />
      )}

      <div
        className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center"
        style={{
          filter: `drop-shadow(0 10px 18px ${accentColor})`,
          transform: shouldReduceMotion ? undefined : "translateZ(18px)",
        }}
      >
        <Image
          src={imageSrc}
          alt={imageAlt}
          className="w-full h-full object-contain"
        />
      </div>

      <span className="relative z-10 inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--text-secondary)] group-hover:text-[var(--accent)] transition-colors">
        {title}
        <ArrowUpRight size={11} weight="bold" aria-hidden="true" />
      </span>
    </motion.a>
  );
}

export default function ExperienceEducation() {
  const { language, t } = useLanguage();
  const shouldReduceMotion = useReducedMotion() ?? false;

  const [activeIssuer, setActiveIssuer] = useState<IssuerFilter>("all");
  const [hoveredBadgeKey, setHoveredBadgeKey] = useState<BadgeKey | null>(null);

  const certificationsList: Certification[] = [
    {
      title: t.experience.list.c1[language],
      issuer: "Platzi",
      link: "https://platzi.com/p/omarapp/curso/1758-course/diploma/detalle/",
    },
    {
      title: t.experience.list.c2[language],
      issuer: "Platzi",
      link: "https://platzi.com/p/omarapp/curso/1545-course/diploma/detalle/",
    },
    {
      title: t.experience.list.c3[language],
      issuer: "Platzi",
      link: "https://platzi.com/p/omarapp/curso/1741-course/diploma/detalle/",
    },
    {
      title: t.experience.list.c4[language],
      issuer: "Platzi",
      link: "https://platzi.com/p/omarapp/curso/1986-course/diploma/detalle/",
    },
    {
      title: t.experience.list.c5[language],
      issuer: "Platzi",
      link: "https://platzi.com/p/omarapp/curso/1309-course/diploma/detalle/",
    },
    {
      title: t.experience.list.c6[language],
      issuer: "Platzi",
      link: "https://platzi.com/p/omarapp/curso/1981-course/diploma/detalle/",
    },
    {
      title: "Python Essentials 1",
      issuer: "Cisco Networking Academy",
      link: "https://drive.google.com/file/d/1gkG1UKCtMBk-YJJw5bnhFa06YIvsSjYx/view?usp=sharing",
      badgeKey: "p1",
    },
    {
      title: "Python Essentials 2",
      issuer: "Cisco Networking Academy",
      link: "https://drive.google.com/file/d/1uJ6-3MT4sFSbw9me16cjfKqXaWkDMA0m/view?usp=sharing",
      badgeKey: "p2",
    },
  ];

  const filteredCertifications =
    activeIssuer === "all"
      ? certificationsList
      : certificationsList.filter((cert) => cert.issuer === activeIssuer);

  const filterTabs: { id: IssuerFilter; label: string; count: number }[] = [
    {
      id: "all",
      label: t.experience.filterAll[language],
      count: certificationsList.length,
    },
    {
      id: "Platzi",
      label: "Platzi",
      count: certificationsList.filter((c) => c.issuer === "Platzi").length,
    },
    {
      id: "Cisco Networking Academy",
      label: "Cisco",
      count: certificationsList.filter(
        (c) => c.issuer === "Cisco Networking Academy"
      ).length,
    },
  ];

  return (
    <section
      id="experiencia"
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
            {t.experience.title[language]}
          </motion.h2>
          <motion.p
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{
              duration: 0.45,
              delay: 0.06,
              ease: [0.23, 1, 0.32, 1],
            }}
            className="text-[var(--text-secondary)] text-base md:text-lg leading-relaxed max-w-[60ch]"
          >
            {t.experience.subtitle[language]}
          </motion.p>
        </div>

        {/* Academic Education Spotlight Card */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
          className="surface-card rounded-2xl p-6 sm:p-7 mb-6 flex flex-col gap-5 relative overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-blue-500/[0.08] via-transparent to-sky-500/[0.05] pointer-events-none"
          />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent)] flex items-center justify-center shrink-0">
              <GraduationCap size={26} weight="duotone" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-semibold tracking-wider text-[var(--accent)] uppercase">
                {t.experience.educationTitle[language]}
              </span>
              <h3 className="text-lg sm:text-xl font-bold text-[var(--foreground)]">
                {t.experience.degree[language]}
              </h3>
              <span className="text-sm text-[var(--text-secondary)]">
                Universidad Rafael Belloso Chacín (URBE)
              </span>
            </div>
            <span className="sm:ml-auto inline-flex w-fit items-center text-xs font-semibold uppercase tracking-wide text-white bg-[var(--accent)] rounded-full px-3.5 py-1.5 shadow-sm">
              {t.experience.degreeStatus[language]}
            </span>
          </div>

          {/* Animated Academic Progress Bar (GPU scaleX only) */}
          <div className="relative z-10 pt-3 border-t border-[var(--border)] flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[var(--text-muted)]">
                {t.experience.degreeProgress[language]}
              </span>
              <span className="font-mono tabular-nums font-semibold text-[var(--accent)]">
                {t.experience.degreeStatus[language]}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-[var(--surface-subtle)] border border-[var(--border)] overflow-hidden">
              <motion.div
                initial={
                  shouldReduceMotion ? { scaleX: 0.9 } : { scaleX: 0 }
                }
                whileInView={{ scaleX: 0.9 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : { duration: 0.85, ease: [0.23, 1, 0.32, 1] }
                }
                style={{ transformOrigin: "left center" }}
                className="h-full w-full rounded-full bg-gradient-to-r from-[var(--accent)] to-sky-500"
              />
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Certifications Card */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
              duration: 0.45,
              delay: 0.05,
              ease: [0.23, 1, 0.32, 1],
            }}
            className="surface-card rounded-2xl p-6 sm:p-7 lg:col-span-8 flex flex-col gap-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                  {t.experience.coursesTitle[language]}
                </span>
                <span className="text-xs font-mono tabular-nums px-2 py-0.5 rounded-full bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--text-secondary)]">
                  {filteredCertifications.length}
                </span>
              </div>

              {/* Issuer Filter Pills */}
              <div
                role="tablist"
                aria-label={t.experience.coursesTitle[language]}
                className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)]"
              >
                {filterTabs.map((tab) => {
                  const isActive = activeIssuer === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveIssuer(tab.id)}
                      className={`relative px-2.5 py-1 rounded-lg text-xs font-medium transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                        isActive
                          ? "text-white"
                          : "text-[var(--text-secondary)] hover:text-[var(--foreground)]"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="experience-issuer-pill"
                          transition={
                            shouldReduceMotion
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 420, damping: 32 }
                          }
                          className="absolute inset-0 rounded-lg bg-[var(--accent)] shadow-xs"
                        />
                      )}
                      <span className="relative z-10 inline-flex items-center gap-1.5">
                        <span>{tab.label}</span>
                        <span
                          className={`font-mono tabular-nums text-[10px] ${
                            isActive
                              ? "text-white/85"
                              : "text-[var(--text-muted)]"
                          }`}
                        >
                          {tab.count}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <motion.div
              layout={!shouldReduceMotion}
              className="grid grid-cols-1 sm:grid-cols-2 gap-3.5"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                {filteredCertifications.map((cert) => {
                  const isCisco = cert.issuer === "Cisco Networking Academy";
                  const isSyncedWithBadge =
                    cert.badgeKey !== undefined &&
                    hoveredBadgeKey === cert.badgeKey;

                  return (
                    <motion.a
                      key={cert.title}
                      layout={!shouldReduceMotion}
                      initial={
                        shouldReduceMotion ? false : { opacity: 0, scale: 0.96 }
                      }
                      animate={{ opacity: 1, scale: 1 }}
                      exit={
                        shouldReduceMotion
                          ? { opacity: 0 }
                          : { opacity: 0, scale: 0.96 }
                      }
                      transition={{
                        duration: 0.22,
                        ease: [0.23, 1, 0.32, 1],
                      }}
                      href={cert.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      onMouseEnter={() => {
                        if (cert.badgeKey) setHoveredBadgeKey(cert.badgeKey);
                      }}
                      onMouseLeave={() => {
                        if (cert.badgeKey) setHoveredBadgeKey(null);
                      }}
                      onFocus={() => {
                        if (cert.badgeKey) setHoveredBadgeKey(cert.badgeKey);
                      }}
                      onBlur={() => {
                        if (cert.badgeKey) setHoveredBadgeKey(null);
                      }}
                      className={`group tap-feedback flex items-start justify-between gap-3 p-3.5 rounded-xl border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                        isSyncedWithBadge
                          ? "border-sky-500/70 bg-sky-500/10 ring-2 ring-sky-500/30"
                          : "border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-elevated)]"
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div
                          className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 ${
                            isCisco
                              ? "bg-sky-500/12 border-sky-500/25 text-sky-600 dark:text-sky-400"
                              : "bg-emerald-500/12 border-emerald-500/25 text-emerald-600 dark:text-emerald-400"
                          }`}
                          aria-hidden="true"
                        >
                          <Certificate size={16} weight="duotone" />
                        </div>
                        <div className="flex flex-col gap-1 min-w-0">
                          <span className="text-sm font-semibold text-[var(--foreground)] group-hover:text-[var(--accent)] transition-colors leading-snug">
                            {cert.title}
                          </span>
                          <span
                            className={`inline-flex w-fit text-[11px] font-semibold px-2 py-0.5 rounded ${
                              isCisco
                                ? "bg-sky-500/12 text-sky-700 dark:text-sky-300"
                                : "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                            }`}
                          >
                            {cert.issuer}
                          </span>
                        </div>
                      </div>

                      <ArrowUpRight
                        size={15}
                        weight="bold"
                        aria-hidden="true"
                        className="text-[var(--text-muted)] group-hover:text-[var(--accent)] shrink-0 mt-1 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </motion.a>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          </motion.div>

          {/* Python Badges Showcase Card */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
              duration: 0.45,
              delay: 0.1,
              ease: [0.23, 1, 0.32, 1],
            }}
            className="surface-card rounded-2xl p-6 sm:p-7 lg:col-span-4 flex flex-col justify-between gap-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-semibold tracking-wider text-sky-600 dark:text-sky-400 uppercase">
                  {t.experience.achievementsTitle[language]}
                </span>
                <h3 className="text-lg font-bold text-[var(--foreground)] mt-1">
                  {t.experience.badgesTitle[language]}
                </h3>
              </div>
              <div className="w-9 h-9 rounded-xl bg-sky-500/12 border border-sky-500/25 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                <Medal size={18} weight="duotone" aria-hidden="true" />
              </div>
            </div>

            <div
              className="flex-1 rounded-xl border border-[var(--border)] bg-gradient-to-br from-sky-500/14 via-[var(--surface-subtle)] to-blue-600/14 p-4 sm:p-5 grid grid-cols-2 gap-3.5 items-center"
              style={{ perspective: "900px" }}
            >
              <InteractiveBadgeCard
                badgeKey="p1"
                title="Python 1"
                imageSrc={pythonBadge1}
                imageAlt="Cisco Python Essentials 1 Badge"
                link="https://drive.google.com/file/d/1gkG1UKCtMBk-YJJw5bnhFa06YIvsSjYx/view?usp=sharing"
                accentColor="rgba(14, 165, 233, 0.26)"
                isHighlighted={hoveredBadgeKey === "p1"}
                onHighlightChange={setHoveredBadgeKey}
                shouldReduceMotion={shouldReduceMotion}
              />
              <InteractiveBadgeCard
                badgeKey="p2"
                title="Python 2"
                imageSrc={pythonBadge2}
                imageAlt="Cisco Python Essentials 2 Badge"
                link="https://drive.google.com/file/d/1uJ6-3MT4sFSbw9me16cjfKqXaWkDMA0m/view?usp=sharing"
                accentColor="rgba(37, 99, 235, 0.26)"
                isHighlighted={hoveredBadgeKey === "p2"}
                onHighlightChange={setHoveredBadgeKey}
                shouldReduceMotion={shouldReduceMotion}
              />
            </div>

            <p className="text-xs text-[var(--text-muted)] text-center">
              {t.experience.badgesHint[language]}
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
