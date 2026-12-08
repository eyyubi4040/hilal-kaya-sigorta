import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Bell,
  BellRing,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Copy,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FileBadge2,
  Inbox,
  Loader2,
  Lock,
  LogOut,
  PhoneCall,
  Plus,
  Radio,
  RefreshCw,
  RotateCw,
  Save,
  Search,
  ShieldCheck,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { ASSETS } from "../config/brand";
import { BrandLogo } from "../components/BrandLogo";
import { WhatsAppIcon } from "../components/WhatsAppIcon";
import {
  addOneYear,
  PolicyFormModal,
  todayYmd,
  type PolicyDraft,
} from "../components/PolicyFormModal";

type LeadStatus = "yeni" | "arandi" | "teklif_iletildi" | "policelendi" | "iptal";
type PolicyStatus = "aktif" | "yenilendi" | "iptal";
type AdminTab = "leads" | "renewals" | "portfolio";
type RenewalRange = "all60" | "expired" | "urgent7" | "month30" | "next60";

interface LeadRecord {
  id: string;
  type: "teklif" | "iletisim";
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

interface PolicyRecord {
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
  startDate: string;
  endDate: string;
  premium?: string;
  status: PolicyStatus;
  lastContactedAt?: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

const STATUS_META: Record<LeadStatus, { label: string; badgeClass: string }> = {
  yeni: {
    label: "Yeni Talep",
    badgeClass: "bg-violet-100 text-violet-800 border-violet-200",
  },
  arandi: {
    label: "Arandı",
    badgeClass: "bg-sky-100 text-sky-800 border-sky-200",
  },
  teklif_iletildi: {
    label: "Teklif İletildi",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
  },
  policelendi: {
    label: "Poliçelendi",
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  iptal: {
    label: "İptal / Ulaşılamadı",
    badgeClass: "bg-slate-100 text-slate-600 border-slate-200",
  },
};

const PAGE_SIZE = 25;

function normalizeWaPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("90")) return digits;
  if (digits.startsWith("0")) return `90${digits.slice(1)}`;
  return `90${digits}`;
}

function formatSourceTR(source: string): string {
  const map: Record<string, string> = {
    "hero-command-dock": "Ana Sayfa Hızlı Form",
    "multi-step-wizard": "Teklif Sihirbazı",
    "iletisim-formu": "İletişim Formu",
    web: "Web Sitesi",
  };
  return map[source] || source;
}

function formatYmdTR(ymd?: string): string {
  if (!ymd) return "";
  const [y, m, d] = ymd.split("-");
  if (!y || !m || !d) return ymd;
  return `${d}.${m}.${y}`;
}

function formatDateTR(iso: string): string {
  try {
    return new Intl.DateTimeFormat("tr-TR", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function daysUntil(endDateYmd: string): number {
  const parts = endDateYmd.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return 9999;
  const now = new Date();
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const targetUtc = Date.UTC(parts[0], parts[1] - 1, parts[2]);
  return Math.round((targetUtc - todayUtc) / 86400000);
}

function getRenewalBadge(days: number): { label: string; cls: string } {
  if (days < 0) {
    return {
      label: `${Math.abs(days)} gün geçti!`,
      cls: "bg-rose-600 text-white border-rose-700",
    };
  }
  if (days === 0) {
    return {
      label: "Bugün bitiyor!",
      cls: "bg-rose-600 text-white border-rose-700",
    };
  }
  if (days <= 7) {
    return {
      label: `${days} gün kaldı (Acil)`,
      cls: "bg-orange-500 text-white border-orange-600",
    };
  }
  if (days <= 30) {
    return {
      label: `${days} gün kaldı`,
      cls: "bg-amber-100 text-amber-900 border-amber-300",
    };
  }
  return {
    label: `${days} gün kaldı`,
    cls: "bg-sky-100 text-sky-900 border-sky-200",
  };
}

function isVehicleBranchName(branch?: string): boolean {
  if (!branch) return false;
  const b = branch.toLocaleLowerCase("tr");
  return b.includes("trafik") || b.includes("kasko");
}

function buildRenewalWhatsAppUrl(policy: PolicyRecord, days: number): string {
  const platePart =
    isVehicleBranchName(policy.branch) && policy.plate
      ? `${policy.plate} plakalı aracınızın `
      : "";
  const timingText =
    days < 0
      ? `bitiş tarihinin üzerinden ${Math.abs(days)} gün geçmiştir`
      : days === 0
      ? "bugün sona ermektedir"
      : `bitişine ${days} gün (${formatYmdTR(policy.endDate)}) kalmıştır`;

  const msg = `Merhaba ${policy.fullName}, Hilal Kaya Sigorta Kırşehir ofisinden yazıyoruz. ${platePart}${policy.branch} poliçenizin (${policy.insurer}) süresi ${timingText}. Hasarsızlık indiriminiz etkilenmeden 25+ sigorta şirketinden güncel yenileme teklifinizi hazırlamamız için yanıt vermeniz yeterli. İyi günler dileriz.`;

  return `https://wa.me/${normalizeWaPhone(policy.phone)}?text=${encodeURIComponent(msg)}`;
}

function playNotificationChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = [
      { freq: 659.25, start: 0, dur: 0.16 },
      { freq: 880.0, start: 0.13, dur: 0.28 },
    ];
    for (const n of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(n.freq, now + n.start);
      gain.gain.setValueAtTime(0.0001, now + n.start);
      gain.gain.exponentialRampToValueAtTime(0.22, now + n.start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + n.start + n.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + n.start);
      osc.stop(now + n.start + n.dur + 0.02);
    }
    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 650);
  } catch {
    // Ignore autoplay restriction
  }
}

export function AdminPage() {
  const [authLoading, setAuthLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  // Login form state
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  // Active tab
  const [activeTab, setActiveTab] = useState<AdminTab>("leads");

  // Leads state
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [policies, setPolicies] = useState<PolicyRecord[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<LeadStatus | "all">("all");
  const [typeFilter, setTypeFilter] = useState<"all" | "teklif" | "iletisim">("all");
  const [renewalRange, setRenewalRange] = useState<RenewalRange>("all60");
  const [portfolioBranchFilter, setPortfolioBranchFilter] = useState<string>("all");
  const [portfolioPage, setPortfolioPage] = useState(1);

  // Editing & UI feedback
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [policyModalDraft, setPolicyModalDraft] = useState<PolicyDraft | null>(null);

  // Real-time notifications state (persisted sound preference + auto-synced browser permission)
  const [liveConnected, setLiveConnected] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem("hks_admin_sound");
      return saved === null ? true : saved === "true";
    } catch {
      return true;
    }
  });
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>(() =>
    typeof window !== "undefined" && "Notification" in window ? Notification.permission : "denied"
  );
  const [toasts, setToasts] = useState<LeadRecord[]>([]);
  const [recentIds, setRecentIds] = useState<Set<string>>(new Set());
  const [unreadCount, setUnreadCount] = useState(0);

  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  // Keep browser notification permission state live-synced
  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    setNotifPermission(Notification.permission);
    let permStatus: PermissionStatus | null = null;
    navigator.permissions
      ?.query({ name: "notifications" as PermissionName })
      .then((status) => {
        permStatus = status;
        const sync = () => setNotifPermission(Notification.permission);
        status.addEventListener("change", sync);
      })
      .catch(() => {});
    return () => {
      if (permStatus) permStatus.onchange = null;
    };
  }, []);

  function copyValue(key: string, val: string) {
    navigator.clipboard?.writeText(val).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey((c) => (c === key ? null : c)), 1400);
  }

  useEffect(() => {
    const baseTitle = "Hilal Kaya Sigorta | Yönetim Paneli";
    document.title = unreadCount > 0 ? `(${unreadCount}) Yeni Talep! — ${baseTitle}` : baseTitle;
    return () => {
      document.title = "Hilal Kaya Sigorta | Kırşehir Sigorta Aracılık Hizmetleri — İşimiz Güvenliğiniz.";
    };
  }, [unreadCount]);

  useEffect(() => {
    const onFocus = () => setUnreadCount(0);
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);

  const loadAllData = useCallback(async () => {
    setLoadingData(true);
    setFetchError(null);
    try {
      const [leadsRes, polRes] = await Promise.all([
        fetch("/api/admin/leads"),
        fetch("/api/admin/policies"),
      ]);
      if (leadsRes.status === 401 || polRes.status === 401) {
        setAuthenticated(false);
        return;
      }
      const leadsData = await leadsRes.json();
      const polData = await polRes.json();

      if (leadsRes.ok && leadsData.ok) {
        setLeads(leadsData.leads || []);
        const drafts: Record<string, string> = {};
        for (const l of leadsData.leads || []) {
          drafts[l.id] = l.adminNote || "";
        }
        setNoteDrafts(drafts);
      } else {
        setFetchError(leadsData.message || "Talepler alınamadı.");
      }

      if (polRes.ok && polData.ok) {
        setPolicies(polData.policies || []);
      } else {
        setFetchError(polData.message || "Poliçe portföyü alınamadı.");
      }
    } catch {
      setFetchError("Sunucu bağlantısı kurulamadı.");
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (!authenticated) {
      setLiveConnected(false);
      return;
    }

    const es = new EventSource("/api/admin/stream");

    es.addEventListener("connected", () => setLiveConnected(true));

    es.addEventListener("new-lead", (event) => {
      try {
        const incoming = JSON.parse((event as MessageEvent).data) as LeadRecord;
        setLeads((prev) => (prev.some((l) => l.id === incoming.id) ? prev : [incoming, ...prev]));
        setNoteDrafts((prev) => ({ ...prev, [incoming.id]: incoming.adminNote || "" }));
        setRecentIds((prev) => new Set(prev).add(incoming.id));
        setToasts((prev) => [incoming, ...prev].slice(0, 4));
        setUnreadCount((c) => c + 1);

        if (soundEnabledRef.current) playNotificationChime();

        if (
          typeof window !== "undefined" &&
          "Notification" in window &&
          Notification.permission === "granted"
        ) {
          const notif = new Notification(`Yeni ${incoming.branch} Talebi`, {
            body: `${incoming.fullName} — ${incoming.phone}${
              incoming.plate ? ` • ${incoming.plate}` : ""
            }`,
            icon: ASSETS.favicon,
            tag: incoming.id,
          });
          notif.onclick = () => {
            window.focus();
            notif.close();
          };
        }

        setTimeout(() => {
          setRecentIds((prev) => {
            const copy = new Set(prev);
            copy.delete(incoming.id);
            return copy;
          });
        }, 12000);
      } catch {
        // Ignore
      }
    });

    es.onerror = () => setLiveConnected(false);

    return () => {
      es.close();
      setLiveConnected(false);
    };
  }, [authenticated]);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/me");
        const data = await res.json();
        if (data.authenticated) {
          setAuthenticated(true);
          await loadAllData();
        }
      } finally {
        setAuthLoading(false);
      }
    })();
  }, [loadAllData]);

  async function requestDesktopNotifications() {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    const perm = await Notification.requestPermission();
    setNotifPermission(perm);
    if (perm === "granted") {
      playNotificationChime();
      new Notification("Anlık Bildirimler Aktif", {
        body: "Yeni teklif geldiğinde masaüstünüzde anında görünecektir.",
        icon: ASSETS.favicon,
      });
    }
  }

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setLoginError(data.message || "Giriş başarısız.");
        return;
      }
      setPassword("");
      setAuthenticated(true);
      await loadAllData();
      // Auto-prompt browser notification permission once on login if not yet decided
      if (
        typeof window !== "undefined" &&
        "Notification" in window &&
        Notification.permission === "default"
      ) {
        Notification.requestPermission()
          .then((perm) => setNotifPermission(perm))
          .catch(() => {});
      }
    } catch {
      setLoginError("Sunucuya bağlanılamadı.");
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
    setLeads([]);
    setPolicies([]);
    setToasts([]);
    setUnreadCount(0);
  }

  async function handleUpdateLead(id: string, patch: { status?: LeadStatus; adminNote?: string }) {
    setSavingId(id);
    try {
      const res = await fetch(`/api/admin/leads/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (res.ok && data.ok && data.lead) {
        setLeads((prev) => prev.map((item) => (item.id === id ? data.lead : item)));
        setSavedId(id);
        setTimeout(() => setSavedId((curr) => (curr === id ? null : curr)), 1800);
      }
    } finally {
      setSavingId(null);
    }
  }

  async function handleDeleteLead(id: string) {
    setSavingId(id);
    try {
      const res = await fetch(`/api/admin/leads/${encodeURIComponent(id)}`, { method: "DELETE" });
      if (res.ok) {
        setLeads((prev) => prev.filter((item) => item.id !== id));
        setConfirmDeleteId(null);
      }
    } finally {
      setSavingId(null);
    }
  }

  async function markPolicyContacted(policyId: string) {
    const now = new Date().toISOString();
    const res = await fetch(`/api/admin/policies/${encodeURIComponent(policyId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lastContactedAt: now }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.policy) {
        setPolicies((prev) => prev.map((p) => (p.id === policyId ? data.policy : p)));
      }
    }
  }

  async function handleDeletePolicy(id: string) {
    setSavingId(id);
    try {
      const res = await fetch(`/api/admin/policies/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setPolicies((prev) => prev.filter((p) => p.id !== id));
        setConfirmDeleteId(null);
      }
    } finally {
      setSavingId(null);
    }
  }

  function openConvertLeadModal(lead: LeadRecord) {
    const start = todayYmd();
    setPolicyModalDraft({
      mode: "create",
      leadId: lead.id,
      fullName: lead.fullName,
      phone: lead.phone,
      tcKimlikNo: lead.tcKimlikNo || "",
      birthDate: lead.birthDate || "",
      city: lead.city || "Kırşehir",
      plate: lead.plate || "",
      licenseSerial: lead.licenseSerial || "",
      branch: lead.branch || "Zorunlu Trafik",
      insurer: "Allianz",
      policyNumber: "",
      startDate: start,
      endDate: addOneYear(start),
      premium: "",
      notes: [lead.plateOrDetail, lead.notes, lead.adminNote].filter(Boolean).join(" • "),
    });
  }

  function openNewManualPolicyModal() {
    const start = todayYmd();
    setPolicyModalDraft({
      mode: "create",
      fullName: "",
      phone: "",
      tcKimlikNo: "",
      birthDate: "",
      city: "Kırşehir",
      plate: "",
      licenseSerial: "",
      branch: "Zorunlu Trafik",
      insurer: "Allianz",
      policyNumber: "",
      startDate: start,
      endDate: addOneYear(start),
      premium: "",
      notes: "",
    });
  }

  function openEditPolicyModal(p: PolicyRecord) {
    setPolicyModalDraft({
      mode: "edit",
      policyId: p.id,
      leadId: p.leadId,
      fullName: p.fullName,
      phone: p.phone,
      tcKimlikNo: p.tcKimlikNo || "",
      birthDate: p.birthDate || "",
      city: p.city || "Kırşehir",
      plate: p.plate || "",
      licenseSerial: p.licenseSerial || "",
      branch: p.branch,
      insurer: p.insurer,
      policyNumber: p.policyNumber || "",
      startDate: p.startDate,
      endDate: p.endDate,
      premium: p.premium || "",
      notes: p.notes || "",
    });
  }

  function openRenewPolicyModal(p: PolicyRecord) {
    const nextStart = p.endDate || todayYmd();
    setPolicyModalDraft({
      mode: "renew",
      policyId: p.id,
      leadId: p.leadId,
      fullName: p.fullName,
      phone: p.phone,
      tcKimlikNo: p.tcKimlikNo || "",
      birthDate: p.birthDate || "",
      city: p.city || "Kırşehir",
      plate: p.plate || "",
      licenseSerial: p.licenseSerial || "",
      branch: p.branch,
      insurer: p.insurer,
      policyNumber: "",
      startDate: nextStart,
      endDate: addOneYear(nextStart),
      premium: p.premium || "",
      notes: p.notes || "",
    });
  }

  // ─── COMPUTED VIEWS ────────────────────────────────────────────────────────
  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase("tr");
    return leads.filter((l) => {
      if (statusFilter !== "all" && l.status !== statusFilter) return false;
      if (typeFilter !== "all" && l.type !== typeFilter) return false;
      if (!q) return true;
      return [
        l.id,
        l.fullName,
        l.phone,
        l.branch,
        l.city,
        l.tcKimlikNo,
        l.birthDate,
        l.plate,
        l.licenseSerial,
        l.plateOrDetail,
        l.notes,
        l.adminNote,
      ]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase("tr")
        .includes(q);
    });
  }, [leads, searchQuery, statusFilter, typeFilter]);

  const activePoliciesWithDays = useMemo(() => {
    return policies
      .filter((p) => p.status !== "iptal")
      .map((p) => ({ policy: p, days: daysUntil(p.endDate) }))
      .sort((a, b) => a.days - b.days);
  }, [policies]);

  const renewalCounts = useMemo(() => {
    return {
      urgent30: activePoliciesWithDays.filter((x) => x.days <= 30).length,
      expired: activePoliciesWithDays.filter((x) => x.days < 0).length,
      urgent7: activePoliciesWithDays.filter((x) => x.days >= 0 && x.days <= 7).length,
      month30: activePoliciesWithDays.filter((x) => x.days >= 0 && x.days <= 30).length,
      next60: activePoliciesWithDays.filter((x) => x.days > 30 && x.days <= 60).length,
      all60: activePoliciesWithDays.filter((x) => x.days <= 60).length,
    };
  }, [activePoliciesWithDays]);

  const filteredRenewals = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase("tr");
    return activePoliciesWithDays.filter(({ policy, days }) => {
      if (renewalRange === "all60" && days > 60) return false;
      if (renewalRange === "expired" && days >= 0) return false;
      if (renewalRange === "urgent7" && (days < 0 || days > 7)) return false;
      if (renewalRange === "month30" && (days < 0 || days > 30)) return false;
      if (renewalRange === "next60" && (days <= 30 || days > 60)) return false;
      if (!q) return true;
      return [
        policy.id,
        policy.fullName,
        policy.phone,
        policy.plate,
        policy.tcKimlikNo,
        policy.insurer,
        policy.branch,
        policy.policyNumber,
      ]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase("tr")
        .includes(q);
    });
  }, [activePoliciesWithDays, renewalRange, searchQuery]);

  const filteredPortfolio = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase("tr");
    return policies.filter((p) => {
      if (portfolioBranchFilter !== "all" && p.branch !== portfolioBranchFilter) return false;
      if (!q) return true;
      return [
        p.id,
        p.fullName,
        p.phone,
        p.tcKimlikNo,
        p.plate,
        p.licenseSerial,
        p.insurer,
        p.branch,
        p.policyNumber,
        p.notes,
      ]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase("tr")
        .includes(q);
    });
  }, [policies, portfolioBranchFilter, searchQuery]);

  const totalPortfolioPages = Math.max(1, Math.ceil(filteredPortfolio.length / PAGE_SIZE));
  const safePage = Math.min(portfolioPage, totalPortfolioPages);
  const paginatedPortfolio = filteredPortfolio.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const uniqueBranches = useMemo(
    () => Array.from(new Set(policies.map((p) => p.branch))).sort(),
    [policies]
  );

  const stats = useMemo(
    () => ({
      newLeads: leads.filter((l) => l.status === "yeni").length,
      totalLeads: leads.length,
      totalPolicies: policies.filter((p) => p.status !== "iptal").length,
      dueSoon30: renewalCounts.urgent30,
    }),
    [leads, policies, renewalCounts.urgent30]
  );

  function exportCsv() {
    const escapeCell = (val: string | undefined) => `"${String(val ?? "").replace(/"/g, '""')}"`;

    if (activeTab === "leads") {
      const headers = [
        "Takip No",
        "Tür",
        "Durum",
        "Branş",
        "Ad Soyad",
        "Telefon",
        "T.C. / Vergi No",
        "Doğum Tarihi",
        "Plaka",
        "Ruhsat Seri",
        "Şehir",
        "Detay",
        "Müşteri Notu",
        "Acente Notu",
        "Tarih",
      ];
      const rows = filteredLeads.map((l) =>
        [
          l.id,
          l.type === "teklif" ? "Teklif" : "İletişim",
          STATUS_META[l.status]?.label || l.status,
          l.branch,
          l.fullName,
          l.phone,
          l.tcKimlikNo,
          formatYmdTR(l.birthDate),
          l.plate,
          l.licenseSerial,
          l.city,
          l.plateOrDetail,
          l.notes,
          l.adminNote,
          formatDateTR(l.createdAt),
        ]
          .map(escapeCell)
          .join(";")
      );
      const csv = "\uFEFF" + [headers.map(escapeCell).join(";"), ...rows].join("\n");
      downloadBlob(csv, `hilal-kaya-talepler-${todayYmd()}.csv`);
    } else {
      const list = activeTab === "renewals" ? filteredRenewals.map((x) => x.policy) : filteredPortfolio;
      const headers = [
        "Poliçe Kodu",
        "Ad Soyad",
        "Telefon",
        "T.C. / Vergi No",
        "Doğum Tarihi",
        "Plaka",
        "Ruhsat Seri",
        "Branş",
        "Sigorta Şirketi",
        "Poliçe No",
        "Başlangıç",
        "Bitiş / Yenileme",
        "Kalan Gün",
        "Prim",
        "Not",
      ];
      const rows = list.map((p) =>
        [
          p.id,
          p.fullName,
          p.phone,
          p.tcKimlikNo,
          formatYmdTR(p.birthDate),
          p.plate,
          p.licenseSerial,
          p.branch,
          p.insurer,
          p.policyNumber,
          formatYmdTR(p.startDate),
          formatYmdTR(p.endDate),
          String(daysUntil(p.endDate)),
          p.premium,
          p.notes,
        ]
          .map(escapeCell)
          .join(";")
      );
      const csv = "\uFEFF" + [headers.map(escapeCell).join(";"), ...rows].join("\n");
      downloadBlob(csv, `hilal-kaya-policeler-${todayYmd()}.csv`);
    }
  }

  function downloadBlob(content: string, filename: string) {
    const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#090612] text-white">
        <Loader2 className="h-7 w-7 animate-spin text-violet-400" />
      </div>
    );
  }

  // ─── LOGIN SCREEN ──────────────────────────────────────────────────────────
  if (!authenticated) {
    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#090612] px-4 py-12 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_20%,rgba(124,58,237,0.28),transparent_70%)]"
        />
        <div className="architectural-grid pointer-events-none absolute inset-0 opacity-45" />

        <div className="relative z-10 w-full max-w-md rounded-3xl border border-white/14 bg-[#120B22]/90 p-8 shadow-[0_24px_80px_rgba(0,0,0,0.65)] backdrop-blur-2xl sm:p-10">
          <div className="flex justify-center">
            <Link to="/" aria-label="Hilal Kaya Sigorta Ana Sayfa">
              <BrandLogo variant="dark" size="md" />
            </Link>
          </div>

          <div className="mt-8 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/30 bg-violet-500/15 px-3 py-1 text-xs font-bold text-violet-200">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Acente CRM &amp; Vade Paneli
            </span>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-white">
              Yönetici Girişi
            </h1>
            <p className="mt-1.5 text-sm text-slate-400">
              Gelen talepler, poliçe portföyü ve yenileme radarını yönetmek için giriş yapınız.
            </p>
          </div>

          <form onSubmit={handleLogin} className="mt-7 space-y-5">
            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs font-semibold text-slate-300"
              >
                Yönetici Şifresi
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (loginError) setLoginError(null);
                  }}
                  placeholder="••••••••••••"
                  className="min-h-12 w-full rounded-xl border border-white/15 bg-white/[0.06] pl-4 pr-12 text-white placeholder:text-slate-500 focus:border-violet-400 focus:bg-white/[0.09]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-pressed={showPassword}
                  aria-label={showPassword ? "Şifreyi gizle" : "Şifreyi göster"}
                  className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {loginError && (
              <p
                role="alert"
                aria-live="assertive"
                className="rounded-xl border border-rose-500/30 bg-rose-500/15 px-4 py-3 text-xs font-semibold text-rose-200"
              >
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-5 text-sm font-bold text-white shadow-lg shadow-violet-600/30 transition-all hover:brightness-110 disabled:opacity-65"
            >
              {loggingIn ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Doğrulanıyor...</span>
                </>
              ) : (
                <span>Panele Giriş Yap</span>
              )}
            </button>
          </form>

          <div className="mt-7 border-t border-white/10 pt-5 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Web Sitesine Dön</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ─── HELPER FOR SBM COPY CHIPS ─────────────────────────────────────────────
  function renderSbmChips(item: {
    id: string;
    branch?: string;
    tcKimlikNo?: string;
    birthDate?: string;
    plate?: string;
    licenseSerial?: string;
  }) {
    const showVehicle = isVehicleBranchName(item.branch);
    const plateVal = showVehicle ? item.plate : "";
    const licenseVal = showVehicle ? item.licenseSerial : "";
    if (!item.tcKimlikNo && !item.birthDate && !plateVal && !licenseVal) return null;
    return (
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {item.tcKimlikNo && (
          <button
            type="button"
            onClick={() => copyValue(`${item.id}-tc`, item.tcKimlikNo!)}
            title="T.C. No kopyala"
            className="group flex flex-col items-start rounded-xl border border-slate-200 bg-[#FAF9FC] px-3 py-2 text-left transition-colors hover:border-violet-400 hover:bg-violet-50/60"
          >
            <span className="flex w-full items-center justify-between text-[10px] font-bold tracking-wider text-slate-500 uppercase">
              <span>T.C. / Vergi No</span>
              {copiedKey === `${item.id}-tc` ? (
                <Check className="h-3 w-3 text-emerald-600" />
              ) : (
                <Copy className="h-3 w-3 text-slate-400 group-hover:text-violet-600" />
              )}
            </span>
            <span className="mt-0.5 font-mono text-xs font-extrabold text-[#120D1F]">
              {item.tcKimlikNo}
            </span>
          </button>
        )}
        {item.birthDate && (
          <button
            type="button"
            onClick={() => copyValue(`${item.id}-bd`, formatYmdTR(item.birthDate))}
            title="Doğum tarihini kopyala"
            className="group flex flex-col items-start rounded-xl border border-slate-200 bg-[#FAF9FC] px-3 py-2 text-left transition-colors hover:border-violet-400 hover:bg-violet-50/60"
          >
            <span className="flex w-full items-center justify-between text-[10px] font-bold tracking-wider text-slate-500 uppercase">
              <span>Doğum Tarihi</span>
              {copiedKey === `${item.id}-bd` ? (
                <Check className="h-3 w-3 text-emerald-600" />
              ) : (
                <Copy className="h-3 w-3 text-slate-400 group-hover:text-violet-600" />
              )}
            </span>
            <span className="mt-0.5 font-mono text-xs font-extrabold text-[#120D1F]">
              {formatYmdTR(item.birthDate)}
            </span>
          </button>
        )}
        {plateVal && (
          <button
            type="button"
            onClick={() => copyValue(`${item.id}-pl`, plateVal)}
            title="Plakayı kopyala"
            className="group flex flex-col items-start rounded-xl border border-violet-200 bg-violet-50/70 px-3 py-2 text-left transition-colors hover:border-violet-500"
          >
            <span className="flex w-full items-center justify-between text-[10px] font-bold tracking-wider text-violet-700 uppercase">
              <span>Plaka</span>
              {copiedKey === `${item.id}-pl` ? (
                <Check className="h-3 w-3 text-emerald-600" />
              ) : (
                <Copy className="h-3 w-3 text-violet-400 group-hover:text-violet-700" />
              )}
            </span>
            <span className="mt-0.5 font-mono text-xs font-extrabold text-violet-950">
              {plateVal}
            </span>
          </button>
        )}
        {licenseVal && (
          <button
            type="button"
            onClick={() => copyValue(`${item.id}-ls`, licenseVal)}
            title="Ruhsat seri no kopyala"
            className="group flex flex-col items-start rounded-xl border border-slate-200 bg-[#FAF9FC] px-3 py-2 text-left transition-colors hover:border-violet-400 hover:bg-violet-50/60"
          >
            <span className="flex w-full items-center justify-between text-[10px] font-bold tracking-wider text-slate-500 uppercase">
              <span>Ruhsat Seri</span>
              {copiedKey === `${item.id}-ls` ? (
                <Check className="h-3 w-3 text-emerald-600" />
              ) : (
                <Copy className="h-3 w-3 text-slate-400 group-hover:text-violet-600" />
              )}
            </span>
            <span className="mt-0.5 font-mono text-xs font-extrabold text-[#120D1F]">
              {licenseVal}
            </span>
          </button>
        )}
      </div>
    );
  }

  // ─── ADMIN 3-TAB CRM COCKPIT ───────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#FAF9FC] text-[#120D1F]">
      {/* Policy Create / Edit / Renew Modal */}
      <PolicyFormModal
        initial={policyModalDraft}
        onClose={() => setPolicyModalDraft(null)}
        onSaved={loadAllData}
      />

      {/* Live Floating Real-Time Toasts */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed right-4 top-20 z-40 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-3"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="rounded-2xl border border-violet-400/50 bg-[#120B22] p-4 text-white shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white">
                    <BellRing className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-bold tracking-wide text-violet-300 uppercase">
                      Yeni {toast.branch} Talebi
                    </p>
                    <p className="text-sm font-extrabold text-white">{toast.fullName}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
                  aria-label="Bildirimi kapat"
                  className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2 text-xs text-slate-300">
                {toast.phone}
                {toast.plate ? ` • ${toast.plate}` : ""}
              </p>
              <div className="mt-3 flex items-center gap-2">
                <a
                  href={`tel:${toast.phone.replace(/\s+/g, "")}`}
                  className="inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-xl bg-white px-3 text-xs font-bold text-[#120D1F] hover:bg-violet-100"
                >
                  <PhoneCall className="h-3.5 w-3.5 text-violet-700" />
                  <span>Ara</span>
                </a>
                <a
                  href={`https://wa.me/${normalizeWaPhone(toast.phone)}?text=${encodeURIComponent(
                    `Merhaba ${toast.fullName}, Hilal Kaya Sigorta ofisimizden ${toast.id} nolu ${toast.branch} talebiniz için ulaşıyoruz.`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#25D366] px-3 text-xs font-bold text-white hover:bg-[#20BD5A]"
                >
                  <WhatsAppIcon className="h-3.5 w-3.5" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-[#090612] text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-3">
            <Link to="/" aria-label="Hilal Kaya Sigorta Ana Sayfa" className="cursor-pointer">
              <BrandLogo variant="dark" size="sm" showTagline={false} />
            </Link>
            <span className="hidden h-6 w-px bg-white/15 sm:block" />
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                liveConnected
                  ? "border-emerald-400/35 bg-emerald-500/15 text-emerald-300"
                  : "border-amber-400/35 bg-amber-500/15 text-amber-200"
              }`}
            >
              <Radio className={`h-3.5 w-3.5 ${liveConnected ? "animate-pulse" : ""}`} aria-hidden="true" />
              <span>{liveConnected ? "Anlık Bağlantı Aktif" : "Bağlanıyor..."}</span>
            </span>
            <span className="hidden items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3 py-1 text-xs font-medium text-slate-300 xl:inline-flex">
              <Cloud className="h-3.5 w-3.5 text-violet-300" aria-hidden="true" />
              <span>Bulut Yedekli Kayıt</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={openNewManualPolicyModal}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-3.5 text-xs font-bold text-white shadow-md hover:brightness-110"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Yeni Poliçe Ekle</span>
            </button>

            {notifPermission !== "granted" ? (
              <button
                type="button"
                onClick={requestDesktopNotifications}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-violet-400/40 bg-violet-600/25 px-3 text-xs font-bold text-violet-100 hover:bg-violet-600/40"
              >
                <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden md:inline">Bildirim Aç</span>
              </button>
            ) : (
              <span className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 text-xs font-semibold text-emerald-300">
                <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden lg:inline">Bildirim Açık</span>
              </span>
            )}

            <button
              type="button"
              onClick={() => {
                const next = !soundEnabled;
                setSoundEnabled(next);
                try {
                  localStorage.setItem("hks_admin_sound", String(next));
                } catch {}
                if (next) playNotificationChime();
              }}
              aria-pressed={soundEnabled}
              title={soundEnabled ? "Bildirim sesini kapat" : "Bildirim sesini aç"}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-white/8 px-3 text-xs font-semibold text-white hover:bg-white/15"
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4 text-violet-300" />
              ) : (
                <VolumeX className="h-4 w-4 text-slate-400" />
              )}
            </button>

            <button
              type="button"
              onClick={loadAllData}
              disabled={loadingData}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-white/8 px-3 text-xs font-semibold text-white hover:bg-white/15"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingData ? "animate-spin" : ""}`} />
            </button>

            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-white/8 px-3 text-xs font-semibold text-white hover:bg-white/15"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden md:inline">
                {activeTab === "leads" ? "Talepleri İndir" : "Poliçeleri İndir"}
              </span>
            </button>

            <Link
              to="/"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-white/8 px-3 text-xs font-semibold text-white hover:bg-white/15"
            >
              <span>Site</span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-rose-600/90 px-3 text-xs font-bold text-white hover:bg-rose-500"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Executive KPI Strip */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => setActiveTab("leads")}
            className="rounded-2xl border border-violet-200 bg-violet-50/70 p-5 text-left shadow-2xs transition-all hover:border-violet-400"
          >
            <p className="text-xs font-semibold text-violet-700">Yeni Bekleyen Talep</p>
            <p className="mt-2 text-3xl font-extrabold text-violet-950">{stats.newLeads}</p>
            <p className="mt-1 text-[11px] font-medium text-violet-700/80">
              Toplam {stats.totalLeads} web talebi
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("renewals");
              setRenewalRange("all60");
            }}
            className={`rounded-2xl border p-5 text-left shadow-2xs transition-all ${
              stats.dueSoon30 > 0
                ? "border-rose-300 bg-rose-50/80 hover:border-rose-500"
                : "border-amber-200 bg-amber-50/60 hover:border-amber-400"
            }`}
          >
            <p
              className={`text-xs font-semibold ${
                stats.dueSoon30 > 0 ? "text-rose-700" : "text-amber-800"
              }`}
            >
              Yenilemesi Yaklaşan (≤30 Gün)
            </p>
            <p
              className={`mt-2 text-3xl font-extrabold ${
                stats.dueSoon30 > 0 ? "text-rose-900" : "text-amber-950"
              }`}
            >
              {stats.dueSoon30}
            </p>
            <p className="mt-1 text-[11px] font-medium text-slate-600">
              60 gün içinde toplam {renewalCounts.all60} poliçe
            </p>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("portfolio")}
            className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 text-left shadow-2xs transition-all hover:border-emerald-400"
          >
            <p className="text-xs font-semibold text-emerald-700">Aktif Poliçe Portföyü</p>
            <p className="mt-2 text-3xl font-extrabold text-emerald-950">{stats.totalPolicies}</p>
            <p className="mt-1 text-[11px] font-medium text-emerald-800/80">
              Google Cloud&apos;da güvenle saklanır
            </p>
          </button>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
            <p className="text-xs font-semibold text-slate-500">Süresi Geçen / Acil (≤7 Gün)</p>
            <p className="mt-2 text-3xl font-extrabold text-[#120D1F]">
              {renewalCounts.expired + renewalCounts.urgent7}
            </p>
            <p className="mt-1 text-[11px] font-medium text-slate-500">
              {renewalCounts.expired} geçmiş • {renewalCounts.urgent7} bu hafta
            </p>
          </div>
        </div>

        {/* 3-Tab Navigation Rail */}
        <div
          role="tablist"
          aria-label="Yönetim paneli sekmeleri"
          className="mt-7 flex flex-wrap gap-2 rounded-2xl border border-slate-200/90 bg-white p-2 shadow-2xs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "leads"}
            onClick={() => setActiveTab("leads")}
            className={`flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold transition-all ${
              activeTab === "leads"
                ? "bg-[#120D1F] text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100 hover:text-[#120D1F]"
            }`}
          >
            <Inbox className="h-4 w-4" aria-hidden="true" />
            <span>Gelen Talepler</span>
            {stats.newLeads > 0 && (
              <span className="rounded-full bg-violet-500 px-2 py-0.5 text-[11px] font-extrabold text-white">
                {stats.newLeads}
              </span>
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "renewals"}
            onClick={() => setActiveTab("renewals")}
            className={`flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold transition-all ${
              activeTab === "renewals"
                ? "bg-[#120D1F] text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100 hover:text-[#120D1F]"
            }`}
          >
            <CalendarClock className="h-4 w-4" aria-hidden="true" />
            <span>Yenilemesi Yaklaşanlar</span>
            {renewalCounts.urgent30 > 0 && (
              <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[11px] font-extrabold text-white">
                {renewalCounts.urgent30}
              </span>
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "portfolio"}
            onClick={() => setActiveTab("portfolio")}
            className={`flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold transition-all ${
              activeTab === "portfolio"
                ? "bg-[#120D1F] text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100 hover:text-[#120D1F]"
            }`}
          >
            <FileBadge2 className="h-4 w-4" aria-hidden="true" />
            <span>Poliçe Portföyü</span>
            <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-bold text-slate-700">
              {policies.length}
            </span>
          </button>
        </div>

        {/* Shared Search & Tab-Specific Filters */}
        <div className="mt-5 flex flex-col gap-4 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs lg:flex-row lg:items-center lg:justify-between">
          <search className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPortfolioPage(1);
              }}
              placeholder="Ad soyad, telefon, plaka, T.C., poliçe no veya şirket ara..."
              aria-label="Kayıtlarda ara"
              className="min-h-11 w-full rounded-xl border border-slate-200 bg-[#FAF9FC] pl-10 pr-4 text-sm text-[#120D1F] focus:border-violet-500 focus:bg-white"
            />
          </search>

          {activeTab === "leads" && (
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Talep türü filtresi"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as "all" | "teklif" | "iletisim")}
                className="min-h-11 rounded-xl border border-slate-200 bg-[#FAF9FC] px-3.5 text-xs font-bold text-slate-700"
              >
                <option value="all">Tüm Türler</option>
                <option value="teklif">Teklif Talepleri</option>
                <option value="iletisim">İletişim Mesajları</option>
              </select>

              <select
                aria-label="Durum filtresi"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as LeadStatus | "all")}
                className="min-h-11 rounded-xl border border-slate-200 bg-[#FAF9FC] px-3.5 text-xs font-bold text-slate-700"
              >
                <option value="all">Tüm Durumlar</option>
                {(Object.keys(STATUS_META) as LeadStatus[]).map((key) => (
                  <option key={key} value={key}>
                    {STATUS_META[key].label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {activeTab === "renewals" && (
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "all60", label: `Tümü ≤60 Gün (${renewalCounts.all60})` },
                  { id: "expired", label: `Süresi Geçen (${renewalCounts.expired})` },
                  { id: "urgent7", label: `Acil ≤7 Gün (${renewalCounts.urgent7})` },
                  { id: "month30", label: `≤30 Gün (${renewalCounts.month30})` },
                  { id: "next60", label: `31–60 Gün (${renewalCounts.next60})` },
                ] as const
              ).map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setRenewalRange(pill.id)}
                  className={`min-h-10 rounded-xl px-3 text-xs font-bold transition-colors ${
                    renewalRange === pill.id
                      ? "bg-violet-600 text-white"
                      : "border border-slate-200 bg-[#FAF9FC] text-slate-600 hover:border-violet-300"
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          )}

          {activeTab === "portfolio" && (
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Branş filtresi"
                value={portfolioBranchFilter}
                onChange={(e) => {
                  setPortfolioBranchFilter(e.target.value);
                  setPortfolioPage(1);
                }}
                className="min-h-11 rounded-xl border border-slate-200 bg-[#FAF9FC] px-3.5 text-xs font-bold text-slate-700"
              >
                <option value="all">Tüm Branşlar</option>
                {uniqueBranches.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {fetchError && (
          <div
            role="alert"
            className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-semibold text-rose-700"
          >
            {fetchError}
          </div>
        )}

        {/* ─── TAB 1: GELEN TALEPLER ────────────────────────────────────────── */}
        {activeTab === "leads" && (
          <div className="mt-6 space-y-4">
            {loadingData && leads.length === 0 ? (
              <div className="flex items-center justify-center rounded-3xl border border-slate-200 bg-white py-20">
                <Loader2 className="h-7 w-7 animate-spin text-violet-600" />
              </div>
            ) : filteredLeads.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white py-16 text-center">
                <p className="text-base font-bold text-[#120D1F]">Eşleşen talep bulunmuyor.</p>
                <p className="mt-1 text-sm text-slate-500">
                  Web sitesinden yeni talep geldiğinde sayfa yenilemeden anında burada belirir.
                </p>
              </div>
            ) : (
              filteredLeads.map((lead) => {
                const meta = STATUS_META[lead.status] || STATUS_META.yeni;
                const isJustArrived = recentIds.has(lead.id);
                const waHref = `https://wa.me/${normalizeWaPhone(lead.phone)}?text=${encodeURIComponent(
                  `Merhaba ${lead.fullName}, Hilal Kaya Sigorta Kırşehir ofisimizden ${lead.id} nolu ${lead.branch} talebiniz için ulaşıyoruz.`
                )}`;

                return (
                  <article
                    key={lead.id}
                    className={`rounded-3xl border bg-white p-6 shadow-[0_8px_28px_rgba(18,13,31,0.03)] transition-all ${
                      isJustArrived
                        ? "border-violet-500 ring-4 ring-violet-500/15"
                        : "border-slate-200/90 hover:border-violet-200"
                    }`}
                  >
                    <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 lg:flex-row lg:items-center">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="rounded-lg bg-[#120D1F] px-2.5 py-1 font-mono text-xs font-bold text-white">
                          {lead.id}
                        </span>
                        {isJustArrived && (
                          <span className="rounded-full bg-violet-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                            AZ ÖNCE GELDİ
                          </span>
                        )}
                        <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-800">
                          {lead.branch}
                        </span>
                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-bold ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </span>
                        {lead.policyId && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 font-mono text-[11px] font-bold text-white">
                            <ShieldCheck className="h-3 w-3" />
                            {lead.policyId}
                          </span>
                        )}
                        <span className="text-xs font-medium text-slate-500">
                          {formatDateTR(lead.createdAt)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {!lead.policyId && (
                          <button
                            type="button"
                            onClick={() => openConvertLeadModal(lead)}
                            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 text-xs font-bold text-white shadow-xs hover:bg-violet-700"
                          >
                            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                            <span>Poliçele &amp; Portföye Aktar</span>
                          </button>
                        )}
                        <a
                          href={`tel:${lead.phone.replace(/\s+/g, "")}`}
                          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-[#FAF9FC] px-3.5 text-xs font-bold text-[#120D1F] hover:border-violet-300 hover:bg-violet-50"
                        >
                          <PhoneCall className="h-3.5 w-3.5 text-violet-700" aria-hidden="true" />
                          <span>{lead.phone}</span>
                        </a>
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#25D366] px-3.5 text-xs font-bold text-white hover:bg-[#20BD5A]"
                        >
                          <WhatsAppIcon className="h-4 w-4" />
                          <span>WhatsApp</span>
                        </a>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-12">
                      <div className="space-y-2.5 lg:col-span-6">
                        <h2 className="text-lg font-extrabold text-[#120D1F]">{lead.fullName}</h2>
                        {renderSbmChips(lead)}
                        <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs font-medium text-slate-600">
                          {lead.city && (
                            <span>
                              Şehir: <strong>{lead.city}</strong>
                            </span>
                          )}
                          {lead.email && (
                            <span>
                              E-posta: <strong>{lead.email}</strong>
                            </span>
                          )}
                          {lead.plateOrDetail && (
                            <span>
                              Detay: <strong>{lead.plateOrDetail}</strong>
                            </span>
                          )}
                          <span>Kaynak: {formatSourceTR(lead.source)}</span>
                        </div>
                        {lead.notes && (
                          <p className="mt-2 rounded-xl bg-[#FAF9FC] p-3 text-sm leading-relaxed text-slate-700">
                            {lead.notes}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-col gap-3 lg:col-span-6">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <label
                            htmlFor={`status-${lead.id}`}
                            className="text-xs font-bold text-slate-600"
                          >
                            Durum:
                          </label>
                          <select
                            id={`status-${lead.id}`}
                            value={lead.status}
                            disabled={savingId === lead.id}
                            onChange={(e) =>
                              handleUpdateLead(lead.id, { status: e.target.value as LeadStatus })
                            }
                            className="min-h-10 flex-1 rounded-xl border border-slate-200 bg-[#FAF9FC] px-3 text-xs font-bold text-[#120D1F]"
                          >
                            {(Object.keys(STATUS_META) as LeadStatus[]).map((key) => (
                              <option key={key} value={key}>
                                {STATUS_META[key].label}
                              </option>
                            ))}
                          </select>

                          {confirmDeleteId === lead.id ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleDeleteLead(lead.id)}
                                className="min-h-10 rounded-xl bg-rose-600 px-3 text-xs font-bold text-white hover:bg-rose-700"
                              >
                                Evet, Sil
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="min-h-10 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-600"
                              >
                                Vazgeç
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(lead.id)}
                              aria-label={`${lead.id} kaydını sil`}
                              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>

                        <div className="flex items-stretch gap-2">
                          <input
                            type="text"
                            value={noteDrafts[lead.id] ?? ""}
                            onChange={(e) =>
                              setNoteDrafts((prev) => ({ ...prev, [lead.id]: e.target.value }))
                            }
                            placeholder="Acente içi not ekle (örn. Allianz 14.200 TL teklif verildi)..."
                            aria-label={`${lead.fullName} için acente notu`}
                            className="min-h-10 flex-1 rounded-xl border border-slate-200 bg-[#FAF9FC] px-3.5 text-xs text-[#120D1F] focus:border-violet-500 focus:bg-white"
                          />
                          <button
                            type="button"
                            disabled={savingId === lead.id}
                            onClick={() =>
                              handleUpdateLead(lead.id, { adminNote: noteDrafts[lead.id] ?? "" })
                            }
                            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#120D1F] px-3.5 text-xs font-bold text-white hover:bg-violet-700 disabled:opacity-50"
                          >
                            {savedId === lead.id ? (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                                <span>Kaydedildi</span>
                              </>
                            ) : (
                              <>
                                <Save className="h-3.5 w-3.5" />
                                <span>Notu Kaydet</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        )}

        {/* ─── TAB 2: YENİLEMESİ YAKLAŞANLAR (VADE RADARI) ─────────────────── */}
        {activeTab === "renewals" && (
          <div className="mt-6 space-y-4">
            {filteredRenewals.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white py-16 text-center">
                <CalendarClock className="mx-auto h-10 w-10 text-violet-400" aria-hidden="true" />
                <p className="mt-3 text-base font-bold text-[#120D1F]">
                  Seçili vade aralığında yenilemesi yaklaşan poliçe yok.
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Poliçelenen müşterileri portföye ekledikçe bitiş tarihine 60 gün kala otomatik
                  olarak burada sıralanırlar.
                </p>
                <button
                  type="button"
                  onClick={openNewManualPolicyModal}
                  className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#120D1F] px-5 text-xs font-bold text-white hover:bg-violet-700"
                >
                  <Plus className="h-4 w-4" />
                  <span>İlk Poliçeyi Ekle</span>
                </button>
              </div>
            ) : (
              filteredRenewals.map(({ policy, days }) => {
                const badge = getRenewalBadge(days);
                const waUrl = buildRenewalWhatsAppUrl(policy, days);

                return (
                  <article
                    key={policy.id}
                    className={`rounded-3xl border bg-white p-6 shadow-2xs transition-all ${
                      days <= 7
                        ? "border-rose-300 ring-2 ring-rose-500/10"
                        : "border-slate-200/90 hover:border-violet-200"
                    }`}
                  >
                    <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 lg:flex-row lg:items-center">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-extrabold ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                        <span className="rounded-lg bg-[#120D1F] px-2.5 py-1 font-mono text-xs font-bold text-white">
                          Bitiş: {formatYmdTR(policy.endDate)}
                        </span>
                        <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-800">
                          {policy.branch}
                        </span>
                        <span className="rounded-full border border-slate-200 bg-[#FAF9FC] px-3 py-1 text-xs font-bold text-slate-700">
                          {policy.insurer}
                        </span>
                        {policy.lastContactedAt && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Hatırlatıldı ({formatDateTR(policy.lastContactedAt)})
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noreferrer"
                          onClick={() => void markPolicyContacted(policy.id)}
                          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#25D366] px-4 text-xs font-bold text-white shadow-xs hover:bg-[#20BD5A]"
                        >
                          <WhatsAppIcon className="h-4 w-4" />
                          <span>Yenileme Mesajı Gönder</span>
                        </a>
                        <a
                          href={`tel:${policy.phone.replace(/\s+/g, "")}`}
                          onClick={() => void markPolicyContacted(policy.id)}
                          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-[#FAF9FC] px-3.5 text-xs font-bold text-[#120D1F] hover:border-violet-300"
                        >
                          <PhoneCall className="h-3.5 w-3.5 text-violet-700" />
                          <span>{policy.phone}</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => openRenewPolicyModal(policy)}
                          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#120D1F] px-3.5 text-xs font-bold text-white hover:bg-violet-700"
                        >
                          <RotateCw className="h-3.5 w-3.5" />
                          <span>+1 Yıl Yenilendi</span>
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 space-y-2.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h2 className="text-lg font-extrabold text-[#120D1F]">{policy.fullName}</h2>
                        <div className="flex flex-wrap gap-3 text-xs font-semibold text-slate-600">
                          {policy.policyNumber && (
                            <span>
                              Poliçe No: <strong className="font-mono">{policy.policyNumber}</strong>
                            </span>
                          )}
                          {policy.premium && (
                            <span>
                              Önceki Prim: <strong>{policy.premium}</strong>
                            </span>
                          )}
                        </div>
                      </div>
                      {renderSbmChips(policy)}
                      {policy.notes && (
                        <p className="rounded-xl bg-[#FAF9FC] p-3 text-xs leading-relaxed text-slate-600">
                          {policy.notes}
                        </p>
                      )}
                    </div>
                  </article>
                );
              })
            )}
          </div>
        )}

        {/* ─── TAB 3: TÜM POLİÇE PORTFÖYÜ (SAYFALAMALI) ────────────────────── */}
        {activeTab === "portfolio" && (
          <div className="mt-6 space-y-4">
            {paginatedPortfolio.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white py-16 text-center">
                <FileBadge2 className="mx-auto h-10 w-10 text-violet-400" aria-hidden="true" />
                <p className="mt-3 text-base font-bold text-[#120D1F]">
                  Portföyde henüz kayıtlı poliçe bulunmuyor.
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Gelen taleplerden &ldquo;Poliçele &amp; Portföye Aktar&rdquo; diyebilir veya
                  ofise gelen müşteriler için manuel poliçe ekleyebilirsiniz.
                </p>
                <button
                  type="button"
                  onClick={openNewManualPolicyModal}
                  className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-violet-600 px-5 text-xs font-bold text-white hover:bg-violet-700"
                >
                  <Plus className="h-4 w-4" />
                  <span>Yeni Poliçe Ekle</span>
                </button>
              </div>
            ) : (
              <>
                {paginatedPortfolio.map((policy) => {
                  const days = daysUntil(policy.endDate);
                  const badge = getRenewalBadge(days);

                  return (
                    <article
                      key={policy.id}
                      className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-2xs transition-colors hover:border-violet-200"
                    >
                      <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 lg:flex-row lg:items-center">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-lg bg-[#120D1F] px-2.5 py-1 font-mono text-xs font-bold text-white">
                            {policy.id}
                          </span>
                          <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-800">
                            {policy.branch}
                          </span>
                          <span className="rounded-full border border-slate-200 bg-[#FAF9FC] px-3 py-1 text-xs font-bold text-slate-700">
                            {policy.insurer}
                          </span>
                          <span
                            className={`rounded-full border px-3 py-1 text-xs font-bold ${badge.cls}`}
                          >
                            Vade: {formatYmdTR(policy.endDate)} ({badge.label})
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <a
                            href={buildRenewalWhatsAppUrl(policy, days)}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => void markPolicyContacted(policy.id)}
                            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#25D366] px-3.5 text-xs font-bold text-white hover:bg-[#20BD5A]"
                          >
                            <WhatsAppIcon className="h-4 w-4" />
                            <span>WhatsApp</span>
                          </a>
                          <a
                            href={`tel:${policy.phone.replace(/\s+/g, "")}`}
                            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-[#FAF9FC] px-3 text-xs font-bold text-[#120D1F]"
                          >
                            <PhoneCall className="h-3.5 w-3.5 text-violet-700" />
                            <span>{policy.phone}</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => openRenewPolicyModal(policy)}
                            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#120D1F] px-3 text-xs font-bold text-white hover:bg-violet-700"
                          >
                            <RotateCw className="h-3.5 w-3.5" />
                            <span>Yenile</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditPolicyModal(policy)}
                            aria-label={`${policy.fullName} poliçesini düzenle`}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:border-violet-300 hover:text-violet-700"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          {confirmDeleteId === policy.id ? (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleDeletePolicy(policy.id)}
                                className="min-h-10 rounded-xl bg-rose-600 px-3 text-xs font-bold text-white"
                              >
                                Sil
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="min-h-10 rounded-xl border border-slate-200 px-2.5 text-xs font-semibold text-slate-600"
                              >
                                İptal
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(policy.id)}
                              aria-label={`${policy.id} poliçesini sil`}
                              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="mt-4 space-y-2.5">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h2 className="text-lg font-extrabold text-[#120D1F]">
                            {policy.fullName}
                          </h2>
                          <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-600">
                            <span>Başlangıç: {formatYmdTR(policy.startDate)}</span>
                            {policy.policyNumber && (
                              <span>
                                Poliçe No: <strong className="font-mono">{policy.policyNumber}</strong>
                              </span>
                            )}
                            {policy.premium && (
                              <span>
                                Prim: <strong className="text-emerald-700">{policy.premium}</strong>
                              </span>
                            )}
                          </div>
                        </div>
                        {renderSbmChips(policy)}
                        {policy.notes && (
                          <p className="rounded-xl bg-[#FAF9FC] p-3 text-xs leading-relaxed text-slate-600">
                            {policy.notes}
                          </p>
                        )}
                      </div>
                    </article>
                  );
                })}

                {/* Pagination Bar */}
                {totalPortfolioPages > 1 && (
                  <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-5 py-3.5 text-xs font-bold text-slate-600">
                    <span>
                      Toplam {filteredPortfolio.length} poliçe • Sayfa {safePage} /{" "}
                      {totalPortfolioPages}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={safePage <= 1}
                        onClick={() => setPortfolioPage((p) => Math.max(1, p - 1))}
                        className="inline-flex min-h-9 items-center gap-1 rounded-xl border border-slate-200 px-3 hover:bg-slate-50 disabled:opacity-40"
                      >
                        <ChevronLeft className="h-4 w-4" />
                        <span>Önceki</span>
                      </button>
                      <button
                        type="button"
                        disabled={safePage >= totalPortfolioPages}
                        onClick={() =>
                          setPortfolioPage((p) => Math.min(totalPortfolioPages, p + 1))
                        }
                        className="inline-flex min-h-9 items-center gap-1 rounded-xl border border-slate-200 px-3 hover:bg-slate-50 disabled:opacity-40"
                      >
                        <span>Sonraki</span>
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
