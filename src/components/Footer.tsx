"use client";

import { useLanguage } from "@/context/LanguageContext";

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const { language, t } = useLanguage();

  const socialLinks = [
    {
      name: "GitHub",
      href: "https://github.com/omarapp19",
    },
    {
      name: "LinkedIn",
      href: "https://www.linkedin.com/in/omar-perez-a25454176/",
    },
    {
      name: "Instagram",
      href: "https://www.instagram.com/omarapp/",
    },
    {
      name: "Email",
      href: "mailto:omarapp1921@gmail.com",
    },
  ];

  return (
    <footer className="w-full bg-[var(--surface)] border-t border-[var(--border)] py-8 px-4 sm:px-6 mt-auto font-sans relative z-10">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
        <div className="text-center sm:text-left">
          <span className="text-[var(--text-secondary)] font-medium">
            &copy; {currentYear} Omar Pérez. {t.footer.rights[language]}
          </span>
          <span className="text-xs text-[var(--text-muted)] block mt-1">
            {t.footer.credits[language]}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center sm:justify-end gap-5">
          {socialLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              target={link.href.startsWith("http") ? "_blank" : undefined}
              rel={link.href.startsWith("http") ? "noopener noreferrer" : undefined}
              className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors rounded-md px-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              {link.name}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
