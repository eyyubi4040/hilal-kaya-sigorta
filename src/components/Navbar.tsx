import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, PhoneCall, X, ArrowUpRight } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { BRAND } from "../config/brand";
import { BrandLogo } from "./BrandLogo";

const NAV_LINKS = [
  { label: "Ana Sayfa", to: "/" },
  { label: "Hizmetler", to: "/hizmetler" },
  { label: "Hasar Destek", to: "/hasar-destek" },
  { label: "Hakkımızda", to: "/hakkimizda" },
  { label: "İletişim", to: "/iletisim" },
];

export function Navbar() {
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isDarkHeroRoute = pathname === "/" || pathname === "/hasar-destek";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const useDarkSurface = isDarkHeroRoute || scrolled;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[#090612]/88 backdrop-blur-xl border-b border-white/10 py-3 shadow-[0_12px_40px_rgba(0,0,0,0.35)]"
          : isDarkHeroRoute
          ? "bg-gradient-to-b from-[#090612]/80 via-[#090612]/35 to-transparent py-5"
          : "bg-[#FAF9FC]/90 backdrop-blur-xl border-b border-slate-200/80 py-4"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={() => {
            if (pathname === "/") {
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }}
          className="group cursor-pointer rounded-xl focus-visible:outline-violet-500"
          aria-label="Hilal Kaya Sigorta Ana Sayfa"
        >
          <BrandLogo variant={useDarkSurface ? "dark" : "light"} size="sm" />
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Ana menü" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => {
                  if (pathname === item.to) {
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }
                }}
                aria-current={active ? "page" : undefined}
                className={`relative cursor-pointer rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  useDarkSurface
                    ? active
                      ? "text-white bg-white/10"
                      : "text-white/75 hover:text-white hover:bg-white/6"
                    : active
                    ? "text-[#120D1F] bg-violet-100/80"
                    : "text-slate-600 hover:text-[#120D1F] hover:bg-slate-100"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right actions */}
        <div className="hidden items-center gap-3 lg:flex">
          <a
            href={BRAND.phoneHref}
            className={`inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors ${
              useDarkSurface
                ? "text-white/85 hover:text-white hover:bg-white/10"
                : "text-slate-700 hover:text-[#120D1F] hover:bg-slate-100"
            }`}
          >
            <PhoneCall className="h-4 w-4 text-violet-400" aria-hidden="true" />
            <span>{BRAND.phoneDisplay}</span>
          </a>

          <motion.div
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
          >
            <Link
              to="/teklif-al"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-purple-600 px-5 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(124,58,237,0.38)] transition-all hover:from-violet-500 hover:to-purple-500 hover:shadow-[0_12px_30px_rgba(124,58,237,0.5)]"
            >
              <span>Ücretsiz Teklif Al</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </motion.div>
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileOpen ? "Menüyü kapat" : "Menüyü aç"}
          className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border transition-colors lg:hidden ${
            useDarkSurface
              ? "border-white/15 bg-white/5 text-white hover:bg-white/10"
              : "border-slate-200 bg-white text-[#120D1F] hover:bg-slate-50"
          }`}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-drawer"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="border-t border-white/10 bg-[#0D081A]/98 px-4 pb-8 pt-6 backdrop-blur-2xl lg:hidden"
          >
            <nav aria-label="Mobil menü" className="flex flex-col gap-2">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => {
                    setMobileOpen(false);
                    if (pathname === item.to) {
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }
                  }}
                  aria-current={pathname === item.to ? "page" : undefined}
                  className={`flex min-h-12 items-center rounded-xl px-4 text-base font-semibold ${
                    pathname === item.to
                      ? "bg-violet-600/20 text-white"
                      : "text-white/80 hover:bg-white/5"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="mt-6 flex flex-col gap-3 border-t border-white/10 pt-6">
              <Link
                to="/teklif-al"
                className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-5 text-base font-semibold text-white shadow-lg"
              >
                <span>Ücretsiz Teklif Al</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href={BRAND.phoneHref}
                className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 text-base font-semibold text-white"
              >
                <PhoneCall className="h-4 w-4 text-violet-400" aria-hidden="true" />
                <span>{BRAND.phoneDisplay}</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
