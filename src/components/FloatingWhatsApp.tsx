import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Car, HeartPulse, Home, ShieldAlert, X } from "lucide-react";
import { ASSETS, BRAND } from "../config/brand";
import { WhatsAppIcon } from "./WhatsAppIcon";

const QUICK_TOPICS = [
  {
    label: "Kasko & Trafik Teklifi",
    sub: "25+ şirketten hızlı araç kıyaslaması",
    icon: Car,
    accent: "text-violet-300 bg-violet-500/15",
    text: "Merhaba Hilal Kaya Sigorta, aracım için Kasko / Zorunlu Trafik teklifi almak istiyorum.",
  },
  {
    label: "Konut & DASK Güvencesi",
    sub: "Deprem, yangın ve eşya koruması",
    icon: Home,
    accent: "text-sky-300 bg-sky-500/15",
    text: "Merhaba Hilal Kaya Sigorta, evim için Konut / DASK sigortası teklifi almak istiyorum.",
  },
  {
    label: "Sağlık, İş Yeri & TARSİM",
    sub: "Tamamlayıcı sağlık ve tarım çözümleri",
    icon: HeartPulse,
    accent: "text-emerald-300 bg-emerald-500/15",
    text: "Merhaba Hilal Kaya Sigorta, Sağlık / İş Yeri / TARSİM sigortası hakkında teklif almak istiyorum.",
  },
  {
    label: "7/24 Acil Hasar & Yol Yardım",
    sub: "Çekici, tutanak ve anında destek",
    icon: ShieldAlert,
    accent: "text-rose-300 bg-rose-500/15",
    text: "Merhaba, acil hasar ve yol yardım desteği için ulaşıyorum.",
  },
] as const;

export function FloatingWhatsApp() {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onOutside);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onOutside);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      {/* Expandable Concierge Quick-Start Card */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="wa-concierge-popover"
            role="dialog"
            aria-label="WhatsApp Hızlı Destek Menüsü"
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            className="w-[320px] overflow-hidden rounded-3xl border border-white/15 bg-[#120B22]/96 text-white shadow-[0_24px_70px_rgba(9,6,18,0.65)] backdrop-blur-2xl sm:w-[348px]"
          >
            {/* Card Header */}
            <div className="relative flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-[#1B1035] to-[#120B22] px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/8 p-1.5">
                  <img
                    src={ASSETS.logoMark}
                    alt=""
                    width={32}
                    height={32}
                    className="h-full w-full object-contain"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#160D2B] bg-[#25D366]"
                  />
                </div>
                <div>
                  <p className="text-sm font-extrabold tracking-tight text-white">
                    {BRAND.name}
                  </p>
                  <p className="text-[11px] font-medium text-emerald-300">
                    Çevrimiçi • Ortalama 5 dk yanıt
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="WhatsApp penceresini kapat"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Greeting Bubble */}
            <div className="px-4 pt-4">
              <p className="rounded-2xl rounded-tl-sm border border-white/8 bg-white/[0.05] px-3.5 py-2.5 text-xs leading-relaxed text-slate-200">
                Merhaba! Hangi sigorta branşında yardımcı olalım? Konuyu seçin, WhatsApp&apos;ta
                doğrudan danışmanınıza bağlanın.
              </p>
            </div>

            {/* Quick-Topic Links */}
            <div className="space-y-1.5 p-4">
              {QUICK_TOPICS.map((topic) => {
                const Icon = topic.icon;
                const href = `https://wa.me/905055171130?text=${encodeURIComponent(topic.text)}`;
                return (
                  <a
                    key={topic.label}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setOpen(false)}
                    className="group flex items-center gap-3 rounded-2xl border border-white/8 bg-white/[0.03] px-3.5 py-2.5 transition-all hover:border-violet-400/40 hover:bg-white/[0.08]"
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${topic.accent}`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-bold text-white">{topic.label}</span>
                      <span className="block truncate text-[11px] text-slate-400">{topic.sub}</span>
                    </span>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-violet-300"
                      aria-hidden="true"
                    />
                  </a>
                );
              })}

              {/* Direct Free Message CTA */}
              <a
                href={BRAND.whatsappHref}
                target="_blank"
                rel="noreferrer"
                onClick={() => setOpen(false)}
                className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-4 text-xs font-extrabold text-white shadow-[0_8px_24px_rgba(37,211,102,0.32)] transition-all hover:bg-[#20BD5A]"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>WhatsApp Sohbetini Başlat</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Signature Obsidian-Glass Floating Trigger Pill */}
      <motion.button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="wa-concierge-popover"
        aria-label="WhatsApp Destek menüsünü aç"
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.97 }}
        transition={{ type: "spring", stiffness: 320, damping: 24 }}
        className="group flex cursor-pointer items-center gap-3 rounded-full border border-white/15 bg-[#120B22]/92 py-1.5 pl-1.5 pr-4 text-left text-white shadow-[0_14px_40px_rgba(9,6,18,0.48)] ring-1 ring-violet-500/20 backdrop-blur-xl transition-colors hover:border-violet-400/45 hover:bg-[#180F2E] sm:pr-5"
      >
        <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_4px_16px_rgba(37,211,102,0.45)] transition-transform duration-200 group-hover:scale-105">
          {open ? <X className="h-5 w-5" /> : <WhatsAppIcon className="h-5 w-5" />}
          {!open && (
            <span
              aria-hidden="true"
              className="absolute -right-0.5 -top-0.5 flex h-3 w-3 items-center justify-center"
            >
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full border-2 border-[#120B22] bg-[#4ADE80]" />
            </span>
          )}
        </span>

        <span className="hidden flex-col sm:flex">
          <span className="text-[10px] font-semibold tracking-wide text-emerald-300 uppercase">
            Çevrimiçi • Hızlı Yanıt
          </span>
          <span className="text-[13px] font-extrabold leading-tight tracking-tight text-white">
            WhatsApp Destek
          </span>
        </span>
      </motion.button>
    </div>
  );
}
