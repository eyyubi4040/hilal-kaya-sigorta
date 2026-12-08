import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  Car,
  CheckCircle2,
  HeartPulse,
  Home,
  Building2,
  Wheat,
  ShieldCheck,
  PhoneCall,
  Sparkles,
  Loader2,
  Pause,
  Play,
} from "lucide-react";
import { ASSETS, BRAND } from "../config/brand";
import { WhatsAppIcon } from "./WhatsAppIcon";

const DOCK_BRANCHES = [
  {
    id: "Kasko",
    label: "Kasko",
    sceneLabel: "Kasko Güvencesi",
    icon: ShieldCheck,
    image: ASSETS.branchAuto,
    objectPosition: "object-[50%_58%] lg:object-[50%_62%]",
    detailPlaceholder: "Araç plaka veya model (Opsiyonel)",
  },
  {
    id: "Trafik",
    label: "Trafik",
    sceneLabel: "Zorunlu Trafik",
    icon: Car,
    image: ASSETS.processStep3,
    objectPosition: "object-[46%_65%] lg:object-[50%_62%]",
    detailPlaceholder: "Plaka örn: 40 HK 190 (Opsiyonel)",
  },
  {
    id: "Konut & DASK",
    label: "Konut & DASK",
    sceneLabel: "Konut & DASK",
    icon: Home,
    image: ASSETS.branchHome,
    objectPosition: "object-[50%_52%]",
    detailPlaceholder: "İlçe / m² bilgisi (Opsiyonel)",
  },
  {
    id: "Sağlık",
    label: "Sağlık",
    sceneLabel: "Tamamlayıcı Sağlık",
    icon: HeartPulse,
    image: ASSETS.branchHealth,
    objectPosition: "object-[50%_38%]",
    detailPlaceholder: "Kişi sayısı veya yaş (Opsiyonel)",
  },
  {
    id: "İş Yeri",
    label: "İş Yeri",
    sceneLabel: "İş Yeri & KOBİ",
    icon: Building2,
    image: ASSETS.branchBusiness,
    objectPosition: "object-[50%_50%]",
    detailPlaceholder: "Faaliyet alanı (Opsiyonel)",
  },
  {
    id: "Tarım / TARSİM",
    label: "TARSİM",
    sceneLabel: "TARSİM Tarım",
    icon: Wheat,
    image: ASSETS.branchAgriculture,
    objectPosition: "object-[50%_56%]",
    detailPlaceholder: "Ürün / Traktör bilgisi (Opsiyonel)",
  },
] as const;

const SLIDE_INTERVAL_MS = 5500;

export function HeroStage() {
  const containerRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [formFocused, setFormFocused] = useState(false);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [plateOrDetail, setPlateOrDetail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{ referenceCode: string; message: string } | null>(
    null
  );

  const activeBranchObj = DOCK_BRANCHES[activeIndex] ?? DOCK_BRANCHES[0];

  // Auto-advance cinematic backdrop scenes every 5.5s (respects reduced motion, user pause & active form typing)
  useEffect(() => {
    if (userPaused || formFocused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % DOCK_BRANCHES.length);
    }, SLIDE_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [userPaused, formFocused]);

  async function handleQuickQuote(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);

    const form = e.currentTarget;
    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector(":invalid") as HTMLElement | null;
      firstInvalid?.focus();
      setErrorMsg("Lütfen adınızı ve geçerli bir telefon numarasını giriniz.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/teklif", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          branch: activeBranchObj.id,
          fullName,
          phone,
          plateOrDetail,
          city: "Kırşehir",
          source: "hero-command-dock",
          website: honeypot,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.message || "Talebiniz gönderilirken bir hata oluştu.");
      } else {
        setSuccessInfo({
          referenceCode: data.referenceCode,
          message: data.message,
        });
        setFullName("");
        setPhone("");
        setPlateOrDetail("");
      }
    } catch {
      setErrorMsg(
        "Bağlantı hatası oluştu. Dilerseniz 0505 517 11 30 üzerinden hemen ulaşabilirsiniz."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      ref={containerRef}
      aria-label="Hilal Kaya Sigorta Ana Vitrin"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#090612] pt-28 pb-10 text-white sm:pt-32 sm:pb-12"
    >
      {/* Upper-anchored cinematic backdrop stage: lifts subjects cleanly above bottom dock on desktop & mobile */}
      <motion.div
        style={{ y: bgY }}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[62svh] overflow-hidden sm:h-[74svh] lg:h-[82%]"
      >
        <AnimatePresence mode="sync">
          <motion.img
            key={activeBranchObj.id}
            src={activeBranchObj.image}
            alt=""
            width={1376}
            height={768}
            fetchPriority={activeIndex === 0 ? "high" : undefined}
            decoding="async"
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 0.78, scale: 1.01 }}
            exit={{ opacity: 0 }}
            transition={{
              opacity: { duration: 1.15, ease: [0.22, 1, 0.36, 1] },
              scale: { duration: 6.2, ease: "easeOut" },
            }}
            className={`absolute inset-0 h-full w-full object-cover ${activeBranchObj.objectPosition}`}
          />
        </AnimatePresence>

        {/* Preload remaining branch slides with low priority so crossfades never flash */}
        <div className="sr-only" aria-hidden="true">
          {DOCK_BRANCHES.slice(1).map((b) => (
            <img key={b.id} src={b.image} alt="" fetchPriority="low" decoding="async" />
          ))}
        </div>

        {/* Preserved moody obsidian & amethyst dusk veil seamlessly fading into #090612 above the dock */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#090612]/82 via-[#090612]/44 to-[#090612]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_50%_22%,rgba(139,92,246,0.22),transparent_70%)]" />
        <div className="architectural-grid absolute inset-0 opacity-50" />
      </motion.div>

      {/* Center Monumental Editorial Stage — ZERO side-by-side split box */}
      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-4 text-center sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-[#090612]/55 px-4 py-2 text-xs font-semibold tracking-[0.14em] text-violet-100 uppercase backdrop-blur-md"
        >
          <span className="h-2 w-2 rounded-full bg-violet-400 shadow-[0_0_12px_#a78bfa]" />
          <span>Kırşehir Merkez • 25+ Lider Sigorta Şirketi</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6 max-w-4xl text-balance text-4xl font-extrabold tracking-[-0.03em] text-white drop-shadow-[0_6px_28px_rgba(9,6,18,0.85)] sm:text-6xl lg:text-[72px] lg:leading-[1.06]"
        >
          Sadece Poliçe Değil,{" "}
          <span className="block sm:inline">
            Her An Yanınızda{" "}
            <span className="font-serif-editorial bg-gradient-to-r from-[#F3E8FF] via-[#D8B4FE] to-[#A855F7] bg-clip-text font-normal italic tracking-normal text-transparent">
              Sarsılmaz Güvence.
            </span>
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="mt-5 max-w-2xl text-pretty text-base font-medium leading-relaxed text-white/95 drop-shadow-[0_3px_16px_rgba(9,6,18,0.9)] sm:text-lg"
        >
          Kırşehir merkezli <strong className="font-semibold text-white">Hilal Kaya Sigorta</strong>{" "}
          olarak kasko, trafik, konut, tamamlayıcı sağlık ve TARSİM poliçelerinizi onlarca
          şirketten bağımsız biçimde kıyaslıyor; hasar anında tek muhatabınız oluyoruz.
        </motion.p>

        {/* Minimal editorial action row */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4"
        >
          <Link
            to="/hizmetler"
            className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/18 bg-white/[0.08] px-6 text-sm font-semibold text-white backdrop-blur-md transition-all hover:border-violet-400/50 hover:bg-white/14"
          >
            <span>Tüm Sigorta Branşları</span>
            <ArrowRight className="h-4 w-4 text-violet-300" aria-hidden="true" />
          </Link>
          <a
            href={BRAND.phoneHref}
            className="inline-flex min-h-12 items-center gap-2 rounded-full px-5 text-sm font-semibold text-violet-200 transition-colors hover:text-white"
          >
            <PhoneCall className="h-4 w-4 text-violet-400" aria-hidden="true" />
            <span>{BRAND.phoneDisplay} • 7/24 Hasar Hattı</span>
          </a>
        </motion.div>
      </div>

      {/* Bottom Edge-to-Edge Full-Width Interactive Policy Command Dock */}
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 mx-auto mt-10 w-full max-w-6xl px-4 sm:px-6 lg:px-8"
      >
        <div className="overflow-hidden rounded-3xl border border-white/14 bg-[#120B22]/84 shadow-[0_28px_80px_rgba(0,0,0,0.65)] backdrop-blur-2xl">
          {/* Top Branch Selector Ribbon (Synced with Background Slideshow!) */}
          <div
            role="tablist"
            aria-label="Hızlı teklif sigorta branşı seçimi"
            className="flex items-center gap-1.5 overflow-x-auto border-b border-white/10 px-3 py-3 sm:px-5"
          >
            {DOCK_BRANCHES.map((branch, idx) => {
              const Icon = branch.icon;
              const isSelected = activeIndex === idx;
              return (
                <button
                  key={branch.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    setActiveIndex(idx);
                    setSuccessInfo(null);
                  }}
                  className={`relative flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-2xl px-4 text-sm font-semibold transition-colors ${
                    isSelected ? "text-white" : "text-slate-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="hero-dock-active-tab"
                      transition={{ type: "spring", stiffness: 320, damping: 28 }}
                      className="absolute inset-0 rounded-2xl border border-violet-400/40 bg-gradient-to-r from-violet-600/85 to-purple-600/85 shadow-[0_6px_20px_rgba(124,58,237,0.4)]"
                    />
                  )}
                  <Icon className="relative z-10 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="relative z-10">{branch.label}</span>
                </button>
              );
            })}

            <div className="ml-auto hidden items-center gap-3 pl-2 xl:flex">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-200/85">
                <Sparkles className="h-3.5 w-3.5 text-violet-400" aria-hidden="true" />
                <span>25+ şirketten anında kıyaslama</span>
              </span>
              <button
                type="button"
                onClick={() => setUserPaused((p) => !p)}
                title={userPaused ? "Arka plan geçişini oynat" : "Arka plan geçişini duraklat"}
                aria-label={userPaused ? "Arka plan geçişini oynat" : "Arka plan geçişini duraklat"}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/14 bg-white/6 text-violet-200 transition-colors hover:bg-white/14 hover:text-white"
              >
                {userPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>

          {/* Inline Horizontal Form or Success Banner */}
          <div className="p-4 sm:p-5">
            {successInfo ? (
              <div
                role="status"
                aria-live="polite"
                className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="mt-0.5 h-6 w-6 shrink-0 text-emerald-400"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-bold text-white">
                      Talebiniz Alındı • Takip No:{" "}
                      <span className="text-emerald-300">{successInfo.referenceCode}</span>
                    </p>
                    <p className="mt-0.5 text-xs text-slate-200 sm:text-sm">
                      {successInfo.message}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <a
                    href={BRAND.whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#25D366] px-4 text-sm font-bold text-white transition-colors hover:bg-[#20BD5A]"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    <span>WhatsApp&apos;tan Hızlandır</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setSuccessInfo(null)}
                    className="inline-flex min-h-11 items-center rounded-xl border border-white/15 px-4 text-sm font-medium text-white/80 hover:bg-white/10"
                  >
                    Yeni Talep
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleQuickQuote}
                onFocus={() => setFormFocused(true)}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                    setFormFocused(false);
                  }
                }}
                method="POST"
                action="/api/teklif"
                noValidate
                aria-label="Hızlı sigorta teklif formu"
                className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end"
              >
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

                <div className="md:col-span-3">
                  <label
                    htmlFor="hero-fullname"
                    className="mb-1.5 block text-left text-xs font-semibold text-slate-300"
                  >
                    Ad Soyad <span className="text-violet-400" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="hero-fullname"
                    name="fullName"
                    type="text"
                    required
                    minLength={2}
                    autoComplete="name"
                    enterKeyHint="next"
                    placeholder="Örn. Ahmet Yılmaz"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    className="hks-input min-h-12 w-full rounded-xl border border-white/14 bg-white/[0.06] px-4 text-white placeholder:text-slate-400 transition-colors focus:border-violet-400 focus:bg-white/[0.09]"
                  />
                </div>

                <div className="md:col-span-3">
                  <label
                    htmlFor="hero-phone"
                    className="mb-1.5 block text-left text-xs font-semibold text-slate-300"
                  >
                    Telefon <span className="text-violet-400" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="hero-phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    required
                    pattern="[0-9+\s()-]{10,20}"
                    autoComplete="tel"
                    enterKeyHint="next"
                    placeholder="05XX XXX XX XX"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    className="hks-input min-h-12 w-full rounded-xl border border-white/14 bg-white/[0.06] px-4 text-white placeholder:text-slate-400 transition-colors focus:border-violet-400 focus:bg-white/[0.09]"
                  />
                </div>

                <div className="md:col-span-3">
                  <label
                    htmlFor="hero-detail"
                    className="mb-1.5 block text-left text-xs font-semibold text-slate-300"
                  >
                    {activeBranchObj.label} Bilgisi
                  </label>
                  <input
                    id="hero-detail"
                    name="plateOrDetail"
                    type="text"
                    enterKeyHint="send"
                    placeholder={activeBranchObj.detailPlaceholder}
                    value={plateOrDetail}
                    onChange={(e) => setPlateOrDetail(e.target.value)}
                    className="min-h-12 w-full rounded-xl border border-white/14 bg-white/[0.06] px-4 text-white placeholder:text-slate-400 transition-colors focus:border-violet-400 focus:bg-white/[0.09]"
                  />
                </div>

                <div className="md:col-span-3">
                  <motion.button
                    type="submit"
                    disabled={submitting}
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: "spring", stiffness: 300, damping: 25 }}
                    className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 px-5 text-sm font-bold text-white shadow-[0_10px_28px_rgba(147,51,234,0.45)] transition-all hover:brightness-110 disabled:opacity-65"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Gönderiliyor...</span>
                      </>
                    ) : (
                      <>
                        <span>{activeBranchObj.label} Teklifi Al</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </motion.button>
                </div>

                {errorMsg && (
                  <p
                    role="alert"
                    aria-live="assertive"
                    className="text-left text-xs font-medium text-rose-300 md:col-span-12"
                  >
                    {errorMsg}
                  </p>
                )}
              </form>
            )}
          </div>
        </div>

        {/* Friction-reducer trust bar directly beneath the dock */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-300/80">
          <span>SEDDK &amp; TOBB Yetkili Acente</span>
          <span aria-hidden="true" className="hidden text-white/20 sm:inline">•</span>
          <span>Kredi kartı gerekmez</span>
          <span aria-hidden="true" className="hidden text-white/20 sm:inline">•</span>
          <span>Ortalama 15 dakikada karşılaştırmalı teklif</span>
          <span aria-hidden="true" className="hidden text-white/20 sm:inline">•</span>
          <Link
            to="/teklif-al"
            className="text-violet-300 underline decoration-violet-400/40 underline-offset-4 hover:text-white"
          >
            Detaylı Teklif Sihirbazı →
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
