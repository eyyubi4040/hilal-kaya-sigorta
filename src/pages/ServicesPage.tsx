import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, Check, ShieldCheck } from "lucide-react";
import { INSURANCE_BRANCHES, PARTNER_INSURERS } from "../config/brand";
import { ClosingCta } from "../components/ClosingCta";

const FILTERS = [
  { id: "all", label: "Tüm Branşlar" },
  { id: "bireysel", label: "Bireysel & Aile" },
  { id: "ticari", label: "Ticari & KOBİ" },
  { id: "tarim", label: "Tarım & TARSİM" },
] as const;

export function ServicesPage() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");

  const visibleBranches =
    filter === "all"
      ? INSURANCE_BRANCHES
      : INSURANCE_BRANCHES.filter((b) => b.category === filter);

  return (
    <div className="bg-[#FAF9FC] pt-28 text-[#120D1F]">
      {/* Page Header */}
      <section className="mx-auto max-w-7xl px-4 pb-12 pt-8 sm:px-6 lg:px-8">
        <span className="inline-block text-xs font-bold tracking-[0.16em] text-violet-700 uppercase">
          Sigorta Hizmetlerimiz
        </span>
        <h1 className="mt-3 max-w-3xl text-4xl font-extrabold tracking-[-0.03em] text-[#120D1F] sm:text-5xl">
          Kırşehir ve Tüm Türkiye İçin{" "}
          <span className="font-serif-editorial font-normal italic text-violet-700">
            Eksiksiz Güvence
          </span>{" "}
          Portföyü.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
          Her branşta 25&apos;ten fazla anlaşmalı sigorta şirketinin teminatlarını sizin adınıza
          kıyaslıyor, eksik sigorta ve sürpriz muafiyet risklerini ortadan kaldırıyoruz.
        </p>

        {/* Category filter tabs */}
        <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Branş filtreleri">
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={filter === item.id}
              onClick={() => setFilter(item.id)}
              className={`min-h-11 rounded-full px-5 text-sm font-semibold transition-all ${
                filter === item.id
                  ? "bg-[#120D1F] text-white shadow-md"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-violet-300 hover:text-[#120D1F]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>

      {/* Detailed Branch Cards */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="space-y-8">
          {visibleBranches.map((branch, idx) => (
            <motion.article
              key={branch.id}
              id={branch.slug}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.45 }}
              className="grid grid-cols-1 overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_14px_40px_rgba(18,13,31,0.04)] lg:grid-cols-12"
            >
              <div
                className={`relative min-h-[280px] lg:col-span-5 ${
                  idx % 2 === 1 ? "lg:order-2" : ""
                }`}
              >
                <img
                  src={branch.image}
                  alt={branch.title}
                  width={896}
                  height={1200}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090612]/70 via-transparent to-transparent" />
                <span className="absolute left-5 top-5 rounded-full border border-white/25 bg-[#090612]/60 px-3.5 py-1 text-xs font-bold text-white backdrop-blur-md">
                  {branch.code} • {branch.badge}
                </span>
              </div>

              <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-7">
                <div>
                  <h2 className="text-2xl font-extrabold tracking-tight text-[#120D1F] sm:text-3xl">
                    {branch.title}
                  </h2>
                  <p className="mt-3 text-base leading-relaxed text-slate-600">
                    {branch.description}
                  </p>

                  <ul className="mt-6 space-y-3">
                    {branch.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-3 text-sm font-medium text-slate-700">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-violet-100 text-violet-700">
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-6">
                  <Link
                    to={`/teklif-al?brans=${branch.slug}`}
                    className="inline-flex min-h-12 items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-purple-600 px-6 text-sm font-bold text-white shadow-md shadow-violet-600/25 transition-all hover:brightness-110"
                  >
                    <span>{branch.ctaLabel}</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                    <ShieldCheck className="h-4 w-4 text-violet-600" aria-hidden="true" />
                    25+ şirketten karşılaştırmalı
                  </span>
                </div>
              </div>
            </motion.article>
          ))}
        </div>

        {/* Partner insurers summary */}
        <div className="mt-16 rounded-3xl border border-slate-200/90 bg-white p-8">
          <p className="text-xs font-bold tracking-[0.16em] text-violet-700 uppercase">
            Çözüm Ortağı Sigorta Şirketleri
          </p>
          <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {PARTNER_INSURERS.map((p) => (
              <div
                key={p.name}
                title={p.name}
                className="flex h-20 items-center justify-center rounded-2xl border border-slate-200/90 bg-white px-5 py-3 shadow-2xs transition-all hover:border-violet-300 hover:shadow-sm"
              >
                <img
                  src={p.logo}
                  alt={`${p.name} logosu`}
                  loading="lazy"
                  decoding="async"
                  className={`w-auto object-contain ${p.sizeClass ?? "h-10 max-w-[140px]"}`}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      <ClosingCta />
    </div>
  );
}
