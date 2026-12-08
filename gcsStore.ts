import { Storage } from "@google-cloud/storage";
import fs from "fs";

export type LeadStatus = "yeni" | "arandi" | "teklif_iletildi" | "policelendi" | "iptal";
export type LeadType = "teklif" | "iletisim";
export type PolicyStatus = "aktif" | "yenilendi" | "iptal";

export interface LeadRecord {
  id: string;
  type: LeadType;
  status: LeadStatus;
  branch: string;
  fullName: string;
  phone: string;
  email?: string;
  city?: string;
  tcKimlikNo?: string;
  birthDate?: string;
  plate?: string;
  licenseSerial?: string;
  plateOrDetail?: string;
  subject?: string;
  notes?: string;
  source: string;
  adminNote: string;
  policyId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PolicyRecord {
  id: string;
  leadId?: string;
  fullName: string;
  phone: string;
  tcKimlikNo?: string;
  birthDate?: string;
  city?: string;
  plate?: string;
  licenseSerial?: string;
  branch: string;
  insurer: string;
  policyNumber: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD (Renewal Date)
  premium?: string;
  status: PolicyStatus;
  lastContactedAt?: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

const BUCKET_NAME = process.env.GCS_BUCKET || "eycodex";
const LEADS_PATH = process.env.GCS_LEADS_PATH || "hilal-kaya-sigorta/data/leads.json";
const LEADS_BACKUP_PATH = LEADS_PATH.replace(/\.json$/i, ".backup.json");
const POLICIES_PATH = process.env.GCS_POLICIES_PATH || "hilal-kaya-sigorta/data/policies.json";
const POLICIES_BACKUP_PATH = POLICIES_PATH.replace(/\.json$/i, ".backup.json");
const LOCAL_KEY_FILE = process.env.GCP_KEY_FILE || "C:/Users/EyCodex/.gemini/config/gcp-key.json";

let storageClient: Storage | null = null;
let leadsQueue: Promise<unknown> = Promise.resolve();
let policiesQueue: Promise<unknown> = Promise.resolve();

// In-memory resilient caches so transient GCS hiccups never blank the admin UI
let leadsCache: LeadRecord[] | null = null;
let policiesCache: PolicyRecord[] | null = null;

function getStorage(): Storage {
  if (storageClient) return storageClient;

  if (process.env.GCP_SERVICE_ACCOUNT_JSON) {
    const creds = JSON.parse(process.env.GCP_SERVICE_ACCOUNT_JSON);
    storageClient = new Storage({
      projectId: creds.project_id,
      credentials: {
        client_email: creds.client_email,
        private_key: creds.private_key,
      },
    });
    return storageClient;
  }

  if (process.env.GCP_CLIENT_EMAIL && process.env.GCP_PRIVATE_KEY) {
    storageClient = new Storage({
      projectId: process.env.GCP_PROJECT_ID || "white-cider-507013-e3",
      credentials: {
        client_email: process.env.GCP_CLIENT_EMAIL,
        private_key: process.env.GCP_PRIVATE_KEY.replace(/\\n/g, "\n"),
      },
    });
    return storageClient;
  }

  if (fs.existsSync(LOCAL_KEY_FILE)) {
    const creds = JSON.parse(fs.readFileSync(LOCAL_KEY_FILE, "utf-8"));
    storageClient = new Storage({
      projectId: creds.project_id,
      credentials: {
        client_email: creds.client_email,
        private_key: creds.private_key,
      },
    });
    return storageClient;
  }

  throw new Error(
    "GCS kimlik bilgileri bulunamadı. GCP_SERVICE_ACCOUNT_JSON ortam değişkenini tanımlayınız."
  );
}

async function withRetry<T>(fn: () => Promise<T>, retries = 3, delayMs = 350): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, delayMs * attempt));
      }
    }
  }
  throw lastErr;
}

function enqueueLeads<T>(fn: () => Promise<T>): Promise<T> {
  const next = leadsQueue.then(fn, fn);
  leadsQueue = next.catch(() => {});
  return next;
}

function enqueuePolicies<T>(fn: () => Promise<T>): Promise<T> {
  const next = policiesQueue.then(fn, fn);
  policiesQueue = next.catch(() => {});
  return next;
}

async function readJsonArrayWithBackup<T>(
  primaryPath: string,
  backupPath: string,
  cacheFallback: T[] | null
): Promise<T[]> {
  try {
    return await withRetry(async () => {
      const storage = getStorage();
      const bucket = storage.bucket(BUCKET_NAME);
      const primary = bucket.file(primaryPath);
      const [exists] = await primary.exists();

      if (exists) {
        try {
          const [buf] = await primary.download();
          const raw = buf.toString("utf-8").trim();
          if (!raw) return [];
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) return parsed as T[];
        } catch (parseErr) {
          console.error(`[GCS] Primary ${primaryPath} unreadable, trying backup...`, parseErr);
        }
      }

      // Fallback to backup file if primary was corrupted/missing
      const backup = bucket.file(backupPath);
      const [bExists] = await backup.exists();
      if (bExists) {
        const [bBuf] = await backup.download();
        const bParsed = JSON.parse(bBuf.toString("utf-8"));
        if (Array.isArray(bParsed)) return bParsed as T[];
      }

      return [];
    });
  } catch (err) {
    if (cacheFallback !== null) {
      console.error(`[GCS] Read failed for ${primaryPath}, serving cached snapshot.`, err);
      return cacheFallback;
    }
    throw err;
  }
}

async function writeJsonArrayWithBackup<T>(
  primaryPath: string,
  backupPath: string,
  data: T[]
): Promise<void> {
  const serialized = JSON.stringify(data, null, 2);
  await withRetry(async () => {
    const storage = getStorage();
    const bucket = storage.bucket(BUCKET_NAME);
    const primary = bucket.file(primaryPath);
    const backup = bucket.file(backupPath);

    // Save primary atomically (GCS object uploads are atomic!)
    await primary.save(serialized, {
      resumable: false,
      contentType: "application/json; charset=utf-8",
      metadata: { cacheControl: "no-store, private" },
    });

    // Update backup copy non-destructively
    await backup.save(serialized, {
      resumable: false,
      contentType: "application/json; charset=utf-8",
      metadata: { cacheControl: "no-store, private" },
    });
  });
}

// ─── LEADS CRUD ──────────────────────────────────────────────────────────────
export async function readLeadsFromGCS(): Promise<LeadRecord[]> {
  const list = await readJsonArrayWithBackup<LeadRecord>(LEADS_PATH, LEADS_BACKUP_PATH, leadsCache);
  leadsCache = list;
  return list;
}

export async function appendLead(lead: LeadRecord): Promise<LeadRecord> {
  return enqueueLeads(async () => {
    const leads = await readLeadsFromGCS();
    const updated = [lead, ...leads];
    await writeJsonArrayWithBackup(LEADS_PATH, LEADS_BACKUP_PATH, updated);
    leadsCache = updated;
    return lead;
  });
}

export async function updateLead(
  id: string,
  patch: { status?: LeadStatus; adminNote?: string; policyId?: string }
): Promise<LeadRecord | null> {
  return enqueueLeads(async () => {
    const leads = await readLeadsFromGCS();
    const idx = leads.findIndex((l) => l.id === id);
    if (idx === -1) return null;

    const next = [...leads];
    next[idx] = {
      ...next[idx],
      ...(patch.status !== undefined ? { status: patch.status } : {}),
      ...(patch.adminNote !== undefined ? { adminNote: patch.adminNote } : {}),
      ...(patch.policyId !== undefined ? { policyId: patch.policyId } : {}),
      updatedAt: new Date().toISOString(),
    };
    await writeJsonArrayWithBackup(LEADS_PATH, LEADS_BACKUP_PATH, next);
    leadsCache = next;
    return next[idx];
  });
}

export async function deleteLead(id: string): Promise<boolean> {
  return enqueueLeads(async () => {
    const leads = await readLeadsFromGCS();
    const filtered = leads.filter((l) => l.id !== id);
    if (filtered.length === leads.length) return false;
    await writeJsonArrayWithBackup(LEADS_PATH, LEADS_BACKUP_PATH, filtered);
    leadsCache = filtered;
    return true;
  });
}

// ─── POLICIES CRUD (PORTFOLIO & RENEWAL RADAR) ───────────────────────────────
export async function readPoliciesFromGCS(): Promise<PolicyRecord[]> {
  const list = await readJsonArrayWithBackup<PolicyRecord>(
    POLICIES_PATH,
    POLICIES_BACKUP_PATH,
    policiesCache
  );
  policiesCache = list;
  return list;
}

export async function createPolicy(policy: PolicyRecord): Promise<PolicyRecord> {
  return enqueuePolicies(async () => {
    const policies = await readPoliciesFromGCS();
    const updated = [policy, ...policies];
    await writeJsonArrayWithBackup(POLICIES_PATH, POLICIES_BACKUP_PATH, updated);
    policiesCache = updated;
    return policy;
  });
}

export async function updatePolicy(
  id: string,
  patch: Partial<Omit<PolicyRecord, "id" | "createdAt">>
): Promise<PolicyRecord | null> {
  return enqueuePolicies(async () => {
    const policies = await readPoliciesFromGCS();
    const idx = policies.findIndex((p) => p.id === id);
    if (idx === -1) return null;

    const next = [...policies];
    next[idx] = {
      ...next[idx],
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    await writeJsonArrayWithBackup(POLICIES_PATH, POLICIES_BACKUP_PATH, next);
    policiesCache = next;
    return next[idx];
  });
}

export async function deletePolicy(id: string): Promise<boolean> {
  return enqueuePolicies(async () => {
    const policies = await readPoliciesFromGCS();
    const filtered = policies.filter((p) => p.id !== id);
    if (filtered.length === policies.length) return false;
    await writeJsonArrayWithBackup(POLICIES_PATH, POLICIES_BACKUP_PATH, filtered);
    policiesCache = filtered;
    return true;
  });
}

export function getGcsInfo() {
  return {
    bucket: BUCKET_NAME,
    leadsPath: LEADS_PATH,
    policiesPath: POLICIES_PATH,
  };
}
