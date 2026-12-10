import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import fs from "fs";
import path from "path";
import {
  BRAND_STATUS_OPTIONS,
  BUDGET_OPTIONS,
  FEATURE_OPTIONS,
  INTEGRATION_OPTIONS,
  PROJECT_STAGE_OPTIONS,
  PROJECT_TYPE_OPTIONS,
  ProjectBriefFormData,
  TIMELINE_OPTIONS,
  VISUAL_STYLE_OPTIONS,
  findOptionLabels,
  findSingleOptionLabel,
  generateBriefMarkdown,
} from "@/lib/brief";

export const runtime = "nodejs";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeSlug(text: string): string {
  return (
    text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 32) || "proyecto"
  );
}

function normalizePayload(raw: Partial<ProjectBriefFormData>): ProjectBriefFormData {
  const safeString = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const safeArray = (v: unknown) =>
    Array.isArray(v) ? v.filter((item): item is string => typeof item === "string" && item.trim().length > 0) : [];

  return {
    clientName: safeString(raw.clientName),
    companyName: safeString(raw.companyName),
    businessActivity: safeString(raw.businessActivity),
    email: safeString(raw.email),
    whatsapp: safeString(raw.whatsapp),
    currentWebsite: safeString(raw.currentWebsite),
    targetAudience: safeString(raw.targetAudience),

    projectTypes: safeArray(raw.projectTypes),
    projectStage:
      raw.projectStage === "redesign" ||
      raw.projectStage === "replace_manual" ||
      raw.projectStage === "scale_existing"
        ? raw.projectStage
        : "from_scratch",
    mainGoal: safeString(raw.mainGoal),
    features: safeArray(raw.features),
    customFeatures: safeString(raw.customFeatures),

    brandStatus:
      raw.brandStatus === "complete" || raw.brandStatus === "none" ? raw.brandStatus : "partial",
    visualStyles: safeArray(raw.visualStyles),
    references: safeString(raw.references),
    integrations: safeArray(raw.integrations),
    customIntegrations: safeString(raw.customIntegrations),
    timeline:
      raw.timeline === "asap" || raw.timeline === "2_4_weeks" || raw.timeline === "flexible"
        ? raw.timeline
        : "1_2_months",
    budget:
      raw.budget === "under_500" ||
      raw.budget === "500_1500" ||
      raw.budget === "1500_3500" ||
      raw.budget === "over_3500"
        ? raw.budget
        : "to_define",
    extraNotes: safeString(raw.extraNotes),
  };
}

export async function POST(request: Request) {
  try {
    let rawBody: Partial<ProjectBriefFormData>;
    try {
      rawBody = (await request.json()) as Partial<ProjectBriefFormData>;
    } catch {
      return NextResponse.json(
        { error: "El cuerpo de la solicitud no es un JSON válido." },
        { status: 400 }
      );
    }

    const data = normalizePayload(rawBody);

    if (!data.clientName || !data.email || !data.businessActivity || data.projectTypes.length === 0 || !data.mainGoal) {
      return NextResponse.json(
        { error: "Faltan campos obligatorios del brief (nombre, correo, rubro, tipo de proyecto u objetivo)." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      return NextResponse.json(
        { error: "La dirección de correo electrónico no es válida." },
        { status: 400 }
      );
    }

    const now = new Date();
    const briefId = `BRF-${now.getTime().toString(36).toUpperCase()}`;
    const createdAtIso = now.toISOString();
    const markdown = generateBriefMarkdown(data, briefId, createdAtIso);

    const record = {
      id: briefId,
      createdAt: createdAtIso,
      data,
      markdown,
    };

    try {
      const briefsPath = path.join(process.cwd(), "briefs.json");
      let existing: unknown[] = [];
      if (fs.existsSync(briefsPath)) {
        const content = fs.readFileSync(briefsPath, "utf-8");
        const parsed = JSON.parse(content);
        if (Array.isArray(parsed)) {
          existing = parsed;
        }
      }
      existing.push(record);
      fs.writeFileSync(briefsPath, JSON.stringify(existing, null, 2), "utf-8");
    } catch (err) {
      console.error("Error saving brief locally:", err);
    }

    const smtpHost = process.env.SMTP_HOST;
    const smtpPort = process.env.SMTP_PORT;
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    const toEmail = process.env.CONTACT_EMAIL || "omarapp1921@gmail.com";

    const isSmtpConfigured = Boolean(smtpHost && smtpPort && smtpUser && smtpPass);
    let emailSent = false;

    if (isSmtpConfigured) {
      try {
        const transporter = nodemailer.createTransport({
          host: smtpHost,
          port: parseInt(smtpPort as string, 10),
          secure: smtpPort === "465",
          auth: {
            user: smtpUser,
            pass: smtpPass,
          },
          connectionTimeout: 8000,
          greetingTimeout: 8000,
          socketTimeout: 10000,
        });

        const projectName = data.companyName || data.clientName;
        const projectTypesList = findOptionLabels(data.projectTypes, PROJECT_TYPE_OPTIONS, "es");
        const featureLabels = findOptionLabels(data.features, FEATURE_OPTIONS, "es");
        const styleLabels = findOptionLabels(data.visualStyles, VISUAL_STYLE_OPTIONS, "es");
        const integrationLabels = findOptionLabels(data.integrations, INTEGRATION_OPTIONS, "es");
        const slug = sanitizeSlug(projectName);

        const htmlBody = `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 720px; margin: 0 auto; padding: 24px; color: #18181b; background: #ffffff;">
            <div style="border-bottom: 2px solid #2563eb; padding-bottom: 14px; margin-bottom: 20px;">
              <p style="margin: 0; font-size: 12px; color: #2563eb; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em;">
                Nuevo Brief de Proyecto (${escapeHtml(briefId)})
              </p>
              <h1 style="margin: 6px 0 0 0; font-size: 22px; color: #09090b;">
                ${escapeHtml(projectName)}
              </h1>
            </div>

            <h2 style="font-size: 15px; color: #2563eb; margin: 20px 0 8px;">1. Cliente y Negocio</h2>
            <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
              <tr><td style="padding: 6px 0; color: #52525b; width: 170px;"><strong>Cliente:</strong></td><td style="padding: 6px 0;">${escapeHtml(data.clientName)}</td></tr>
              <tr><td style="padding: 6px 0; color: #52525b;"><strong>Empresa / Marca:</strong></td><td style="padding: 6px 0;">${escapeHtml(data.companyName || "No especificado")}</td></tr>
              <tr><td style="padding: 6px 0; color: #52525b;"><strong>Rubro:</strong></td><td style="padding: 6px 0;">${escapeHtml(data.businessActivity)}</td></tr>
              <tr><td style="padding: 6px 0; color: #52525b;"><strong>Correo:</strong></td><td style="padding: 6px 0;"><a href="mailto:${escapeHtml(data.email)}">${escapeHtml(data.email)}</a></td></tr>
              <tr><td style="padding: 6px 0; color: #52525b;"><strong>WhatsApp / Teléfono:</strong></td><td style="padding: 6px 0;">${escapeHtml(data.whatsapp || "No especificado")}</td></tr>
              <tr><td style="padding: 6px 0; color: #52525b;"><strong>Web / Redes actuales:</strong></td><td style="padding: 6px 0;">${escapeHtml(data.currentWebsite || "No especificado")}</td></tr>
              <tr><td style="padding: 6px 0; color: #52525b;"><strong>Público objetivo:</strong></td><td style="padding: 6px 0;">${escapeHtml(data.targetAudience || "No especificado")}</td></tr>
            </table>

            <h2 style="font-size: 15px; color: #2563eb; margin: 22px 0 8px;">2. Tipo de Proyecto y Funciones</h2>
            <p style="margin: 4px 0; font-size: 14px;"><strong>Tipos:</strong> ${escapeHtml(projectTypesList.join(", "))}</p>
            <p style="margin: 4px 0; font-size: 14px;"><strong>Etapa:</strong> ${escapeHtml(findSingleOptionLabel(data.projectStage, PROJECT_STAGE_OPTIONS, "es"))}</p>
            <div style="margin-top: 8px; background: #f4f4f5; border-left: 3px solid #2563eb; padding: 12px; border-radius: 4px; font-size: 14px;">
              ${escapeHtml(data.mainGoal).replace(/\n/g, "<br>")}
            </div>
            <p style="margin: 10px 0 4px; font-size: 14px;"><strong>Funciones seleccionadas:</strong> ${escapeHtml(featureLabels.length ? featureLabels.join(", ") : "Ninguna predefinida")}</p>
            ${
              data.customFeatures
                ? `<div style="margin-top: 8px; background: #f4f4f5; padding: 12px; border-radius: 4px; font-size: 14px;"><strong>Detalles específicos:</strong><br>${escapeHtml(data.customFeatures).replace(/\n/g, "<br>")}</div>`
                : ""
            }

            <h2 style="font-size: 15px; color: #2563eb; margin: 22px 0 8px;">3. Diseño, Integraciones y Logística</h2>
            <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
              <tr><td style="padding: 6px 0; color: #52525b; width: 170px;"><strong>Marca / Logo:</strong></td><td style="padding: 6px 0;">${escapeHtml(findSingleOptionLabel(data.brandStatus, BRAND_STATUS_OPTIONS, "es"))}</td></tr>
              <tr><td style="padding: 6px 0; color: #52525b;"><strong>Estilo visual:</strong></td><td style="padding: 6px 0;">${escapeHtml(styleLabels.length ? styleLabels.join(", ") : "Abierto a propuesta")}</td></tr>
              <tr><td style="padding: 6px 0; color: #52525b;"><strong>Referencias:</strong></td><td style="padding: 6px 0;">${escapeHtml(data.references || "Ninguna")}</td></tr>
              <tr><td style="padding: 6px 0; color: #52525b;"><strong>Integraciones:</strong></td><td style="padding: 6px 0;">${escapeHtml(integrationLabels.length ? integrationLabels.join(", ") : "Ninguna")}${data.customIntegrations ? ` (${escapeHtml(data.customIntegrations)})` : ""}</td></tr>
              <tr><td style="padding: 6px 0; color: #52525b;"><strong>Plazo deseado:</strong></td><td style="padding: 6px 0;">${escapeHtml(findSingleOptionLabel(data.timeline, TIMELINE_OPTIONS, "es"))}</td></tr>
              <tr><td style="padding: 6px 0; color: #52525b;"><strong>Presupuesto:</strong></td><td style="padding: 6px 0;">${escapeHtml(findSingleOptionLabel(data.budget, BUDGET_OPTIONS, "es"))}</td></tr>
            </table>
            ${
              data.extraNotes
                ? `<div style="margin-top: 10px; background: #f4f4f5; padding: 12px; border-radius: 4px; font-size: 14px;"><strong>Notas adicionales:</strong><br>${escapeHtml(data.extraNotes).replace(/\n/g, "<br>")}</div>`
                : ""
            }

            <h2 style="font-size: 15px; color: #2563eb; margin: 26px 0 8px;">Especificación Técnica en Markdown (lista para trabajar)</h2>
            <pre style="background: #09090b; color: #f4f4f5; padding: 16px; border-radius: 8px; font-size: 12px; line-height: 1.5; white-space: pre-wrap; word-break: break-word;">${escapeHtml(markdown)}</pre>
          </div>
        `;

        await transporter.sendMail({
          from: `"${data.clientName}" <${smtpUser}>`,
          replyTo: data.email,
          to: toEmail,
          subject: `Nuevo Brief de Proyecto: ${projectName} (${briefId})`,
          text: markdown,
          html: htmlBody,
          attachments: [
            {
              filename: `brief-${slug}-${briefId.toLowerCase()}.md`,
              content: markdown,
              contentType: "text/markdown; charset=utf-8",
            },
          ],
        });
        emailSent = true;
      } catch (mailError) {
        console.error("SMTP sendMail failed (returning fallback brief):", mailError);
      }
    }

    return NextResponse.json({
      success: true,
      briefId,
      emailSent,
      markdown,
      message: emailSent
        ? "Brief enviado por correo electrónico con especificación técnica adjunta."
        : "Brief generado con éxito (listo para enviar por WhatsApp o descargar).",
    });
  } catch (error) {
    console.error("Error processing project brief:", error);
    return NextResponse.json(
      { error: "Error interno del servidor al procesar el brief del proyecto." },
      { status: 500 }
    );
  }
}
