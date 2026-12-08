import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, PhoneCall } from "lucide-react";
import { ASSETS, BRAND } from "../config/brand";

export function ClosingCta() {
  return (
    <section
      aria-label="Hızlı teklif çağrısı"
      className="relative overflow-hidden bg-[#090612] py-20 text-white sm:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_65%_at_50%_50%,rgba(124,58,237,0.28),transparent_72%)]"
      />
      <div className="architectural-grid pointer-events-none absolute inset-0 opacity-45" />

      <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <img
          src={ASSETS.logoMark}
          alt=""
          width={64}
          height={64}
          loading="lazy"
          aria-hidden="true"
          className="hks-emblem-spin mx-auto h-16 w-16 object-contain drop-shadow-[0_8px_28px_rgba(147,51,234,0.55)]"
        />

        <p className="mt-5 text-xs font-bold tracking-[0.18em] text-violet-300 uppercase">
          {BRAND.name} • {BRAND.city}
        </p>

        <h2 className="mt-3 text-balance text-3xl font-extrabold tracking-[-0.02em] text-white sm:text-5xl">
          Değer Verdiğiniz Her Şey İçin,{" "}
          <span className="font-serif-editorial font-normal italic text-violet-300">
            İşimiz Güvenliğiniz.
          </span>
        </h2>

        <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-300">
          Poliçenizi yenilemeden önce 25+ sigorta şirketinden hazırlayacağımız tarafsız fiyat ve
          teminat karşılaştırmasını mutlaka görün.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <motion.div
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
          >
            <Link
              to="/teklif-al"
              className="inline-flex min-h-13 items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-purple-600 px-8 text-base font-bold text-white shadow-[0_12px_36px_rgba(124,58,237,0.45)] transition-all hover:brightness-110"
            >
              <span>Ücretsiz Teklif Al</span>
              <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          </motion.div>

          <a
            href={BRAND.phoneHref}
            className="inline-flex min-h-13 items-center gap-2 rounded-full border border-white/18 bg-white/6 px-7 text-base font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/12"
          >
            <PhoneCall className="h-4 w-4 text-violet-300" aria-hidden="true" />
            <span>{BRAND.phoneDisplay}</span>
          </a>
        </div>
      </div>
    </section>
  );
}
