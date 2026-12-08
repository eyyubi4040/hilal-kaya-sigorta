import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BellRing,
  CheckCircle2,
  Headphones,
  Scale,
  ShieldCheck,
  Sprout,
} from "lucide-react";

const COMPARISON_DEMOS = {
  kasko: {
    label: "Kasko Örneği",
    subtitle: "Aynı araç için 25+ şirketten en güçlü 3 senaryoyu yan yana sunarız:",
    rows: [
      {
        tier: "Ekonomik Koruma",
        insurer: "Anlaşmalı Özel Servis",
        imm: "2.000.000 TL İMM",
        perks: "7 Gün İkame Araç • Çekici",
        highlight: false,
      },
      {
        tier: "Önerilen Denge",
        insurer: "Yetkili + Özel Servis",
        imm: "Limitsiz İMM + Orijinal Cam",
        perks: "15 Gün İkame • Hasarsızlık Korumalı",
        highlight: true,
      },
      {
        tier: "Tam Genişletilmiş",
        insurer: "Tüm Yetkili Servisler",
        imm: "Limitsiz İMM • Anahtar & Mini Onarım",
        perks: "Sınırsız Çekici • Eşya Teminatı",
        highlight: false,
      },
    ],
  },
  saglik: {
    label: "Tamamlayıcı Sağlık",
    subtitle: "SGK'lı bireyler ve aileler için anlaşmalı özel hastane teminat kıyaslaması:",
    rows: [
      {
        tier: "Yatarak Güvence",
        insurer: "Ameliyat & Yoğun Bakım",
        imm: "%100 Limitsiz Karşılanma",
        perks: "Oda + Refakatçi + Kemoterapi",
        highlight: false,
      },
      {
        tier: "Aile Tam Paket",
        insurer: "Yatarak + 10 Ayakta Muayene",
        imm: "Sadece 15 TL SGK Katkı Payı",
        perks: "MR, Tomografi, Tahlil, Fizik Tedavi",
        highlight: true,
      },
      {
        tier: "Doğum & VIP Paket",
        insurer: "Geniş Hastane Ağı",
        imm: "Doğum + Check-Up + Diş Bakımı",
        perks: "Ömür Boyu Yenileme Garantisi Seçeneği",
        highlight: false,
      },
    ],
  },
  konut: {
    label: "Konut & DASK",
    subtitle: "Yalnızca zorunlu deprem değil, evin tüm yaşam risklerine karşı şeffaf yapı:",
    rows: [
      {
        tier: "Zorunlu DASK",
        insurer: "Resmi Deprem Teminatı",
        imm: "Bina m² Güncel Tarifesi",
        perks: "5 Dakikada Poliçe & Tapu Uyumlu",
        highlight: false,
      },
      {
        tier: "Tam Ev Güvencesi",
        insurer: "Bina + Eşya + Deprem Farkı",
        imm: "Yangın, Sel, Dahili Su, Hırsızlık",
        perks: "Ücretsiz Kombi Bakımı & Çilingir",
        highlight: true,
      },
      {
        tier: "Kiracı & Eşya Özel",
        insurer: "Komşu Mali Sorumluluk Dahil",
        imm: "Elektronik Cihaz & Cam Kırılması",
        perks: "Aylık Uygun Taksit Planı",
        highlight: false,
      },
    ],
  },
} as const;

type DemoKey = keyof typeof COMPARISON_DEMOS;

export function ComparisonBento() {
  const [activeDemo, setActiveDemo] = useState<DemoKey>("kasko");
  const currentDemo = COMPARISON_DEMOS[activeDemo];

  return (
    <section
      aria-labelledby="why-us-heading"
      className="relative border-t border-slate-200/80 bg-white py-20 text-[#120D1F] sm:py-24 lg:py-28"
    >
      <div className="architectural-grid-light pointer-events-none absolute inset-0 opacity-70" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="inline-block text-xs font-bold tracking-[0.16em] text-violet-700 uppercase">
            Neden Hilal Kaya Sigorta?
          </span>
          <h2
            id="why-us-heading"
            className="mt-3 text-3xl font-extrabold tracking-[-0.02em] text-[#120D1F] sm:text-4xl lg:text-[44px] lg:leading-[1.12]"
          >
            Küçük Yazılar Yok.{" "}
            <span className="font-serif-editorial font-normal italic text-violet-700">
              Şeffaf Karşılaştırma
            </span>{" "}
            ve Gerçek Muhatap Var.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
            Sigorta poliçesi satın alınırken değil, hasar anında değerini gösterir. Biz sizin adınıza
            tüm şirketlerin ince detaylarını ayıklıyor, bütçenize en güçlü teminatı kuruyoruz.
          </p>
        </div>

        {/* Asymmetric Editorial Bento Grid */}
        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Primary Wide Interactive Comparison Matrix Card (7 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5 }}
            className="flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-[#FAF9FC] p-6 shadow-[0_16px_50px_rgba(18,13,31,0.05)] sm:p-8 lg:col-span-7"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-600 text-white shadow-md shadow-violet-600/25">
                    <Scale className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-xl font-bold text-[#120D1F]">
                      Tarafsız Çoklu Şirket Kıyaslaması
                    </h3>
                    <p className="text-xs font-medium text-slate-500">
                      Tek şirket dayatması yok — 25+ şirket tek tabloda
                    </p>
                  </div>
                </div>

                {/* Interactive Switcher */}
                <div className="inline-flex rounded-full border border-slate-200 bg-white p-1">
                  {(Object.keys(COMPARISON_DEMOS) as DemoKey[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setActiveDemo(key)}
                      className={`min-h-9 rounded-full px-3.5 text-xs font-semibold transition-all ${
                        activeDemo === key
                          ? "bg-[#120D1F] text-white shadow-xs"
                          : "text-slate-600 hover:text-[#120D1F]"
                      }`}
                    >
                      {COMPARISON_DEMOS[key].label}
                    </button>
                  ))}
                </div>
              </div>

              <p className="mt-5 text-sm text-slate-600">{currentDemo.subtitle}</p>

              {/* Live Comparison Preview Rows */}
              <div className="mt-5 space-y-3">
                {currentDemo.rows.map((row) => (
                  <div
                    key={row.tier}
                    className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 transition-all sm:flex-row sm:items-center ${
                      row.highlight
                        ? "border-violet-400/60 bg-gradient-to-r from-violet-50 to-purple-50/70 shadow-sm"
                        : "border-slate-200/80 bg-white"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[#120D1F]">{row.tier}</span>
                        {row.highlight && (
                          <span className="rounded-full bg-violet-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                            En İyi Denge
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs font-medium text-slate-600">{row.insurer}</p>
                    </div>
                    <div className="sm:text-right">
                      <p className="text-sm font-bold text-violet-800">{row.imm}</p>
                      <p className="mt-0.5 text-xs text-slate-500">{row.perks}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-slate-200/80 pt-5">
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                Tüm muafiyetler imza öncesi açıkça anlatılır
              </span>
              <Link
                to="/teklif-al"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-violet-700 hover:text-violet-900"
              >
                <span>Kendi Tabloyu İste</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>

          {/* Right Vertical Stack (5 cols) */}
          <div className="flex flex-col gap-6 lg:col-span-5">
            {/* Dark Obsidian Advocacy Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="relative overflow-hidden rounded-3xl bg-[#120B22] p-7 text-white shadow-xl"
            >
              <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-violet-600/30 blur-3xl" />
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-violet-300">
                <Headphones className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-xl font-bold">Çağrı Merkezi Değil, Birebir Temsilciniz</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                Kaza veya hasar anında dakikalarca tuşlama yapmak zorunda kalmazsınız. Kırşehir
                ofisimize ve danışmanınıza tek telefonla ulaşır, dosya açılışından ödeme takibine
                kadar tüm süreci bize bırakırsınız.
              </p>
            </motion.div>

            {/* Split Bottom Mini Cards */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.5, delay: 0.14 }}
                className="rounded-3xl border border-slate-200/90 bg-[#FAF9FC] p-6"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                  <Sprout className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-bold text-[#120D1F]">
                  Kırşehir TARSİM &amp; Esnaf Uzmanlığı
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Bölge üreticileri için devlet destekli bitkisel ürün, hayvan hayat ve traktör
                  kaskolarında yerel saha tecrübesi.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="rounded-3xl border border-slate-200/90 bg-[#FAF9FC] p-6"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                  <BellRing className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-bold text-[#120D1F]">
                  Otomatik Vade &amp; İndirim Takibi
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Poliçe bitiş tarihinizi ve hasarsızlık basamağınızı sizin yerinize takip eder,
                  gecikme zammı yaşamadan yenilemenizi hazırlarız.
                </p>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Compliance strip */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-violet-200/70 bg-violet-50/60 px-6 py-4">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-5 w-5 shrink-0 text-violet-700" aria-hidden="true" />
            <p className="text-sm font-medium text-[#120D1F]">
              <strong>Hilal Kaya Sigorta Aracılık Hizmetleri</strong> — TOBB Levha Kayıtlı &amp;
              SEDDK Mevzuatına Tam Uyumlu Yetkili Sigorta Acentesi
            </p>
          </div>
          <Link
            to="/hakkimizda"
            className="text-sm font-bold text-violet-700 hover:text-violet-900"
          >
            Acentemizi Tanıyın →
          </Link>
        </div>
      </div>
    </section>
  );
}
