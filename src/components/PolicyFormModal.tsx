import { useEffect, useState, type FormEvent } from "react";
import { Loader2, ShieldCheck, X } from "lucide-react";

const INSURER_OPTIONS = [
  "AkSigorta",
  "Allianz",
  "Anadolu Sigorta",
  "Ankara Sigorta",
  "AXA Sigorta",
  "Bereket Sigorta",
  "Corpus Sigorta",
  "Doğa Sigorta",
  "Ethica Sigorta",
  "Eureko Sigorta",
  "Generali Sigorta",
  "HDI Sigorta",
  "Hepiyi Sigorta",
  "Koru Sigorta",
  "Magdeburger Sigorta",
  "Mapfre Sigorta",
  "Neova Sigorta",
  "Orient Sigorta",
  "Quick Sigorta",
  "Ray Sigorta",
  "Referans Sigorta",
  "Sompo Sigorta",
  "TARSİM",
  "Türk Nippon Sigorta",
  "Türkiye Sigorta",
  "Unico Sigorta",
  "Zurich Sigorta",
] as const;

export interface PolicyDraft {
  mode: "create" | "edit" | "renew";
  policyId?: string;
  leadId?: string;
  fullName: string;
  phone: string;
  tcKimlikNo: string;
  birthDate: string;
  city: string;
  plate: string;
  licenseSerial: string;
  branch: string;
  insurer: string;
  policyNumber: string;
  startDate: string;
  endDate: string;
  premium: string;
  notes: string;
}

const BRANCH_OPTIONS = [
  "Zorunlu Trafik",
  "Kasko Sigortası",
  "Konut & DASK",
  "Tamamlayıcı Sağlık",
  "İş Yeri & KOBİ",
  "Tarım / TARSİM",
  "Diğer",
];

export function addOneYear(ymd: string): string {
  const parts = ymd.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return ymd;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  d.setFullYear(d.getFullYear() + 1);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function todayYmd(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

interface PolicyFormModalProps {
  initial: PolicyDraft | null;
  onClose: () => void;
  onSaved: () => Promise<void>;
}

export function PolicyFormModal({ initial, onClose, onSaved }: PolicyFormModalProps) {
  const [form, setForm] = useState<PolicyDraft | null>(initial);
  const [customInsurer, setCustomInsurer] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setForm(initial);
    setError(null);
    if (initial && initial.insurer && !(INSURER_OPTIONS as readonly string[]).includes(initial.insurer)) {
      setCustomInsurer(initial.insurer);
    } else {
      setCustomInsurer("");
    }
  }, [initial]);

  useEffect(() => {
    if (!form) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [form, onClose]);

  if (!form) return null;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!form) return;
    setError(null);

    if (!form.fullName.trim() || !form.phone.trim() || !form.startDate || !form.endDate) {
      setError("Lütfen ad soyad, telefon, başlangıç ve bitiş tarihlerini eksiksiz doldurunuz.");
      return;
    }

    const resolvedInsurer =
      form.insurer === "__other__" ? customInsurer.trim() : form.insurer.trim();
    if (!resolvedInsurer) {
      setError("Lütfen bir sigorta şirketi seçiniz veya yazınız.");
      return;
    }

    setSaving(true);
    try {
      const isPatch = form.mode === "edit" || form.mode === "renew";
      const url =
        isPatch && form.policyId
          ? `/api/admin/policies/${encodeURIComponent(form.policyId)}`
          : "/api/admin/policies";
      const method = isPatch && form.policyId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadId: form.leadId,
          fullName: form.fullName,
          phone: form.phone,
          tcKimlikNo: form.tcKimlikNo,
          birthDate: form.birthDate,
          city: form.city,
          plate: isVehiclePolicy ? form.plate : "",
          licenseSerial: isVehiclePolicy ? form.licenseSerial : "",
          branch: form.branch,
          insurer: resolvedInsurer,
          policyNumber: form.policyNumber,
          startDate: form.startDate,
          endDate: form.endDate,
          premium: form.premium,
          notes: form.notes,
          ...(form.mode === "renew" ? { status: "aktif", lastContactedAt: "" } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.message || "Poliçe kaydedilemedi.");
        return;
      }
      await onSaved();
      onClose();
    } catch {
      setError("Sunucu bağlantısı kurulamadı.");
    } finally {
      setSaving(false);
    }
  }

  const isVehiclePolicy =
    form.branch === "Zorunlu Trafik" || form.branch === "Kasko Sigortası";
  const isHomePolicy = form.branch === "Konut & DASK";
  const isFarmPolicy = form.branch === "Tarım / TARSİM";

  const title =
    form.mode === "renew"
      ? "Poliçeyi +1 Yıl Yenile"
      : form.mode === "edit"
      ? "Poliçe Bilgilerini Düzenle"
      : form.leadId
      ? "Talebi Poliçele & Buluta Kaydet"
      : "Yeni Müşteri Poliçesi Ekle";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="policy-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#090612]/75 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="policy-modal-title" className="text-lg font-extrabold text-[#120D1F] sm:text-xl">
                {title}
              </h2>
              <p className="text-xs text-slate-500">
                Google Cloud portföyüne kalıcı kaydedilir ve vade radarında otomatik takip edilir.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {/* Customer Name & Phone */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pol-name" className="mb-1 block text-xs font-bold text-slate-700">
                Müşteri Ad Soyad *
              </label>
              <input
                id="pol-name"
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-[#FAF9FC] px-3.5 text-sm text-[#120D1F] focus:border-violet-600 focus:bg-white"
              />
            </div>
            <div>
              <label htmlFor="pol-phone" className="mb-1 block text-xs font-bold text-slate-700">
                Telefon Numarası *
              </label>
              <input
                id="pol-phone"
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="05XX XXX XX XX"
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-[#FAF9FC] px-3.5 text-sm text-[#120D1F] focus:border-violet-600 focus:bg-white"
              />
            </div>
          </div>

          {/* Branch & Insurer */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pol-branch" className="mb-1 block text-xs font-bold text-slate-700">
                Sigorta Branşı *
              </label>
              <select
                id="pol-branch"
                value={form.branch}
                onChange={(e) => setForm({ ...form, branch: e.target.value })}
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-[#FAF9FC] px-3.5 text-sm font-semibold text-[#120D1F] focus:border-violet-600 focus:bg-white"
              >
                {BRANCH_OPTIONS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="pol-insurer" className="mb-1 block text-xs font-bold text-slate-700">
                Sigorta Şirketi *
              </label>
              <select
                id="pol-insurer"
                required
                value={
                  (INSURER_OPTIONS as readonly string[]).includes(form.insurer)
                    ? form.insurer
                    : "__other__"
                }
                onChange={(e) => {
                  const val = e.target.value;
                  setForm({ ...form, insurer: val });
                  if (val !== "__other__") setCustomInsurer("");
                }}
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-[#FAF9FC] px-3.5 text-sm font-semibold text-[#120D1F] focus:border-violet-600 focus:bg-white"
              >
                {INSURER_OPTIONS.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
                <option value="__other__">Diğer (Elle Yaz)</option>
              </select>
              {!(INSURER_OPTIONS as readonly string[]).includes(form.insurer) && (
                <input
                  type="text"
                  required
                  value={customInsurer}
                  onChange={(e) => setCustomInsurer(e.target.value)}
                  placeholder="Sigorta şirketi adını yazınız..."
                  className="mt-2 min-h-10 w-full rounded-xl border border-violet-300 bg-white px-3.5 text-sm text-[#120D1F]"
                />
              )}
            </div>
          </div>

          {/* Policy Dates (auto +1 year!) */}
          <div className="grid grid-cols-1 gap-4 rounded-2xl border border-violet-200 bg-violet-50/50 p-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pol-start" className="mb-1 block text-xs font-bold text-violet-900">
                Poliçe Başlangıç Tarihi *
              </label>
              <input
                id="pol-start"
                type="date"
                required
                value={form.startDate}
                onChange={(e) => {
                  const nextStart = e.target.value;
                  setForm({
                    ...form,
                    startDate: nextStart,
                    endDate: nextStart ? addOneYear(nextStart) : form.endDate,
                  });
                }}
                className="min-h-11 w-full rounded-xl border border-violet-300 bg-white px-3.5 text-sm font-semibold text-[#120D1F]"
              />
            </div>
            <div>
              <label htmlFor="pol-end" className="mb-1 block text-xs font-bold text-violet-900">
                Bitiş / Yenileme Tarihi * (Otomatik +1 Yıl)
              </label>
              <input
                id="pol-end"
                type="date"
                required
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className="min-h-11 w-full rounded-xl border border-violet-300 bg-white px-3.5 text-sm font-semibold text-[#120D1F]"
              />
            </div>
          </div>

          {/* Policy Number & Premium */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pol-no" className="mb-1 block text-xs font-bold text-slate-700">
                Poliçe Numarası
              </label>
              <input
                id="pol-no"
                type="text"
                value={form.policyNumber}
                onChange={(e) => setForm({ ...form, policyNumber: e.target.value })}
                placeholder="Örn. 104592831"
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-[#FAF9FC] px-3.5 font-mono text-sm text-[#120D1F] focus:border-violet-600 focus:bg-white"
              />
            </div>
            <div>
              <label htmlFor="pol-premium" className="mb-1 block text-xs font-bold text-slate-700">
                Prim Tutarı
              </label>
              <input
                id="pol-premium"
                type="text"
                value={form.premium}
                onChange={(e) => setForm({ ...form, premium: e.target.value })}
                placeholder="Örn. 14.250 TL"
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-[#FAF9FC] px-3.5 text-sm text-[#120D1F] focus:border-violet-600 focus:bg-white"
              />
            </div>
          </div>

          {/* SBM Details: TC, BirthDate + Branch-specific Plate/License (only for vehicle/tractor) */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pol-tc" className="mb-1 block text-xs font-bold text-slate-700">
                T.C. / Vergi No
              </label>
              <input
                id="pol-tc"
                type="text"
                inputMode="numeric"
                maxLength={11}
                value={form.tcKimlikNo}
                onChange={(e) =>
                  setForm({ ...form, tcKimlikNo: e.target.value.replace(/\D/g, "").slice(0, 11) })
                }
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-[#FAF9FC] px-3.5 font-mono text-sm text-[#120D1F] focus:border-violet-600 focus:bg-white"
              />
            </div>
            <div>
              <label htmlFor="pol-birth" className="mb-1 block text-xs font-bold text-slate-700">
                Doğum Tarihi
              </label>
              <input
                id="pol-birth"
                type="date"
                value={form.birthDate}
                onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-[#FAF9FC] px-3.5 text-sm text-[#120D1F] focus:border-violet-600 focus:bg-white"
              />
            </div>
            {isVehiclePolicy && (
              <>
                <div>
                  <label htmlFor="pol-plate" className="mb-1 block text-xs font-bold text-slate-700">
                    Plaka
                  </label>
                  <input
                    id="pol-plate"
                    type="text"
                    value={form.plate}
                    onChange={(e) => setForm({ ...form, plate: e.target.value.toUpperCase() })}
                    placeholder="Örn. 40 DV 066"
                    className="min-h-11 w-full rounded-xl border border-slate-300 bg-[#FAF9FC] px-3.5 font-mono text-sm uppercase text-[#120D1F] focus:border-violet-600 focus:bg-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="pol-license"
                    className="mb-1 block text-xs font-bold text-slate-700"
                  >
                    Ruhsat Seri No
                  </label>
                  <input
                    id="pol-license"
                    type="text"
                    value={form.licenseSerial}
                    onChange={(e) =>
                      setForm({ ...form, licenseSerial: e.target.value.toUpperCase() })
                    }
                    placeholder="Örn. AB12358"
                    className="min-h-11 w-full rounded-xl border border-slate-300 bg-[#FAF9FC] px-3.5 font-mono text-sm uppercase text-[#120D1F] focus:border-violet-600 focus:bg-white"
                  />
                </div>
              </>
            )}
          </div>

          <div>
            <label htmlFor="pol-notes" className="mb-1 block text-xs font-bold text-slate-700">
              {isHomePolicy
                ? "UAVT Adres Kodu / m² / Konut Notu"
                : isFarmPolicy
                ? "Ürün / Ada-Parsel / ÇKS veya Hayvan Bilgisi"
                : "Poliçe / Müşteri Notu"}
            </label>
            <textarea
              id="pol-notes"
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder={
                isHomePolicy
                  ? "Örn. UAVT Kodu, 135 m², 2018 yapımı, eşya teminatlı..."
                  : isFarmPolicy
                  ? "Örn. 50 dönüm buğday, Mucur / Kırşehir, dolu-don teminatlı..."
                  : "Örn. 6 taksit yapıldı, hasarsızlık %50, gelecek yıl ek teklif sorulacak..."
              }
              className="w-full rounded-xl border border-slate-300 bg-[#FAF9FC] p-3 text-sm text-[#120D1F] focus:border-violet-600 focus:bg-white"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700"
            >
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-11 rounded-xl border border-slate-200 px-5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-6 text-sm font-bold text-white shadow-md hover:brightness-110 disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Buluta Kaydediliyor...</span>
                </>
              ) : (
                <span>
                  {form.mode === "renew"
                    ? "+1 Yıl Yenile & Kaydet"
                    : form.mode === "edit"
                    ? "Değişiklikleri Kaydet"
                    : "Poliçeyi Buluta Kaydet"}
                </span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
