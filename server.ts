import { z } from "zod";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import {
  appendLead,
  createPolicy,
  deleteLead,
  deletePolicy,
  getGcsInfo,
  readLeadsFromGCS,
  readPoliciesFromGCS,
  updateLead,
  updatePolicy,
  type LeadRecord,
  type LeadStatus,
  type PolicyRecord,
  type PolicyStatus,
} from "./gcsStore";

const PORT = Number(process.env.PORT || 3000);
const DIST_DIR = path.resolve(process.cwd(), "dist");
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "HilalKaya2026!";
const SESSION_SECRET =
  process.env.SESSION_SECRET ||
  crypto.createHash("sha256").update(`hks-session-${ADMIN_PASSWORD}`).digest("hex");
const SESSION_COOKIE = "hks_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

// Real-time Server-Sent Events (SSE) subscribers for /admin cockpit
const sseEncoder = new TextEncoder();
const adminStreams = new Set<ReadableStreamDefaultController<Uint8Array>>();

function broadcastAdminEvent(eventName: string, payload: unknown) {
  const chunk = sseEncoder.encode(`event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`);
  for (const ctrl of adminStreams) {
    try {
      ctrl.enqueue(chunk);
    } catch {
      adminStreams.delete(ctrl);
    }
  }
}

async function notifyTelegramIfConfigured(lead: LeadRecord) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return;

  const lines = [
    `🔔 *Yeni ${lead.type === "teklif" ? "Teklif Talebi" : "İletişim Mesajı"}*`,
    `📌 *Kod:* \`${lead.id}\``,
    `🛡️ *Branş / Konu:* ${lead.branch}`,
    `👤 *Ad Soyad:* ${lead.fullName}`,
    `📞 *Telefon:* ${lead.phone}`,
    lead.city ? `📍 *Şehir:* ${lead.city}` : "",
    lead.tcKimlikNo ? `🪪 *T.C. / Vergi No:* ${lead.tcKimlikNo}` : "",
    lead.birthDate ? `🎂 *Doğum Tarihi:* ${lead.birthDate}` : "",
    lead.plate ? `🚗 *Plaka:* ${lead.plate}` : "",
    lead.licenseSerial ? `📄 *Ruhsat Seri:* ${lead.licenseSerial}` : "",
    lead.plateOrDetail ? `ℹ️ *Detay:* ${lead.plateOrDetail}` : "",
    lead.notes ? `📝 *Not:* ${lead.notes}` : "",
  ].filter(Boolean);

  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: lines.join("\n"),
        parse_mode: "Markdown",
      }),
    });
  } catch (err: any) {
    console.error("Telegram notify error:", err?.message || err);
  }
}

const quoteSchema = z.object({
  branch: z.string().min(2, "Lütfen bir sigorta branşı seçiniz."),
  fullName: z.string().trim().min(2, "Lütfen adınızı ve soyadınızı giriniz.").max(100),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\s()-]{10,20}$/, "Lütfen geçerli bir telefon numarası giriniz."),
  city: z.string().trim().max(60).optional().default("Kırşehir"),
  tcKimlikNo: z
    .string()
    .trim()
    .regex(/^([0-9]{10,11})?$/, "T.C. Kimlik / Vergi No 10 veya 11 haneli rakam olmalıdır.")
    .optional()
    .default(""),
  birthDate: z
    .string()
    .trim()
    .regex(/^(\d{4}-\d{2}-\d{2})?$/, "Doğum tarihi formatı geçersiz.")
    .optional()
    .default(""),
  plate: z.string().trim().max(24).optional().default(""),
  licenseSerial: z.string().trim().max(40).optional().default(""),
  plateOrDetail: z.string().trim().max(160).optional().default(""),
  notes: z.string().trim().max(600).optional().default(""),
  source: z.string().trim().max(40).optional().default("web"),
  website: z.string().max(0).optional(),
});

const contactSchema = z.object({
  fullName: z.string().trim().min(2, "Lütfen adınızı ve soyadınızı giriniz.").max(100),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\s()-]{10,20}$/, "Lütfen geçerli bir telefon numarası giriniz."),
  email: z
    .string()
    .trim()
    .email("Lütfen geçerli bir e-posta adresi giriniz.")
    .or(z.literal(""))
    .optional(),
  subject: z.string().trim().min(2, "Lütfen konu başlığı seçiniz.").max(80),
  message: z.string().trim().min(5, "Lütfen mesajınızı kısaca yazınız.").max(1000),
  website: z.string().max(0).optional(),
});

const updateLeadSchema = z.object({
  status: z.enum(["yeni", "arandi", "teklif_iletildi", "policelendi", "iptal"]).optional(),
  adminNote: z.string().max(1000).optional(),
});

const policyCreateSchema = z.object({
  leadId: z.string().trim().max(40).optional(),
  fullName: z.string().trim().min(2, "Ad Soyad zorunludur.").max(100),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\s()-]{10,20}$/, "Geçerli bir telefon numarası giriniz."),
  tcKimlikNo: z.string().trim().max(15).optional().default(""),
  birthDate: z.string().trim().max(20).optional().default(""),
  city: z.string().trim().max(60).optional().default("Kırşehir"),
  plate: z.string().trim().max(24).optional().default(""),
  licenseSerial: z.string().trim().max(40).optional().default(""),
  branch: z.string().trim().min(2, "Sigorta branşı seçiniz.").max(60),
  insurer: z.string().trim().min(2, "Sigorta şirketi seçiniz.").max(80),
  policyNumber: z.string().trim().max(80).optional().default(""),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Başlangıç tarihi geçersiz."),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Bitiş / yenileme tarihi geçersiz."),
  premium: z.string().trim().max(40).optional().default(""),
  notes: z.string().trim().max(1000).optional().default(""),
});

const policyUpdateSchema = z.object({
  fullName: z.string().trim().min(2).max(100).optional(),
  phone: z.string().trim().min(10).max(20).optional(),
  tcKimlikNo: z.string().trim().max(15).optional(),
  birthDate: z.string().trim().max(20).optional(),
  city: z.string().trim().max(60).optional(),
  plate: z.string().trim().max(24).optional(),
  licenseSerial: z.string().trim().max(40).optional(),
  branch: z.string().trim().max(60).optional(),
  insurer: z.string().trim().max(80).optional(),
  policyNumber: z.string().trim().max(80).optional(),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  premium: z.string().trim().max(40).optional(),
  status: z.enum(["aktif", "yenilendi", "iptal"]).optional(),
  lastContactedAt: z.string().optional(),
  notes: z.string().trim().max(1000).optional(),
});

const securityHeaders: Record<string, string> = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "SAMEORIGIN",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};

function jsonResponse(data: unknown, status = 200, extraHeaders: Record<string, string> = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...securityHeaders,
      ...extraHeaders,
    },
  });
}

function generateReferenceCode(prefix: string): string {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `${prefix}-${num}`;
}

function signSession(exp: number): string {
  const payload = String(exp);
  const sig = crypto.createHmac("sha256", SESSION_SECRET).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

function verifySessionCookie(req: Request): boolean {
  const cookieHeader = req.headers.get("cookie") || "";
  const pairs = cookieHeader.split(";").map((c) => c.trim());
  const match = pairs.find((p) => p.startsWith(`${SESSION_COOKIE}=`));
  if (!match) return false;

  const token = decodeURIComponent(match.slice(SESSION_COOKIE.length + 1));
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return false;

  const exp = Number(payload);
  if (!Number.isFinite(exp) || Date.now() > exp) return false;

  const expected = crypto.createHmac("sha256", SESSION_SECRET).update(payload).digest("hex");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}

function safePasswordEqual(input: string, secret: string): boolean {
  const a = crypto.createHash("sha256").update(input).digest();
  const b = crypto.createHash("sha256").update(secret).digest();
  return crypto.timingSafeEqual(a, b);
}

function buildCookieHeader(value: string, maxAgeSeconds: number, req: Request): string {
  const isHttps =
    req.headers.get("x-forwarded-proto") === "https" || new URL(req.url).protocol === "https:";
  return [
    `${SESSION_COOKIE}=${encodeURIComponent(value)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${maxAgeSeconds}`,
    isHttps ? "Secure" : "",
  ]
    .filter(Boolean)
    .join("; ");
}

const server = Bun.serve({
  hostname: "0.0.0.0",
  port: PORT,
  idleTimeout: 120,
  async fetch(req) {
    const url = new URL(req.url);
    const pathname = url.pathname;

    // Health check endpoint for Dokploy
    if (pathname === "/api/health") {
      return jsonResponse({
        status: "ok",
        service: "hilal-kaya-sigorta",
        runtime: `bun-${Bun.version}`,
        gcs: getGcsInfo(),
        timestamp: new Date().toISOString(),
      });
    }

    // ─── PUBLIC LEAD ENDPOINTS (STORED IN GCS) ───────────────────────────────
    if (pathname === "/api/teklif" && req.method === "POST") {
      try {
        const body = await req.json();
        const parsed = quoteSchema.safeParse(body);
        if (!parsed.success) {
          return jsonResponse(
            {
              ok: false,
              message: parsed.error.issues[0]?.message || "Form bilgilerini kontrol ediniz.",
              errors: parsed.error.flatten().fieldErrors,
            },
            400
          );
        }

        const now = new Date().toISOString();
        const referenceCode = generateReferenceCode("HKS");
        const lead: LeadRecord = {
          id: referenceCode,
          type: "teklif",
          status: "yeni",
          branch: parsed.data.branch,
          fullName: parsed.data.fullName,
          phone: parsed.data.phone,
          city: parsed.data.city || "Kırşehir",
          tcKimlikNo: parsed.data.tcKimlikNo || "",
          birthDate: parsed.data.birthDate || "",
          plate: parsed.data.plate ? parsed.data.plate.toUpperCase() : "",
          licenseSerial: parsed.data.licenseSerial ? parsed.data.licenseSerial.toUpperCase() : "",
          plateOrDetail: parsed.data.plateOrDetail || "",
          notes: parsed.data.notes || "",
          source: parsed.data.source || "web",
          adminNote: "",
          createdAt: now,
          updatedAt: now,
        };

        await appendLead(lead);
        broadcastAdminEvent("new-lead", lead);
        void notifyTelegramIfConfigured(lead);
        console.log(`[GCS SAVED ${referenceCode}] ${lead.branch} | ${lead.fullName} | ${lead.phone}`);

        return jsonResponse(
          {
            ok: true,
            referenceCode,
            message:
              "Teklif talebiniz Hilal Kaya Sigorta Kırşehir ofisimize ulaştı. Danışmanımız 15 dakika içinde sizinle iletişime geçecektir.",
          },
          201
        );
      } catch (err: any) {
        console.error("GCS /api/teklif save error:", err?.message || err);
        return jsonResponse(
          { ok: false, message: "Talep kaydedilirken sunucu hatası oluştu. Lütfen tekrar deneyiniz." },
          500
        );
      }
    }

    if (pathname === "/api/iletisim" && req.method === "POST") {
      try {
        const body = await req.json();
        const parsed = contactSchema.safeParse(body);
        if (!parsed.success) {
          return jsonResponse(
            {
              ok: false,
              message: parsed.error.issues[0]?.message || "Form bilgilerini kontrol ediniz.",
              errors: parsed.error.flatten().fieldErrors,
            },
            400
          );
        }

        const now = new Date().toISOString();
        const referenceCode = generateReferenceCode("MSG");
        const lead: LeadRecord = {
          id: referenceCode,
          type: "iletisim",
          status: "yeni",
          branch: parsed.data.subject,
          subject: parsed.data.subject,
          fullName: parsed.data.fullName,
          phone: parsed.data.phone,
          email: parsed.data.email || "",
          notes: parsed.data.message,
          source: "iletisim-formu",
          adminNote: "",
          createdAt: now,
          updatedAt: now,
        };

        await appendLead(lead);
        broadcastAdminEvent("new-lead", lead);
        void notifyTelegramIfConfigured(lead);
        console.log(`[GCS SAVED ${referenceCode}] ${lead.branch} | ${lead.fullName} | ${lead.phone}`);

        return jsonResponse(
          {
            ok: true,
            referenceCode,
            message: "Mesajınız başarıyla kaydedildi. En kısa sürede geri dönüş yapacağız.",
          },
          201
        );
      } catch (err: any) {
        console.error("GCS /api/iletisim save error:", err?.message || err);
        return jsonResponse(
          { ok: false, message: "Mesaj kaydedilirken sunucu hatası oluştu." },
          500
        );
      }
    }

    // ─── ADMIN AUTH & CRM API ────────────────────────────────────────────────
    if (pathname === "/api/admin/login" && req.method === "POST") {
      try {
        const body = await req.json();
        const password = typeof body?.password === "string" ? body.password : "";
        if (!password || !safePasswordEqual(password, ADMIN_PASSWORD)) {
          return jsonResponse({ ok: false, message: "Yönetici şifresi hatalı." }, 401);
        }

        const token = signSession(Date.now() + SESSION_TTL_MS);
        return jsonResponse(
          { ok: true },
          200,
          { "Set-Cookie": buildCookieHeader(token, Math.floor(SESSION_TTL_MS / 1000), req) }
        );
      } catch {
        return jsonResponse({ ok: false, message: "Geçersiz giriş isteği." }, 400);
      }
    }

    if (pathname === "/api/admin/logout" && req.method === "POST") {
      return jsonResponse(
        { ok: true },
        200,
        { "Set-Cookie": buildCookieHeader("", 0, req) }
      );
    }

    if (pathname === "/api/admin/me" && req.method === "GET") {
      return jsonResponse({
        authenticated: verifySessionCookie(req),
        gcs: getGcsInfo(),
      });
    }

    // Real-time SSE notification stream for /admin
    if (pathname === "/api/admin/stream" && req.method === "GET") {
      if (!verifySessionCookie(req)) {
        return jsonResponse({ ok: false, message: "Yetkisiz erişim." }, 401);
      }

      let controllerRef: ReadableStreamDefaultController<Uint8Array> | null = null;
      let heartbeatTimer: ReturnType<typeof setInterval> | null = null;

      const stream = new ReadableStream<Uint8Array>({
        start(controller) {
          controllerRef = controller;
          adminStreams.add(controller);
          controller.enqueue(
            sseEncoder.encode(`event: connected\ndata: ${JSON.stringify({ ok: true })}\n\n`)
          );
          heartbeatTimer = setInterval(() => {
            try {
              controller.enqueue(sseEncoder.encode(": ping\n\n"));
            } catch {
              if (heartbeatTimer) clearInterval(heartbeatTimer);
              adminStreams.delete(controller);
            }
          }, 15000);
        },
        cancel() {
          if (heartbeatTimer) clearInterval(heartbeatTimer);
          if (controllerRef) adminStreams.delete(controllerRef);
        },
      });

      req.signal.addEventListener("abort", () => {
        if (heartbeatTimer) clearInterval(heartbeatTimer);
        if (controllerRef) adminStreams.delete(controllerRef);
      });

      return new Response(stream, {
        status: 200,
        headers: {
          "Content-Type": "text/event-stream; charset=utf-8",
          "Cache-Control": "no-cache, no-transform",
          Connection: "keep-alive",
          "X-Accel-Buffering": "no",
          ...securityHeaders,
        },
      });
    }

    if (pathname === "/api/admin/leads" && req.method === "GET") {
      if (!verifySessionCookie(req)) {
        return jsonResponse({ ok: false, message: "Yetkisiz erişim." }, 401);
      }
      try {
        const leads = await readLeadsFromGCS();
        return jsonResponse({
          ok: true,
          leads,
          gcs: getGcsInfo(),
        });
      } catch (err: any) {
        console.error("GCS readLeads error:", err?.message || err);
        return jsonResponse(
          { ok: false, message: "GCS verilerine erişilirken hata oluştu." },
          500
        );
      }
    }

    if (pathname.startsWith("/api/admin/leads/") && (req.method === "PATCH" || req.method === "DELETE")) {
      if (!verifySessionCookie(req)) {
        return jsonResponse({ ok: false, message: "Yetkisiz erişim." }, 401);
      }
      const id = decodeURIComponent(pathname.slice("/api/admin/leads/".length));
      if (!id) return jsonResponse({ ok: false, message: "Geçersiz kayıt ID." }, 400);

      if (req.method === "PATCH") {
        try {
          const body = await req.json();
          const parsed = updateLeadSchema.safeParse(body);
          if (!parsed.success) {
            return jsonResponse({ ok: false, message: "Geçersiz güncelleme verisi." }, 400);
          }
          const updated = await updateLead(id, {
            status: parsed.data.status as LeadStatus | undefined,
            adminNote: parsed.data.adminNote,
          });
          if (!updated) return jsonResponse({ ok: false, message: "Kayıt bulunamadı." }, 404);
          return jsonResponse({ ok: true, lead: updated });
        } catch (err: any) {
          console.error("GCS updateLead error:", err?.message || err);
          return jsonResponse({ ok: false, message: "Kayıt güncellenemedi." }, 500);
        }
      }

      if (req.method === "DELETE") {
        try {
          const removed = await deleteLead(id);
          if (!removed) return jsonResponse({ ok: false, message: "Kayıt bulunamadı." }, 404);
          return jsonResponse({ ok: true });
        } catch (err: any) {
          console.error("GCS deleteLead error:", err?.message || err);
          return jsonResponse({ ok: false, message: "Kayıt silinemedi." }, 500);
        }
      }
    }

    // ─── ADMIN POLICIES (PORTFOLIO & RENEWAL RADAR) ──────────────────────────
    if (pathname === "/api/admin/policies" && req.method === "GET") {
      if (!verifySessionCookie(req)) {
        return jsonResponse({ ok: false, message: "Yetkisiz erişim." }, 401);
      }
      try {
        const policies = await readPoliciesFromGCS();
        // Sort by renewal date (nearest endDate first)
        const sorted = [...policies].sort((a, b) => a.endDate.localeCompare(b.endDate));
        return jsonResponse({ ok: true, policies: sorted });
      } catch (err: any) {
        console.error("GCS readPolicies error:", err?.message || err);
        return jsonResponse({ ok: false, message: "Poliçe portföyü yüklenemedi." }, 500);
      }
    }

    if (pathname === "/api/admin/policies" && req.method === "POST") {
      if (!verifySessionCookie(req)) {
        return jsonResponse({ ok: false, message: "Yetkisiz erişim." }, 401);
      }
      try {
        const body = await req.json();
        const parsed = policyCreateSchema.safeParse(body);
        if (!parsed.success) {
          return jsonResponse(
            {
              ok: false,
              message: parsed.error.issues[0]?.message || "Poliçe bilgilerini kontrol ediniz.",
            },
            400
          );
        }

        const now = new Date().toISOString();
        const policyId = generateReferenceCode("POL");
        const record: PolicyRecord = {
          id: policyId,
          leadId: parsed.data.leadId || undefined,
          fullName: parsed.data.fullName,
          phone: parsed.data.phone,
          tcKimlikNo: parsed.data.tcKimlikNo || "",
          birthDate: parsed.data.birthDate || "",
          city: parsed.data.city || "Kırşehir",
          plate: parsed.data.plate ? parsed.data.plate.toUpperCase() : "",
          licenseSerial: parsed.data.licenseSerial ? parsed.data.licenseSerial.toUpperCase() : "",
          branch: parsed.data.branch,
          insurer: parsed.data.insurer,
          policyNumber: parsed.data.policyNumber || "",
          startDate: parsed.data.startDate,
          endDate: parsed.data.endDate,
          premium: parsed.data.premium || "",
          status: "aktif",
          notes: parsed.data.notes || "",
          createdAt: now,
          updatedAt: now,
        };

        await createPolicy(record);

        // If converted from a lead, automatically mark lead as policelendi
        if (record.leadId) {
          await updateLead(record.leadId, { status: "policelendi", policyId: record.id });
        }

        console.log(
          `[GCS POLICY SAVED ${policyId}] ${record.fullName} | ${record.branch} | ${record.insurer} | Bitiş: ${record.endDate}`
        );
        return jsonResponse({ ok: true, policy: record }, 201);
      } catch (err: any) {
        console.error("GCS createPolicy error:", err?.message || err);
        return jsonResponse({ ok: false, message: "Poliçe kaydedilirken hata oluştu." }, 500);
      }
    }

    if (pathname.startsWith("/api/admin/policies/") && (req.method === "PATCH" || req.method === "DELETE")) {
      if (!verifySessionCookie(req)) {
        return jsonResponse({ ok: false, message: "Yetkisiz erişim." }, 401);
      }
      const id = decodeURIComponent(pathname.slice("/api/admin/policies/".length));
      if (!id) return jsonResponse({ ok: false, message: "Geçersiz poliçe ID." }, 400);

      if (req.method === "PATCH") {
        try {
          const body = await req.json();
          const parsed = policyUpdateSchema.safeParse(body);
          if (!parsed.success) {
            return jsonResponse({ ok: false, message: "Geçersiz poliçe güncelleme verisi." }, 400);
          }
          const patchData = {
            ...parsed.data,
            ...(parsed.data.plate !== undefined ? { plate: parsed.data.plate.toUpperCase() } : {}),
            ...(parsed.data.licenseSerial !== undefined
              ? { licenseSerial: parsed.data.licenseSerial.toUpperCase() }
              : {}),
            status: parsed.data.status as PolicyStatus | undefined,
          };
          const updated = await updatePolicy(id, patchData);
          if (!updated) return jsonResponse({ ok: false, message: "Poliçe bulunamadı." }, 404);
          return jsonResponse({ ok: true, policy: updated });
        } catch (err: any) {
          console.error("GCS updatePolicy error:", err?.message || err);
          return jsonResponse({ ok: false, message: "Poliçe güncellenemedi." }, 500);
        }
      }

      if (req.method === "DELETE") {
        try {
          const removed = await deletePolicy(id);
          if (!removed) return jsonResponse({ ok: false, message: "Poliçe bulunamadı." }, 404);
          return jsonResponse({ ok: true });
        } catch (err: any) {
          console.error("GCS deletePolicy error:", err?.message || err);
          return jsonResponse({ ok: false, message: "Poliçe silinemedi." }, 500);
        }
      }
    }

    // ─── STATIC FRONTEND & CLEAN URL SPA FALLBACK ────────────────────────────
    if (fs.existsSync(DIST_DIR)) {
      const safePath = path.normalize(pathname).replace(/^(\.\.[/\\])+/, "");
      const candidate = path.join(DIST_DIR, safePath === "/" ? "index.html" : safePath);

      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        const file = Bun.file(candidate);
        const isHashedAsset = pathname.startsWith("/assets/");
        return new Response(file, {
          headers: {
            "Cache-Control": isHashedAsset
              ? "public, max-age=31536000, immutable"
              : "public, max-age=3600",
            ...securityHeaders,
          },
        });
      }

      const indexHtml = path.join(DIST_DIR, "index.html");
      if (fs.existsSync(indexHtml)) {
        return new Response(Bun.file(indexHtml), {
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "no-cache",
            ...securityHeaders,
          },
        });
      }
    }

    return new Response("Hilal Kaya Sigorta API Server Active.", {
      status: 200,
      headers: securityHeaders,
    });
  },
});

console.log(`Hilal Kaya Sigorta server running on http://0.0.0.0:${server.port}`);
