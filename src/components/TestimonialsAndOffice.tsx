import { motion } from "framer-motion";
import { Clock, MapPin, Navigation, PhoneCall, Quote, Star } from "lucide-react";
import { BRAND, TESTIMONIALS } from "../config/brand";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { InstagramIcon } from "./InstagramIcon";

export function TestimonialsAndOffice() {
  return (
    <section
      aria-labelledby="testimonials-heading"
      className="relative bg-[#FAF9FC] py-20 text-[#120D1F] sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Testimonials Header */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="inline-block text-xs font-bold tracking-[0.16em] text-violet-700 uppercase">
              Kırşehir&apos;den Gerçek Güven
            </span>
            <h2
              id="testimonials-heading"
              className="mt-3 text-3xl font-extrabold tracking-[-0.02em] text-[#120D1F] sm:text-4xl"
            >
              Müşterilerimizin{" "}
              <span className="font-serif-editorial font-normal italic text-violet-700">
                Deneyimleri
              </span>
            </h2>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-[#120D1F] shadow-2xs">
            <div className="flex items-center text-amber-500" aria-hidden="true">
              <Star className="h-4 w-4 fill-current" />
              <Star className="h-4 w-4 fill-current" />
              <Star className="h-4 w-4 fill-current" />
              <Star className="h-4 w-4 fill-current" />
              <Star className="h-4 w-4 fill-current" />
            </div>
            <span>4.9 / 5 Müşteri Memnuniyeti</span>
          </div>
        </div>

        {/* Testimonials Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((item, idx) => (
            <motion.figure
              key={item.name}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-7 shadow-[0_12px_36px_rgba(18,13,31,0.04)]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <Quote className="h-7 w-7 text-violet-300" aria-hidden="true" />
                  <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                    {item.branch}
                  </span>
                </div>
                <blockquote className="mt-5 text-[15px] leading-relaxed text-slate-700">
                  “{item.quote}”
                </blockquote>
              </div>
              <figcaption className="mt-6 border-t border-slate-100 pt-4">
                <p className="text-sm font-bold text-[#120D1F]">{item.name}</p>
                <p className="text-xs text-slate-500">{item.role}</p>
              </figcaption>
            </motion.figure>
          ))}
        </div>

        {/* Kırşehir Merkez Office Spotlight Card */}
        <div className="mt-14 overflow-hidden rounded-3xl border border-violet-900/15 bg-[#120B22] text-white shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="p-8 sm:p-10 lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/15 px-3.5 py-1 text-xs font-bold tracking-wider text-violet-200 uppercase">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                Kırşehir Merkez Ofisimiz
              </span>
              <h3 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">
                Yüz Yüze Görüşmek İçin Çayımız Her Zaman Hazır.
              </h3>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300">
                Dijital hızımızı Kırşehir&apos;in samimi komşuluk güveniyle birleştiriyoruz.
                Poliçelerinizi birlikte incelemek için Medrese Mahallesi Atatürk Caddesi&apos;ndeki merkez
                ofisimize bekleriz.
              </p>

              <dl className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <dt className="flex items-center gap-2 text-xs font-bold tracking-wider text-violet-300 uppercase">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                    Açık Adres
                  </dt>
                  <dd className="mt-2 text-sm leading-relaxed text-slate-200">
                    {BRAND.addressFull}
                  </dd>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <dt className="flex items-center gap-2 text-xs font-bold tracking-wider text-violet-300 uppercase">
                    <Clock className="h-4 w-4" aria-hidden="true" />
                    Çalışma Saatleri
                  </dt>
                  <dd className="mt-2 space-y-1 text-sm text-slate-200">
                    <p>{BRAND.hours.weekdays}</p>
                    <p>{BRAND.hours.saturday}</p>
                    <p className="text-slate-400">{BRAND.hours.sunday}</p>
                    <p className="font-semibold text-violet-300">{BRAND.hours.emergency}</p>
                  </dd>
                </div>
              </dl>
            </div>

            <div className="relative flex flex-col justify-between border-t border-white/10 bg-gradient-to-br from-violet-900/40 via-[#170D2E] to-[#0E081C] p-8 sm:p-10 lg:col-span-5 lg:border-l lg:border-t-0">
              <div>
                <p className="text-xs font-bold tracking-[0.14em] text-violet-300 uppercase">
                  Doğrudan İletişim Kanalları
                </p>
                <a
                  href={BRAND.phoneHref}
                  className="mt-3 block text-3xl font-extrabold tracking-tight text-white transition-colors hover:text-violet-300"
                >
                  {BRAND.phoneDisplay}
                </a>
                <p className="mt-1 text-sm text-slate-300">{BRAND.email}</p>
                <a
                  href={BRAND.instagramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-2 rounded-full border border-pink-400/30 bg-pink-500/12 px-3.5 py-1.5 text-xs font-semibold text-pink-200 transition-colors hover:bg-pink-500/20"
                >
                  <InstagramIcon className="h-3.5 w-3.5 text-pink-300" />
                  <span>{BRAND.instagramHandle}</span>
                </a>
              </div>

              <div className="mt-8 flex flex-col gap-3">
                <a
                  href={BRAND.mapsHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-[#120D1F] transition-colors hover:bg-violet-100"
                >
                  <Navigation className="h-4 w-4 text-violet-700" aria-hidden="true" />
                  <span>Google Haritalar&apos;da Yol Tarifi Al</span>
                </a>
                <div className="grid grid-cols-2 gap-3">
                  <a
                    href={BRAND.phoneHref}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/8 px-4 text-sm font-semibold text-white transition-colors hover:bg-white/15"
                  >
                    <PhoneCall className="h-4 w-4 text-violet-300" aria-hidden="true" />
                    <span>Hemen Ara</span>
                  </a>
                  <a
                    href={BRAND.whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 text-sm font-bold text-white transition-colors hover:bg-[#20BD5A]"
                  >
                    <WhatsAppIcon className="h-5 w-5" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
