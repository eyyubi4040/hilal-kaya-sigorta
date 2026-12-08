import { Link, useLocation } from "react-router-dom";
import { Lock, Mail, MapPin, PhoneCall } from "lucide-react";
import { ASSETS, BRAND, INSURANCE_BRANCHES } from "../config/brand";
import { BrandLogo } from "./BrandLogo";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { InstagramIcon } from "./InstagramIcon";

export function Footer() {
  const year = new Date().getFullYear();
  const { pathname } = useLocation();

  return (
    <footer className="border-t border-white/10 bg-[#07040E] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand col */}
          <div className="lg:col-span-4">
            <Link
              to="/"
              onClick={() => {
                if (pathname === "/") {
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }
              }}
              aria-label="Hilal Kaya Sigorta Ana Sayfa"
              className="inline-block cursor-pointer"
            >
              <BrandLogo variant="dark" size="md" />
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-slate-400">
              Kırşehir merkezli yetkili sigorta aracılık acentesi olarak 25&apos;ten fazla lider
              sigorta şirketinin ürünlerini şeffaf biçimde karşılaştırır, hasar anında 7/24
              yanınızda oluruz.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <a
                href={BRAND.whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#25D366]/35 bg-[#25D366]/12 px-4 text-xs font-semibold text-[#4ADE80] transition-colors hover:bg-[#25D366]/22"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>WhatsApp</span>
              </a>
              <a
                href={BRAND.instagramHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-fuchsia-400/35 bg-gradient-to-r from-fuchsia-500/15 via-pink-500/15 to-amber-500/15 px-4 text-xs font-semibold text-pink-200 transition-colors hover:from-fuchsia-500/25 hover:to-amber-500/25"
              >
                <InstagramIcon className="h-4 w-4 text-pink-300" />
                <span>Instagram</span>
              </a>
              <a
                href={BRAND.phoneHref}
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/12 bg-white/5 px-4 text-xs font-semibold text-white transition-colors hover:bg-white/10"
              >
                <PhoneCall className="h-4 w-4 text-violet-400" aria-hidden="true" />
                <span>Ara</span>
              </a>
            </div>
          </div>

          {/* Branches col */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold tracking-[0.14em] text-white uppercase">
              Sigorta Branşları
            </h3>
            <ul className="mt-5 space-y-3 text-sm">
              {INSURANCE_BRANCHES.map((branch) => (
                <li key={branch.id}>
                  <Link
                    to={`/teklif-al?brans=${branch.slug}`}
                    className="text-slate-400 transition-colors hover:text-violet-300"
                  >
                    {branch.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick links col */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold tracking-[0.14em] text-white uppercase">
              Kurumsal
            </h3>
            <ul className="mt-5 space-y-3 text-sm">
              <li>
                <Link
                  to="/"
                  onClick={() => {
                    if (pathname === "/") {
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }
                  }}
                  className="text-slate-400 transition-colors hover:text-violet-300"
                >
                  Ana Sayfa
                </Link>
              </li>
              <li>
                <Link to="/hizmetler" className="text-slate-400 transition-colors hover:text-violet-300">
                  Tüm Hizmetler
                </Link>
              </li>
              <li>
                <Link to="/teklif-al" className="text-slate-400 transition-colors hover:text-violet-300">
                  Hızlı Teklif Al
                </Link>
              </li>
              <li>
                <Link to="/hasar-destek" className="text-slate-400 transition-colors hover:text-violet-300">
                  7/24 Hasar Destek
                </Link>
              </li>
              <li>
                <Link to="/hakkimizda" className="text-slate-400 transition-colors hover:text-violet-300">
                  Hakkımızda
                </Link>
              </li>
              <li>
                <Link to="/iletisim" className="text-slate-400 transition-colors hover:text-violet-300">
                  İletişim &amp; Ofis
                </Link>
              </li>
              <li>
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 text-violet-300/90 transition-colors hover:text-white"
                >
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Yönetici Paneli</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact col */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold tracking-[0.14em] text-white uppercase">
              Kırşehir Merkez Ofis
            </h3>
            <ul className="mt-5 space-y-4 text-sm text-slate-400">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" aria-hidden="true" />
                <a
                  href={BRAND.mapsHref}
                  target="_blank"
                  rel="noreferrer"
                  className="leading-relaxed hover:text-white"
                >
                  {BRAND.addressFull}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <PhoneCall className="h-4 w-4 shrink-0 text-violet-400" aria-hidden="true" />
                <a href={BRAND.phoneHref} className="font-semibold text-white hover:text-violet-300">
                  {BRAND.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-violet-400" aria-hidden="true" />
                <a href={`mailto:${BRAND.email}`} className="hover:text-white">
                  {BRAND.email}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <InstagramIcon className="h-4 w-4 shrink-0 text-pink-400" />
                <a
                  href={BRAND.instagramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  {BRAND.instagramHandle}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-5 border-t border-white/10 pt-8 text-xs text-slate-400 md:flex-row md:pr-44">
          <div className="text-center md:text-left">
            <p>
              © {year} {BRAND.legalName}. Tüm hakları saklıdır.
            </p>
            <p className="mt-1 text-slate-500">
              TOBB &amp; SEDDK Yetkili Sigorta Aracılık Hizmetleri • Kırşehir / Türkiye
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/admin"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3.5 text-xs font-semibold text-slate-300 transition-colors hover:border-violet-400/50 hover:bg-violet-500/15 hover:text-white"
            >
              <Lock className="h-3.5 w-3.5 text-violet-400" aria-hidden="true" />
              <span>Yönetici Paneli</span>
            </Link>

            <div className="flex shrink-0 items-center gap-2.5 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 text-white/75 backdrop-blur-sm transition-colors hover:border-white/25 hover:bg-white/[0.07]">
              <span className="font-medium text-slate-400">Tasarım:</span>
              <a
                href="https://kirsehirwebdesign.com"
                target="_blank"
                rel="noopener noreferrer"
                title="Kırşehir Web Design — Web Tasarım & Dijital Çözümler"
                className="inline-flex items-center transition-transform hover:scale-105"
              >
                <img
                  src={ASSETS.agencyLogo}
                  alt="Kırşehir Web Design"
                  width={135}
                  height={28}
                  loading="lazy"
                  decoding="async"
                  className="h-6 w-auto object-contain brightness-125 drop-shadow sm:h-7"
                />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
