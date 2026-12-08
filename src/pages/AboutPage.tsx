import { Link } from "react-router-dom";
import { ArrowUpRight, Award, Handshake, MapPin, ShieldCheck, Users } from "lucide-react";
import { BRAND } from "../config/brand";
import { BrandLogo } from "../components/BrandLogo";
import { ClosingCta } from "../components/ClosingCta";

const VALUES = [
  {
    icon: ShieldCheck,
    title: "Bağımsız ve Şeffaf Danışmanlık",
    desc: "Hiçbir sigorta şirketinin satış kotasına bağlı kalmadan, sadece sizin risk profilinize ve bütçenize en doğru poliçeyi öneririz.",
  },
  {
    icon: Handshake,
    title: "Satış Sonrası Gerçek Sahip Çıkma",
    desc: "İlişkimiz poliçe kesildiği an bitmez; aksine o an başlar. Hasar, zeyilname, vade hatırlatma ve ikame araç süreçlerinde yanınızdayız.",
  },
  {
    icon: Users,
    title: "Kırşehir'in Yerel Gücü, Dijital Hız",
    desc: "Medrese Mahallesi Atatürk Caddesi'ndeki ofisimizde yüz yüze samimiyeti, dijital sistemlerimizde ise 15 dakikada 25+ şirket karşılaştırma hızını birleştiriyoruz.",
  },
  {
    icon: Award,
    title: "TOBB & SEDDK Mevzuat Güvencesi",
    desc: "Tüm poliçeleriniz Sigortacılık ve Özel Emeklilik Düzenleme ve Denetleme Kurumu (SEDDK) standartlarına uygun olarak yetkili acente güvencesiyle düzenlenir.",
  },
];

export function AboutPage() {
  return (
    <div className="bg-[#FAF9FC] pt-28 text-[#120D1F]">
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
        <span className="inline-block text-xs font-bold tracking-[0.16em] text-violet-700 uppercase">
          Hakkımızda
        </span>
        <h1 className="mt-3 max-w-4xl text-4xl font-extrabold tracking-[-0.03em] sm:text-5xl">
          Kırşehir&apos;de Sigortacılığı{" "}
          <span className="font-serif-editorial font-normal italic text-violet-700">
            Güven, Şeffaflık ve Hız
          </span>{" "}
          Üzerine Yeniden Kuruyoruz.
        </h1>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-5 text-base leading-relaxed text-slate-600 lg:col-span-7">
            <p>
              <strong className="font-bold text-[#120D1F]">{BRAND.legalName}</strong>, Kırşehir
              Merkez&apos;de bireylerin, ailelerin, esnafın, işletmelerin ve üreticilerin geleceğini
              koruma altına almak amacıyla kurulmuş yeni nesil bir sigorta aracılık ofisidir.
            </p>
            <p>
              “<strong className="font-semibold text-violet-700">{BRAND.tagline}</strong>” ilkesini
              yalnızca bir slogan olarak değil, her poliçede uyguladığımız bir çalışma standardı
              olarak görüyoruz. Müşterilerimizin önüne karmaşık sigorta terimleri ve sürpriz
              muafiyetler koymak yerine; 25&apos;ten fazla lider sigorta şirketinden hazırlanan
              teklifleri yalın, karşılaştırılabilir ve dürüst biçimde sunuyoruz.
            </p>
            <p>
              Kasko ve trafikten konut ve DASK&apos;a, tamamlayıcı sağlıktan iş yeri ve devlet
              destekli TARSİM tarım sigortalarına kadar her branşta Kırşehir&apos;in yerel dinamiklerini
              bilen uzman kadromuzla Türkiye&apos;nin dört bir yanına hizmet veriyoruz.
            </p>

            <div className="pt-3">
              <Link
                to="/teklif-al"
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#120D1F] px-7 text-sm font-bold text-white transition-colors hover:bg-violet-700"
              >
                <span>Bizimle Tanışın &amp; Teklif Alın</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="rounded-3xl bg-[#120B22] p-8 text-white shadow-xl lg:col-span-5">
            <Link to="/" aria-label="Hilal Kaya Sigorta Ana Sayfa" className="inline-block">
              <BrandLogo variant="dark" size="lg" spinMark />
            </Link>
            <div className="mt-8 space-y-4 border-t border-white/10 pt-6 text-sm text-slate-300">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-violet-400" aria-hidden="true" />
                <span>{BRAND.addressFull}</span>
              </div>
              <p className="text-xs leading-relaxed text-slate-400">
                Kırşehir Ticaret ve Sanayi Odası (KTSO) kayıtlı &amp; yetkili sigorta aracılık
                hizmetleri.
              </p>
            </div>
          </div>
        </div>

        {/* Values grid */}
        <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-2">
          {VALUES.map((val) => {
            const Icon = val.icon;
            return (
              <div
                key={val.title}
                className="rounded-3xl border border-slate-200/90 bg-white p-7 shadow-2xs"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="mt-5 text-xl font-bold text-[#120D1F]">{val.title}</h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{val.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <ClosingCta />
    </div>
  );
}
