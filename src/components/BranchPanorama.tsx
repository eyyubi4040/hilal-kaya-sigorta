import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, Check } from "lucide-react";
import { INSURANCE_BRANCHES } from "../config/brand";

export function BranchPanorama() {
  const [activeId, setActiveId] = useState<string>(INSURANCE_BRANCHES[0].id);

  return (
    <section
      aria-labelledby="branches-heading"
      className="relative bg-[#FAF9FC] py-20 text-[#120D1F] sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Editorial section header */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="inline-block text-xs font-bold tracking-[0.16em] text-violet-700 uppercase">
              Kapsamlı Sigorta Mimarisi
            </span>
            <h2
              id="branches-heading"
              className="mt-3 text-3xl font-extrabold tracking-[-0.02em] text-[#120D1F] sm:text-4xl lg:text-[44px] lg:leading-[1.12]"
            >
              Hayatınızın Her Alanı İçin{" "}
              <span className="font-serif-editorial font-normal italic text-violet-700">
                Özel Kurgulanmış
              </span>{" "}
              Koruma.
            </h2>
          </div>

          <Link
            to="/hizmetler"
            className="inline-flex min-h-11 shrink-0 items-center gap-2 self-start rounded-full border border-slate-300/90 bg-white px-5 text-sm font-semibold text-[#120D1F] shadow-xs transition-all hover:border-violet-400 hover:text-violet-700 md:self-end"
          >
            <span>Tüm Branşları Gör</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Desktop Interactive Expanding Panorama Gallery */}
        <div className="mt-12 hidden h-[560px] gap-3 lg:flex">
          {INSURANCE_BRANCHES.map((branch) => {
            const isActive = branch.id === activeId;
            return (
              <motion.article
                key={branch.id}
                layout
                onMouseEnter={() => setActiveId(branch.id)}
                onClick={() => setActiveId(branch.id)}
                transition={{ type: "spring", stiffness: 210, damping: 28 }}
                className={`group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-3xl border border-slate-900/10 bg-[#120D1F] ${
                  isActive ? "flex-[3.4]" : "flex-[1]"
                }`}
              >
                {/* Background image */}
                <img
                  src={branch.image}
                  alt={branch.title}
                  width={896}
                  height={1200}
                  loading="lazy"
                  className={`absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out ${
                    isActive ? "scale-105 opacity-85" : "scale-100 opacity-55 group-hover:opacity-70"
                  }`}
                />

                {/* Cinematic gradient veil */}
                <div
                  className={`absolute inset-0 transition-opacity duration-500 ${
                    isActive
                      ? "bg-gradient-to-t from-[#090612]/96 via-[#090612]/55 to-[#090612]/25"
                      : "bg-gradient-to-t from-[#090612]/92 via-[#090612]/60 to-[#090612]/45"
                  }`}
                />

                {/* Top row: number & badge */}
                <div className="relative z-10 flex items-center justify-between p-6">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-xs font-bold tracking-wider text-white backdrop-blur-md">
                    {branch.code}
                  </span>
                  {isActive && (
                    <motion.span
                      initial={{ opacity: 0, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="rounded-full border border-violet-300/35 bg-violet-600/35 px-3.5 py-1 text-xs font-semibold text-violet-100 backdrop-blur-md"
                    >
                      {branch.badge}
                    </motion.span>
                  )}
                </div>

                {/* Bottom content */}
                <div className="relative z-10 p-6">
                  {isActive ? (
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <h3 className="text-2xl font-extrabold tracking-tight text-white xl:text-3xl">
                        {branch.title}
                      </h3>
                      <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-slate-200">
                        {branch.description}
                      </p>

                      <ul className="mt-5 space-y-2">
                        {branch.highlights.map((item) => (
                          <li key={item} className="flex items-center gap-2.5 text-sm text-violet-100">
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-violet-500/30 text-violet-200">
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-6 flex items-center gap-3">
                        <Link
                          to={`/teklif-al?brans=${branch.slug}`}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-[#120D1F] transition-all hover:bg-violet-100"
                        >
                          <span>{branch.ctaLabel}</span>
                          <ArrowUpRight className="h-4 w-4 text-violet-700" aria-hidden="true" />
                        </Link>
                        <Link
                          to={`/hizmetler#${branch.slug}`}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex min-h-11 items-center rounded-full border border-white/25 bg-white/10 px-4 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/20"
                        >
                          Teminat Detayı
                        </Link>
                      </div>
                    </motion.div>
                  ) : (
                    <div className="flex flex-col items-start">
                      <h3 className="text-lg font-bold tracking-tight text-white">
                        {branch.shortTitle}
                      </h3>
                      <span className="mt-1 text-xs font-medium text-violet-300">İncele →</span>
                    </div>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Mobile & Tablet Stacked Editorial Cards */}
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:hidden">
          {INSURANCE_BRANCHES.map((branch) => (
            <article
              key={branch.id}
              className="group relative flex min-h-[420px] flex-col justify-between overflow-hidden rounded-3xl bg-[#120D1F] p-6 text-white shadow-lg"
            >
              <img
                src={branch.image}
                alt={branch.title}
                width={896}
                height={1200}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover opacity-75"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#090612] via-[#090612]/65 to-[#090612]/25" />

              <div className="relative z-10 flex items-center justify-between">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-xs font-bold backdrop-blur-md">
                  {branch.code}
                </span>
                <span className="rounded-full border border-violet-300/35 bg-violet-600/35 px-3 py-1 text-xs font-semibold text-violet-100 backdrop-blur-md">
                  {branch.badge}
                </span>
              </div>

              <div className="relative z-10 mt-16">
                <h3 className="text-2xl font-extrabold tracking-tight">{branch.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-200">{branch.subtitle}</p>
                <div className="mt-5">
                  <Link
                    to={`/teklif-al?brans=${branch.slug}`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-[#120D1F]"
                  >
                    <span>{branch.ctaLabel}</span>
                    <ArrowUpRight className="h-4 w-4 text-violet-700" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
