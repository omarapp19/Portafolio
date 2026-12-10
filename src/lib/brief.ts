export type Lang = "es" | "en";

export interface BriefOption {
  id: string;
  label: { es: string; en: string };
  description?: { es: string; en: string };
}

export interface ProjectBriefFormData {
  // Paso 1: Cliente y Negocio
  clientName: string;
  companyName: string;
  businessActivity: string;
  email: string;
  whatsapp: string;
  currentWebsite: string;
  targetAudience: string;

  // Paso 2: Tipo, Objetivo y Funciones
  projectTypes: string[];
  projectStage: "from_scratch" | "redesign" | "replace_manual" | "scale_existing";
  mainGoal: string;
  features: string[];
  customFeatures: string;

  // Paso 3: Diseno, Integraciones, Plazo y Presupuesto
  brandStatus: "complete" | "partial" | "none";
  visualStyles: string[];
  references: string;
  integrations: string[];
  customIntegrations: string;
  timeline: "asap" | "2_4_weeks" | "1_2_months" | "flexible";
  budget: "under_500" | "500_1500" | "1500_3500" | "over_3500" | "to_define";
  extraNotes: string;
}

export const INITIAL_BRIEF_DATA: ProjectBriefFormData = {
  clientName: "",
  companyName: "",
  businessActivity: "",
  email: "",
  whatsapp: "",
  currentWebsite: "",
  targetAudience: "",

  projectTypes: [],
  projectStage: "from_scratch",
  mainGoal: "",
  features: [],
  customFeatures: "",

  brandStatus: "partial",
  visualStyles: [],
  references: "",
  integrations: [],
  customIntegrations: "",
  timeline: "1_2_months",
  budget: "to_define",
  extraNotes: "",
};

export const PROJECT_TYPE_OPTIONS: BriefOption[] = [
  {
    id: "landing",
    label: { es: "Landing / Sitio Web", en: "Landing / Website" },
    description: {
      es: "Presencia web y captación de clientes",
      en: "Online presence & lead capture",
    },
  },
  {
    id: "ecommerce",
    label: { es: "Tienda en Línea", en: "Online Store" },
    description: {
      es: "Catálogo, carrito, pedidos y pagos",
      en: "Catalog, cart, orders & payments",
    },
  },
  {
    id: "webapp_saas",
    label: { es: "Web App / SaaS", en: "Web App / SaaS" },
    description: {
      es: "Plataforma con cuentas y lógica propia",
      en: "Custom platform with user accounts",
    },
  },
  {
    id: "erp_internal",
    label: { es: "Sistema Interno (ERP / POS)", en: "Internal System (ERP / POS)" },
    description: {
      es: "Inventario, ventas, cajas y reportes",
      en: "Inventory, sales, POS & reporting",
    },
  },
  {
    id: "mobile_app",
    label: { es: "App Móvil (Android / iOS)", en: "Mobile App (Android / iOS)" },
    description: {
      es: "Experiencia instalable para teléfonos",
      en: "Mobile experience for smartphones",
    },
  },
  {
    id: "automation_ai",
    label: { es: "Automatización / IA", en: "Automation / AI" },
    description: {
      es: "Bots, flujos automáticos o asistentes",
      en: "Bots, workflows or AI assistants",
    },
  },
];

export const PROJECT_STAGE_OPTIONS: BriefOption[] = [
  { id: "from_scratch", label: { es: "Desde cero", en: "From scratch" } },
  { id: "redesign", label: { es: "Mejorar web/app actual", en: "Upgrade existing site/app" } },
  { id: "replace_manual", label: { es: "Reemplazar Excel o papel", en: "Replace spreadsheets/paper" } },
  { id: "scale_existing", label: { es: "Agregar funciones", en: "Add new features" } },
];

export const FEATURE_OPTIONS: BriefOption[] = [
  { id: "auth", label: { es: "Cuentas de usuario / Login", en: "User accounts / Login" } },
  { id: "roles", label: { es: "Roles y permisos", en: "User roles & permissions" } },
  { id: "admin_panel", label: { es: "Panel administrativo", en: "Admin dashboard" } },
  { id: "catalog", label: { es: "Catálogo de productos", en: "Product catalog" } },
  { id: "cart_orders", label: { es: "Carrito y pedidos", en: "Cart & orders" } },
  { id: "payments", label: { es: "Pagos o comprobantes", en: "Payments / receipt verification" } },
  { id: "multicurrency", label: { es: "Precios USD / Bs (BCV)", en: "Multi-currency / Exchange rate" } },
  { id: "inventory", label: { es: "Control de inventario", en: "Inventory management" } },
  { id: "bookings", label: { es: "Reservas o citas", en: "Bookings & appointments" } },
  { id: "reports", label: { es: "Reportes (PDF / Excel)", en: "Reports (PDF / Excel)" } },
  { id: "notifications", label: { es: "Avisos por WhatsApp / Email", en: "WhatsApp / Email alerts" } },
  { id: "ai_assistant", label: { es: "Asistente / IA", en: "AI assistant / automation" } },
];

export const BRAND_STATUS_OPTIONS: BriefOption[] = [
  { id: "complete", label: { es: "Tengo logo y guía visual", en: "Logo & brand guide ready" } },
  { id: "partial", label: { es: "Solo logo básico", en: "Basic logo only" } },
  { id: "none", label: { es: "Desde cero", en: "Need visual design" } },
];

export const VISUAL_STYLE_OPTIONS: BriefOption[] = [
  { id: "minimal", label: { es: "Minimalista", en: "Minimalist" } },
  { id: "corporate", label: { es: "Corporativo", en: "Corporate" } },
  { id: "dark_tech", label: { es: "Moderno / Oscuro", en: "Modern / Dark" } },
  { id: "vibrant", label: { es: "Vibrante", en: "Vibrant" } },
];

export const INTEGRATION_OPTIONS: BriefOption[] = [
  { id: "whatsapp", label: { es: "WhatsApp", en: "WhatsApp" } },
  { id: "payment_gateways", label: { es: "Pasarelas de pago", en: "Payment gateways" } },
  { id: "bcv_rates", label: { es: "Tasa BCV automática", en: "Auto exchange rates" } },
  { id: "erp_sync", label: { es: "ERP / Sistema actual", en: "Existing ERP sync" } },
  { id: "analytics", label: { es: "Google Analytics", en: "Google Analytics" } },
  { id: "none", label: { es: "Ninguna por ahora", en: "None for now" } },
];

export const TIMELINE_OPTIONS: BriefOption[] = [
  { id: "asap", label: { es: "Urgente", en: "Urgent" } },
  { id: "2_4_weeks", label: { es: "2 a 4 semanas", en: "2 to 4 weeks" } },
  { id: "1_2_months", label: { es: "1 a 2 meses", en: "1 to 2 months" } },
  { id: "flexible", label: { es: "Flexible", en: "Flexible" } },
];

export const BUDGET_OPTIONS: BriefOption[] = [
  { id: "under_500", label: { es: "< $500", en: "< $500" } },
  { id: "500_1500", label: { es: "$500 a $1,500", en: "$500 to $1,500" } },
  { id: "1500_3500", label: { es: "$1,500 a $3,500", en: "$1,500 to $3,500" } },
  { id: "over_3500", label: { es: "$3,500+", en: "$3,500+" } },
  { id: "to_define", label: { es: "A cotizar", en: "To be quoted" } },
];

export function findOptionLabels(ids: string[], pool: BriefOption[], lang: Lang = "es"): string[] {
  const map = new Map(pool.map((item) => [item.id, item.label[lang]]));
  return ids.map((id) => map.get(id) ?? id);
}

export function findSingleOptionLabel(id: string, pool: BriefOption[], lang: Lang = "es"): string {
  return pool.find((item) => item.id === id)?.label[lang] ?? id;
}

function buildArchitectureHints(data: ProjectBriefFormData): string[] {
  const hints: string[] = [];
  const types = new Set(data.projectTypes);
  const feats = new Set(data.features);
  const ints = new Set(data.integrations);

  if (types.has("mobile_app")) {
    hints.push("Stack sugerido para App Movil: React Native + Expo (o PWA instalable si prioriza tiempo/presupuesto).");
  }
  if (
    types.has("webapp_saas") ||
    types.has("ecommerce") ||
    types.has("erp_internal") ||
    types.has("landing")
  ) {
    hints.push("Stack web sugerido: Next.js / React + TypeScript + Tailwind CSS desplegado en Vercel.");
  }
  if (
    feats.has("auth") ||
    feats.has("roles") ||
    feats.has("inventory") ||
    feats.has("cart_orders") ||
    types.has("erp_internal")
  ) {
    hints.push("Base de datos y seguridad: Supabase / PostgreSQL con control de acceso por roles (RLS).");
  }
  if (feats.has("multicurrency") || ints.has("bcv_rates")) {
    hints.push("Modulo multimoneda: Sincronizacion de tasa oficial BCV y calculo consistente en USD y Bs.");
  }
  if (feats.has("ai_assistant") || types.has("automation_ai")) {
    hints.push("Automatizacion e IA: Flujos API / webhooks con validacion estructurada.");
  }
  if (ints.has("whatsapp") || feats.has("notifications")) {
    hints.push("Notificaciones: Definir si WhatsApp sera enlace directo prellenado o mensajeria automatizada.");
  }
  if (hints.length === 0) {
    hints.push("Definir alcance MVP, mapa de pantallas y modelo de datos inicial antes de estimar horas.");
  }
  return hints;
}

export function generateBriefMarkdown(
  data: ProjectBriefFormData,
  briefId: string,
  createdAtIso: string
): string {
  const projectTypeLabels = findOptionLabels(data.projectTypes, PROJECT_TYPE_OPTIONS, "es");
  const featureLabels = findOptionLabels(data.features, FEATURE_OPTIONS, "es");
  const styleLabels = findOptionLabels(data.visualStyles, VISUAL_STYLE_OPTIONS, "es");
  const integrationLabels = findOptionLabels(data.integrations, INTEGRATION_OPTIONS, "es");
  const hints = buildArchitectureHints(data);

  const lines: string[] = [
    `# Brief de Proyecto: ${data.companyName.trim() || data.clientName.trim()}`,
    "",
    `- **ID de referencia:** ${briefId}`,
    `- **Fecha de registro:** ${createdAtIso}`,
    "",
    "## 1. Datos del Cliente y del Negocio",
    `- **Nombre del cliente:** ${data.clientName.trim()}`,
    `- **Empresa / Marca:** ${data.companyName.trim() || "No especificado"}`,
    `- **Rubro / A que se dedica:** ${data.businessActivity.trim()}`,
    `- **Correo electronico:** ${data.email.trim()}`,
    `- **WhatsApp / Telefono:** ${data.whatsapp.trim() || "No especificado"}`,
    `- **Web o redes actuales:** ${data.currentWebsite.trim() || "No especificado"}`,
    `- **Publico objetivo:** ${data.targetAudience.trim() || "No especificado"}`,
    "",
    "## 2. Tipo de Proyecto, Objetivo y Alcance",
    `- **Tipo(s) de proyecto:** ${projectTypeLabels.length > 0 ? projectTypeLabels.join(", ") : "Por definir"}`,
    `- **Punto de partida:** ${findSingleOptionLabel(data.projectStage, PROJECT_STAGE_OPTIONS, "es")}`,
    "- **Objetivo principal:**",
    `  ${data.mainGoal.trim()}`,
    "- **Funcionalidades seleccionadas:**",
    ...(featureLabels.length > 0
      ? featureLabels.map((item) => `  - [x] ${item}`)
      : ["  - No se marcaron modulos predefinidos"]),
    "- **Detalles o flujos especificos:**",
    `  ${data.customFeatures.trim() || "Sin detalles adicionales"}`,
    "",
    "## 3. Diseno, Integraciones y Logistica",
    `- **Identidad visual:** ${findSingleOptionLabel(data.brandStatus, BRAND_STATUS_OPTIONS, "es")}`,
    `- **Estilo visual:** ${styleLabels.length > 0 ? styleLabels.join(", ") : "Abierto a propuesta"}`,
    `- **Referencias:** ${data.references.trim() || "Sin referencias indicadas"}`,
    `- **Integraciones:** ${integrationLabels.length > 0 ? integrationLabels.join(", ") : "Ninguna indicada"}${data.customIntegrations.trim() ? ` (${data.customIntegrations.trim()})` : ""}`,
    `- **Plazo deseado:** ${findSingleOptionLabel(data.timeline, TIMELINE_OPTIONS, "es")}`,
    `- **Presupuesto estimado:** ${findSingleOptionLabel(data.budget, BUDGET_OPTIONS, "es")}`,
    `- **Notas adicionales:** ${data.extraNotes.trim() || "Ninguna"}`,
    "",
    "## 4. Notas Tecnicas Iniciales para Desarrollo",
    ...hints.map((hint) => `- ${hint}`),
  ];

  return lines.join("\n");
}
