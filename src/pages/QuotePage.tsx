import { useEffect, useRef, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Car,
  CheckCircle2,
  HeartPulse,
  Home,
  Loader2,
  Lock,
  PhoneCall,
  ShieldCheck,
  Wheat,
} from "lucide-react";
import { BRAND } from "../config/brand";
import { WhatsAppIcon } from "../components/WhatsAppIcon";

const QUOTE_OPTIONS = [
  { slug: "kasko-trafik", label: "Kasko Sigortası", icon: ShieldCheck, hint: "Genişletilmiş & yetkili servis" },
  { slug: "trafik", label: "Zorunlu Trafik", icon: Car, hint: "Yasal zorunlu + yüksek İMM" },
  { slug: "konut-dask", label: "Konut & DASK", icon: Home, hint: "Bina, eşya ve deprem koruma" },
  { slug: "saglik", label: "Tamamlayıcı Sağlık", icon: HeartPulse, hint: "Özel hastane fark ücreti yok" },
  { slug: "isyeri-kobi", label: "İş Yeri & KOBİ", icon: Building2, hint: "Esnaf, ofis, fabrika & filo" },
  { slug: "tarsim-tarim", label: "Tarım / TARSİM", icon: Wheat, hint: "Devlet destekli ürün & traktör" },
];

export function QuotePage() {
  const [searchParams] = useSearchParams();
  const initialSlug = searchParams.get("brans") || "kasko-trafik";
  const matchedInitial =
    QUOTE_OPTIONS.find((o) => o.slug === initialSlug)?.label || QUOTE_OPTIONS[0].label;

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [branch, setBranch] = useState(matchedInitial);
  const [city, setCity] = useState("Kırşehir");
  const [tcKimlikNo, setTcKimlikNo] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [plate, setPlate] = useState("");
  const [licenseSerial, setLicenseSerial] = useState("");
  const [plateOrDetail, setPlateOrDetail] = useState("");
  const [notes, setNotes] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [honeypot, setHoneypot] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<{ referenceCode: string; message: string } | null>(null);

  const stepHeadingRef = useRef<HTMLHeadingElement>(null);

  const isVehicleBranch = branch === "Kasko Sigortası" || branch === "Zorunlu Trafik";
  const isHealthBranch = branch === "Tamamlayıcı Sağlık";
  const isHomeBranch = branch === "Konut & DASK";

  // Sync branch whenever URL query param (?brans=...) changes (e.g. clicking footer branch links)
  useEffect(() => {
    const slug = searchParams.get("brans");
    if (!slug) return;
    const matched = QUOTE_OPTIONS.find((o) => o.slug === slug);
    if (matched) {
      setBranch(matched.label);
      setStep(1);
      setResult(null);
      setErrorMsg(null);
    }
  }, [searchParams]);

  useEffect(() => {
    stepHeadingRef.current?.focus();
  }, [step]);

  function handleStep2Next() {
    setErrorMsg(null);
    const cleanedTc = tcKimlikNo.replace(/\D/g, "");
    if (cleanedTc && cleanedTc.length !== 10 && cleanedTc.length !== 11) {
      setErrorMsg("T.C. Kimlik No 11 haneli (veya Vergi No 10 haneli) olmalıdır.");
      return;
    }
    setStep(3);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);

    const form = e.currentTarget;
    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector(":invalid") as HTMLElement | null;
      firstInvalid?.focus();
      setErrorMsg("Lütfen ad soyad ve geçerli bir telefon numarası giriniz.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/teklif", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          branch,
          fullName,
          phone,
          city,
          tcKimlikNo: tcKimlikNo.replace(/\D/g, ""),
          birthDate,
          plate: plate.trim().toUpperCase(),
          licenseSerial: licenseSerial.trim().toUpperCase(),
          plateOrDetail,
          notes,
          source: "multi-step-wizard",
          website: honeypot,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.message || "Talebiniz iletilemedi. Lütfen tekrar deneyiniz.");
      } else {
        setResult({
          referenceCode: data.referenceCode,
          message: data.message,
        });
      }
    } catch {
      setErrorMsg("Bağlantı hatası oluştu. Dilerseniz 0505 517 11 30 üzerinden hemen ulaşabilirsiniz.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-[85svh] bg-[#FAF9FC] pb-20 pt-28 text-[#120D1F]">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-block text-xs font-bold tracking-[0.16em] text-violet-700 uppercase">
            Ücretsiz Karşılaştırmalı Teklif
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-[-0.03em] sm:text-5xl">
            15 Dakikada{" "}
            <span className="font-serif-editorial font-normal italic text-violet-700">
              25+ Şirketten
            </span>{" "}
            Teklif Alın.
          </h1>
          <p className="mt-3 text-base text-slate-600">
            Üç kısa adımda bilgilerinizi paylaşın; Kırşehir ofis uzmanlarımız en güçlü teminat ve
            fiyat alternatiflerini hazırlayıp size iletsin.
          </p>
        </div>

        {/* Accessible Progress Indicator */}
        {!result && (
          <nav aria-label="Teklif adımları" className="mt-10">
            <ol className="grid grid-cols-3 gap-3">
              {[
                { num: 1, title: "Branş Seçimi" },
                { num: 2, title: "Branş & Kimlik Bilgileri" },
                { num: 3, title: "İletişim & Onay" },
              ].map((s) => {
                const active = step === s.num;
                const done = step > s.num;
                return (
                  <li
                    key={s.num}
                    aria-current={active ? "step" : undefined}
                    className={`flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs font-bold sm:text-sm ${
                      active
                        ? "border-violet-500 bg-violet-600 text-white shadow-md shadow-violet-600/20"
                        : done
                        ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                        : "border-slate-200 bg-white text-slate-500"
                    }`}
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-black/10 text-xs">
                      {done ? "✓" : s.num}
                    </span>
                    <span className="truncate">{s.title}</span>
                  </li>
                );
              })}
            </ol>
          </nav>
        )}

        {/* Main Card */}
        <div className="mt-8 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_20px_60px_rgba(18,13,31,0.06)] sm:p-10">
          {result ? (
            <div role="status" aria-live="polite" className="py-6 text-center">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
              </span>
              <p className="mt-5 text-xs font-bold tracking-[0.14em] text-emerald-700 uppercase">
                Talep No: {result.referenceCode}
              </p>
              <h2 className="mt-2 text-2xl font-extrabold text-[#120D1F] sm:text-3xl">
                Teklif Talebiniz Başarıyla Alındı!
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-base text-slate-600">{result.message}</p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <a
                  href={`https://wa.me/905055171130?text=${encodeURIComponent(
                    `Merhaba Hilal Kaya Sigorta, ${result.referenceCode} nolu ${branch} teklif talebim için yazıyorum.`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#25D366] px-6 text-sm font-bold text-white transition-colors hover:bg-[#20BD5A]"
                >
                  <WhatsAppIcon className="h-5 w-5" />
                  <span>WhatsApp&apos;tan Anında İletişime Geç</span>
                </a>
                <a
                  href={BRAND.phoneHref}
                  className="inline-flex min-h-12 items-center gap-2 rounded-full border border-slate-200 bg-[#FAF9FC] px-6 text-sm font-bold text-[#120D1F] hover:bg-slate-100"
                >
                  <PhoneCall className="h-4 w-4 text-violet-700" aria-hidden="true" />
                  <span>{BRAND.phoneDisplay}</span>
                </a>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} method="POST" action="/api/teklif" noValidate>
              {/* Honeypot */}
              <input
                type="text"
                name="website"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                tabIndex={-1}
                aria-hidden="true"
                className="hidden"
                autoComplete="off"
              />

              {/* STEP 1 */}
              {step === 1 && (
                <div>
                  <h2
                    ref={stepHeadingRef}
                    tabIndex={-1}
                    className="text-xl font-extrabold text-[#120D1F] focus:outline-none sm:text-2xl"
                  >
                    1. Hangi sigorta branşı için teklif almak istersiniz?
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-500">
                    Size özel en kapsamlı karşılaştırmayı hazırlamak için branşınızı seçin.
                  </p>

                  <fieldset className="mt-6">
                    <legend className="sr-only">Sigorta branşı seçimi</legend>
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      {QUOTE_OPTIONS.map((opt) => {
                        const Icon = opt.icon;
                        const checked = branch === opt.label;
                        return (
                          <label
                            key={opt.slug}
                            className={`flex min-h-20 cursor-pointer items-center gap-4 rounded-2xl border p-4 transition-all ${
                              checked
                                ? "border-violet-600 bg-violet-50/70 ring-2 ring-violet-600/20"
                                : "border-slate-200 bg-[#FAF9FC] hover:border-violet-300"
                            }`}
                          >
                            <input
                              type="radio"
                              name="branch"
                              value={opt.label}
                              checked={checked}
                              onChange={() => setBranch(opt.label)}
                              className="sr-only"
                            />
                            <span
                              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                                checked
                                  ? "bg-violet-600 text-white"
                                  : "bg-white text-violet-700 shadow-2xs"
                              }`}
                            >
                              <Icon className="h-5 w-5" aria-hidden="true" />
                            </span>
                            <span>
                              <span className="block text-sm font-bold text-[#120D1F]">
                                {opt.label}
                              </span>
                              <span className="block text-xs text-slate-500">{opt.hint}</span>
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>

                  <div className="mt-8 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#120D1F] px-7 text-sm font-bold text-white transition-colors hover:bg-violet-700"
                    >
                      <span>Devam Et</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: Branch-specific dynamic SBM/Tramer details */}
              {step === 2 && (
                <div>
                  <h2
                    ref={stepHeadingRef}
                    tabIndex={-1}
                    className="text-xl font-extrabold text-[#120D1F] focus:outline-none sm:text-2xl"
                  >
                    2. {branch} için SBM teklif bilgileri
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-500">
                    Kesin fiyat karşılaştırmasını aramadan önce hazırlayabilmemiz için önerilir.
                    Dilerseniz boş bırakıp devam edebilirsiniz.
                  </p>

                  <div className="mt-6 space-y-5">
                    {/* Vehicle fields: Plate + License Serial */}
                    {isVehicleBranch && (
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <div>
                          <label htmlFor="quote-plate" className="mb-1.5 block text-sm font-semibold">
                            Araç Plakası
                          </label>
                          <input
                            id="quote-plate"
                            name="plate"
                            type="text"
                            autoCorrect="off"
                            spellCheck={false}
                            enterKeyHint="next"
                            placeholder="Örn. 40 HK 190"
                            value={plate}
                            onChange={(e) => setPlate(e.target.value.toUpperCase())}
                            className="min-h-12 w-full rounded-xl border border-slate-300 bg-[#FAF9FC] px-4 font-semibold uppercase text-[#120D1F] focus:border-violet-600 focus:bg-white"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="quote-license"
                            className="mb-1.5 block text-sm font-semibold"
                          >
                            Ruhsat Seri / Belge No{" "}
                            <span className="text-xs font-normal text-slate-500">(veya ASBİS)</span>
                          </label>
                          <input
                            id="quote-license"
                            name="licenseSerial"
                            type="text"
                            autoCorrect="off"
                            spellCheck={false}
                            enterKeyHint="next"
                            placeholder="Örn. AB 123456"
                            value={licenseSerial}
                            onChange={(e) => setLicenseSerial(e.target.value.toUpperCase())}
                            className="min-h-12 w-full rounded-xl border border-slate-300 bg-[#FAF9FC] px-4 uppercase text-[#120D1F] focus:border-violet-600 focus:bg-white"
                          />
                        </div>
                      </div>
                    )}

                    {/* Identity fields: TC / Tax No + Birth Date (required by SBM for Traffic/Kasko/Health) */}
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="quote-tc" className="mb-1.5 block text-sm font-semibold">
                          T.C. Kimlik / Vergi No
                        </label>
                        <input
                          id="quote-tc"
                          name="tcKimlikNo"
                          type="text"
                          inputMode="numeric"
                          maxLength={11}
                          autoCorrect="off"
                          spellCheck={false}
                          enterKeyHint="next"
                          placeholder="11 haneli T.C. veya 10 haneli Vergi No"
                          value={tcKimlikNo}
                          onChange={(e) => {
                            setTcKimlikNo(e.target.value.replace(/\D/g, "").slice(0, 11));
                            if (errorMsg) setErrorMsg(null);
                          }}
                          className="min-h-12 w-full rounded-xl border border-slate-300 bg-[#FAF9FC] px-4 text-[#120D1F] focus:border-violet-600 focus:bg-white"
                        />
                        <p className="mt-1 text-xs text-slate-500">
                          Hasarsızlık basamağı ve SBM sorgusu için kullanılır.
                        </p>
                      </div>

                      <div>
                        <label htmlFor="quote-birth" className="mb-1.5 block text-sm font-semibold">
                          Doğum Tarihi
                        </label>
                        <input
                          id="quote-birth"
                          name="birthDate"
                          type="date"
                          autoComplete="bday"
                          max={new Date().toISOString().slice(0, 10)}
                          value={birthDate}
                          onChange={(e) => setBirthDate(e.target.value)}
                          className="min-h-12 w-full rounded-xl border border-slate-300 bg-[#FAF9FC] px-4 text-[#120D1F] focus:border-violet-600 focus:bg-white"
                        />
                        <p className="mt-1 text-xs text-slate-500">
                          {isHealthBranch
                            ? "Sağlık prim yaş grubu hesaplaması için gereklidir."
                            : "Trafik / Kasko sürücü yaş riski ve doğrulama için gereklidir."}
                        </p>
                      </div>
                    </div>

                    {/* City + Branch specific extra field */}
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="quote-city" className="mb-1.5 block text-sm font-semibold">
                          İl / İlçe
                        </label>
                        <input
                          id="quote-city"
                          name="city"
                          type="text"
                          autoComplete="address-level1"
                          enterKeyHint="next"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="min-h-12 w-full rounded-xl border border-slate-300 bg-[#FAF9FC] px-4 text-[#120D1F] focus:border-violet-600 focus:bg-white"
                        />
                      </div>

                      <div>
                        <label htmlFor="quote-detail" className="mb-1.5 block text-sm font-semibold">
                          {isVehicleBranch
                            ? "Araç Marka / Model Yılı"
                            : isHomeBranch
                            ? "UAVT Kodu / Brüt m² / Bina Yılı"
                            : isHealthBranch
                            ? "Kişi Sayısı & Tercih"
                            : "Faaliyet Alanı / Ürün & Traktör Bilgisi"}
                        </label>
                        <input
                          id="quote-detail"
                          name="plateOrDetail"
                          type="text"
                          enterKeyHint="next"
                          placeholder={
                            isVehicleBranch
                              ? "Örn. 2022 Toyota Corolla"
                              : isHomeBranch
                              ? "Örn. 135 m², 2018 yapımı, UAVT kodu..."
                              : isHealthBranch
                              ? "Örn. 3 kişilik aile, yatarak + ayakta"
                              : "Örn. 40 dönüm buğday veya perakende mağaza"
                          }
                          value={plateOrDetail}
                          onChange={(e) => setPlateOrDetail(e.target.value)}
                          className="min-h-12 w-full rounded-xl border border-slate-300 bg-[#FAF9FC] px-4 text-[#120D1F] focus:border-violet-600 focus:bg-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="quote-notes" className="mb-1.5 block text-sm font-semibold">
                        Özel Notunuz (Varsa)
                      </label>
                      <textarea
                        id="quote-notes"
                        name="notes"
                        rows={3}
                        placeholder="Örn. İkame araç 15 gün olsun, yetkili servis öncelikli..."
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-[#FAF9FC] p-4 text-[#120D1F] focus:border-violet-600 focus:bg-white"
                      />
                    </div>

                    <div className="flex items-start gap-2.5 rounded-2xl border border-violet-200/70 bg-violet-50/50 px-4 py-3 text-xs text-slate-600">
                      <Lock className="mt-0.5 h-4 w-4 shrink-0 text-violet-700" aria-hidden="true" />
                      <span>
                        Kimlik ve doğum tarihi bilgileriniz 6698 sayılı KVKK kapsamında yalnızca
                        sigorta şirketlerinden teklif sorgulama amacıyla kullanılır.
                      </span>
                    </div>
                  </div>

                  {errorMsg && (
                    <p
                      role="alert"
                      aria-live="assertive"
                      className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
                    >
                      {errorMsg}
                    </p>
                  )}

                  <div className="mt-8 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setErrorMsg(null);
                        setStep(1);
                      }}
                      className="inline-flex min-h-12 items-center gap-2 rounded-full border border-slate-300 px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      <span>Geri</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleStep2Next}
                      className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#120D1F] px-7 text-sm font-bold text-white transition-colors hover:bg-violet-700"
                    >
                      <span>Son Adıma Geç</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3 */}
              {step === 3 && (
                <div>
                  <h2
                    ref={stepHeadingRef}
                    tabIndex={-1}
                    className="text-xl font-extrabold text-[#120D1F] focus:outline-none sm:text-2xl"
                  >
                    3. Teklifinizi kime ve hangi numaraya iletelim?
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-500">
                    Bilgileriniz yalnızca teklif çalışması için kullanılır, üçüncü taraflarla
                    paylaşılmaz.
                  </p>

                  <div className="mt-6 space-y-5">
                    <div>
                      <label htmlFor="quote-fullname" className="mb-1.5 block text-sm font-semibold">
                        Adınız Soyadınız <span className="text-rose-600" aria-hidden="true">*</span>
                      </label>
                      <input
                        id="quote-fullname"
                        name="fullName"
                        type="text"
                        required
                        minLength={2}
                        autoComplete="name"
                        enterKeyHint="next"
                        placeholder="Ad Soyad"
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value);
                          if (errorMsg) setErrorMsg(null);
                        }}
                        className="hks-input min-h-12 w-full rounded-xl border border-slate-300 bg-[#FAF9FC] px-4 text-[#120D1F] focus:border-violet-600 focus:bg-white"
                      />
                    </div>

                    <div>
                      <label htmlFor="quote-phone" className="mb-1.5 block text-sm font-semibold">
                        Telefon Numaranız <span className="text-rose-600" aria-hidden="true">*</span>
                      </label>
                      <input
                        id="quote-phone"
                        name="phone"
                        type="tel"
                        inputMode="tel"
                        required
                        pattern="[0-9+\s()-]{10,20}"
                        autoComplete="tel"
                        enterKeyHint="send"
                        placeholder="05XX XXX XX XX"
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (errorMsg) setErrorMsg(null);
                        }}
                        className="hks-input min-h-12 w-full rounded-xl border border-slate-300 bg-[#FAF9FC] px-4 text-[#120D1F] focus:border-violet-600 focus:bg-white"
                      />
                    </div>
                  </div>

                  {errorMsg && (
                    <p
                      role="alert"
                      aria-live="assertive"
                      className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
                    >
                      {errorMsg}
                    </p>
                  )}

                  <div className="mt-8 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="inline-flex min-h-12 items-center gap-2 rounded-full border border-slate-300 px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      <span>Geri</span>
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex min-h-12 items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-purple-600 px-8 text-sm font-bold text-white shadow-lg shadow-violet-600/30 transition-all hover:brightness-110 disabled:opacity-65"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          <span>Gönderiliyor...</span>
                        </>
                      ) : (
                        <>
                          <span>Ücretsiz Teklifimi Hazırla</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
