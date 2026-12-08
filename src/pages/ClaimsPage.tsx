import { AlertTriangle, Camera, FileText, PhoneCall, ShieldAlert, Truck } from "lucide-react";
import { ASSETS, BRAND } from "../config/brand";
import { ClosingCta } from "../components/ClosingCta";
import { WhatsAppIcon } from "../components/WhatsAppIcon";

const CLAIM_STEPS = [
  {
    icon: ShieldAlert,
    title: "1. Önce Can Güvenliği & Emniyet",
    desc: "Aracı güvenli alana alın, dörtlü ikazları yakın ve reflektör yerleştirin. Yaralanmalı bir durum varsa derhal 112 Acil'i arayın.",
  },
  {
    icon: Camera,
    title: "2. Araçları Hareket Ettirmeden Fotoğraflayın",
    desc: "Kaza yerini, plakaları ve hasar bölgelerini farklı açılardan net biçimde fotoğraflayın. Bu görseller dosya onay sürecini hızlandırır.",
  },
  {
    icon: FileText,
    title: "3. Kaza Tespit Tutanağı & Evraklar",
    desc: "Maddi hasarlı kazalarda her iki tarafın ehliyet, ruhsat ve trafik poliçesi fotoğraflarıyla birlikte Kaza Tespit Tutanağı doldurun.",
  },
  {
    icon: Truck,
    title: "4. Bizi Arayın — Çekici & Dosyayı Yönetelim",
    desc: "0505 517 11 30 üzerinden acentenize ulaşın; çekici, ikame araç, anlaşmalı servis ve eksper sürecini baştan sona takip edelim.",
  },
];

export function ClaimsPage() {
  return (
    <div className="bg-[#090612] text-white">
      {/* Dark Hero Header with Cinematic Night-Road Backdrop */}
      <section className="relative overflow-hidden pb-24 pt-36 sm:pt-40">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
          <img
            src={ASSETS.processStep3}
            alt=""
            width={1120}
            height={625}
            fetchPriority="high"
            decoding="sync"
            className="h-full w-full object-cover object-[50%_58%] opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#090612]/88 via-[#090612]/55 to-[#090612]/95" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_65%_55%_at_50%_20%,rgba(225,29,72,0.24),transparent_72%)]" />
          <div className="architectural-grid absolute inset-0 opacity-45" />
        </div>

        <div className="relative z-10 mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-rose-400/35 bg-rose-500/15 px-4 py-1.5 text-xs font-bold tracking-[0.14em] text-rose-200 uppercase">
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            7/24 Acil Hasar &amp; Yol Yardım
          </span>

          <h1 className="mt-6 text-4xl font-extrabold tracking-[-0.03em] sm:text-6xl">
            Hasar Anında{" "}
            <span className="font-serif-editorial font-normal italic text-violet-300">
              Tek Telefonla
            </span>{" "}
            Yanınızdayız.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Kırşehir içinde veya şehirler arası yolda kaza, arıza, cam kırılması ya da konut hasarı
            yaşadığınızda bekleme hatlarında vakit kaybetmeyin. Doğrudan Hilal Kaya Sigorta
            danışmanınıza ulaşın.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <a
              href={BRAND.phoneHref}
              className="inline-flex min-h-13 items-center gap-2.5 rounded-full bg-white px-7 text-base font-extrabold text-[#120D1F] shadow-xl transition-colors hover:bg-violet-100"
            >
              <PhoneCall className="h-5 w-5 text-violet-700" aria-hidden="true" />
              <span>Acil Ara: {BRAND.phoneDisplay}</span>
            </a>
            <a
              href={BRAND.whatsappClaimHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-13 items-center gap-2.5 rounded-full bg-[#25D366] px-7 text-base font-bold text-white transition-colors hover:bg-[#20BD5A]"
            >
              <WhatsAppIcon className="h-5 w-5" />
              <span>WhatsApp&apos;tan Konum &amp; Fotoğraf Gönder</span>
            </a>
          </div>
        </div>
      </section>

      {/* Step-by-step guide */}
      <section className="bg-[#FAF9FC] py-20 text-[#120D1F]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold tracking-[0.16em] text-violet-700 uppercase">
              Adım Adım Hasar Rehberi
            </span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Kaza veya Hasar Durumunda Ne Yapmalısınız?
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {CLAIM_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-3xl border border-slate-200/90 bg-white p-7 shadow-2xs"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 text-xl font-bold text-[#120D1F]">{item.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <ClosingCta />
    </div>
  );
}
