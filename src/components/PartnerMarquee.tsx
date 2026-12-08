import { useState } from "react";
import { Pause, Play } from "lucide-react";
import { PARTNER_INSURERS } from "../config/brand";

const STATS = [
  { value: "25+", label: "Anlaşmalı Sigorta Şirketi" },
  { value: "15 Dk", label: "Ortalama Karşılaştırmalı Teklif" },
  { value: "7/24", label: "Kırşehir & Türkiye Hasar Desteği" },
  { value: "%98.6", label: "Poliçe Yenileme Memnuniyeti" },
];

export function PartnerMarquee() {
  const [paused, setPaused] = useState(false);

  return (
    <section
      aria-label="Anlaşmalı sigorta şirketleri ve güven metrikleri"
      className="relative border-y border-white/10 bg-[#0D081A] py-12 text-white"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Metrics bar */}
        <div className="grid grid-cols-2 gap-6 pb-10 lg:grid-cols-4 lg:gap-8">
          {STATS.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col border-l border-violet-500/35 pl-5"
            >
              <span className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                {stat.value}
              </span>
              <span className="mt-1 text-xs font-medium text-slate-400 sm:text-sm">
                {stat.label}
              </span>
            </div>
          ))}
        </div>

        {/* Partner ribbon header with WCAG 2.2.2 Pause/Play control */}
        <div className="flex items-center justify-between border-t border-white/8 pt-7">
          <p className="text-xs font-semibold tracking-[0.14em] text-violet-300/80 uppercase">
            Teklif Karşılaştırdığımız Lider Sigorta Şirketleri
          </p>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            {paused ? (
              <>
                <Play className="h-3.5 w-3.5 text-violet-300" aria-hidden="true" />
                <span>Oynat</span>
              </>
            ) : (
              <>
                <Pause className="h-3.5 w-3.5 text-violet-300" aria-hidden="true" />
                <span>Duraklat</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Marquee strip with official insurer logos */}
      <div className="relative mt-6 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
        <div
          className="hks-marquee-track gap-4"
          data-paused={paused ? "true" : "false"}
        >
          {[...PARTNER_INSURERS, ...PARTNER_INSURERS].map((insurer, idx) => (
            <div
              key={`${insurer.name}-${idx}`}
              title={insurer.name}
              className="flex h-[82px] w-52 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white px-5 py-3 shadow-[0_8px_24px_rgba(0,0,0,0.28)] transition-transform duration-200 hover:-translate-y-0.5 sm:h-[88px] sm:w-56"
            >
              <img
                src={insurer.logo}
                alt={`${insurer.name} logosu`}
                loading="eager"
                decoding="sync"
                className={`w-auto object-contain ${insurer.sizeClass ?? "h-11 max-w-[160px]"}`}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
