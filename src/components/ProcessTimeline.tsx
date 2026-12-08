import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, FileCheck2, MessageSquareText, PhoneCall, ShieldAlert } from "lucide-react";
import { ASSETS, BRAND } from "../config/brand";

const STEPS = [
  {
    num: "01",
    icon: MessageSquareText,
    image: ASSETS.processStep1,
    imageAlt: "Akıllı telefon ile 60 saniyede hızlı sigorta bilgi paylaşımı",
    title: "Bilgilerinizi 60 Saniyede Paylaşın",
    desc: "Web sitemizden, WhatsApp hattımızdan veya telefonla ihtiyacınızı iletin. Plaka veya temel bilgileriniz dışında uzun evraklarla uğraşmayın.",
  },
  {
    num: "02",
    icon: FileCheck2,
    image: ASSETS.processStep2,
    imageAlt: "Sigorta uzmanının 25'ten fazla şirketten şeffaf teklif karşılaştırması",
    title: "25+ Şirketten Şeffaf Karşılaştırma",
    desc: "Ortalama 15 dakika içinde en güçlü teminat ve en dengeli fiyat seçeneklerini tek bir anlaşılır özet halinde size sunalım.",
  },
  {
    num: "03",
    icon: ShieldAlert,
    image: ASSETS.processStep3,
    imageAlt: "Gece aydınlatılmış yolda 7/24 hasar ve yol yardım güvencesi",
    title: "Anında Poliçe & 7/24 Hasar Güvencesi",
    desc: "Onayınızla poliçeniz anında düzenlenir ve dijital olarak iletilir. Yıl boyunca vade takibi, çekici ve hasar yönetiminde yanınızdayız.",
  },
];

export function ProcessTimeline() {
  return (
    <section
      aria-labelledby="process-heading"
      className="relative overflow-hidden bg-[#090612] py-20 text-white sm:py-24 lg:py-28"
    >
      {/* Ambient radial lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-500/40 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-80 w-[640px] -translate-x-1/2 rounded-full bg-violet-700/18 blur-[120px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-block text-xs font-bold tracking-[0.16em] text-violet-300 uppercase">
            Zahmetsiz Süreç Mimarisi
          </span>
          <h2
            id="process-heading"
            className="mt-3 text-3xl font-extrabold tracking-[-0.02em] text-white sm:text-4xl lg:text-[44px] lg:leading-[1.12]"
          >
            Üç Net Adımda{" "}
            <span className="font-serif-editorial font-normal italic text-violet-300">
              Tam Güvenceye
            </span>{" "}
            Geçin.
          </h2>
        </div>

        {/* 3-Step Visual Editorial Cards */}
        <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.article
                key={step.num}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.5, delay: index * 0.08 }}
                className="group relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#120B22]/90 shadow-[0_20px_50px_rgba(0,0,0,0.45)] backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-violet-400/40"
              >
                {/* Cinematic Photographic Top Stage */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0D081A]">
                  <img
                    src={step.image}
                    alt={step.imageAlt}
                    width={1120}
                    height={625}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  {/* Seamless bottom dissolve into card body */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#120B22] via-[#120B22]/30 to-[#090612]/25"
                  />

                  {/* Top overlay badges */}
                  <div className="absolute inset-x-5 top-5 flex items-center justify-between">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/20 bg-[#090612]/65 text-violet-300 shadow-lg backdrop-blur-md">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="font-serif-editorial rounded-full border border-white/15 bg-[#090612]/60 px-3.5 py-0.5 text-2xl italic leading-tight text-violet-200 backdrop-blur-md">
                      {step.num}
                    </span>
                  </div>
                </div>

                {/* Card Copy Body */}
                <div className="flex flex-1 flex-col justify-between p-7 pt-4">
                  <div>
                    <h3 className="text-xl font-bold tracking-tight text-white">{step.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-300">{step.desc}</p>
                  </div>

                  <div className="mt-7 flex items-center justify-between">
                    <div className="h-0.5 w-16 rounded-full bg-gradient-to-r from-violet-500 to-transparent transition-all duration-300 group-hover:w-24" />
                    <span className="text-[11px] font-semibold tracking-wider text-violet-300/70 uppercase">
                      Adım {step.num}
                    </span>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* 7/24 Emergency Claim Banner with subtle atmospheric backdrop */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          className="relative mt-12 flex flex-col items-start justify-between gap-6 overflow-hidden rounded-3xl border border-violet-400/25 bg-gradient-to-r from-[#190E33] via-[#140B29] to-[#1A1030] p-7 sm:p-9 lg:flex-row lg:items-center"
        >
          <img
            src={ASSETS.processStep3}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-18 mix-blend-luminosity"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#140B29]/95 via-[#140B29]/82 to-[#140B29]/70"
          />

          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-rose-400/30 bg-rose-500/15 px-3 py-1 text-xs font-bold text-rose-200">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
              7/24 Acil Hasar &amp; Yol Yardım
            </span>
            <h3 className="mt-3 text-2xl font-extrabold text-white">
              Kaza veya Hasar Anında Yalnız Değilsiniz.
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Kırşehir içi ya da şehirler arası yolculukta çekici, kaza tespit tutanağı yönlendirmesi
              ve hasar dosya takibi için günün her saati doğrudan bize ulaşabilirsiniz.
            </p>
          </div>

          <div className="relative z-10 flex flex-wrap items-center gap-3">
            <a
              href={BRAND.phoneHref}
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-bold text-[#120D1F] shadow-lg transition-colors hover:bg-violet-100"
            >
              <PhoneCall className="h-4 w-4 text-violet-700" aria-hidden="true" />
              <span>{BRAND.phoneDisplay}</span>
            </a>
            <Link
              to="/hasar-destek"
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/20 bg-white/8 px-5 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/15"
            >
              <span>Hasar Rehberi</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
