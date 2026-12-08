export const GCS_BASE = "https://storage.googleapis.com/eycodex/hilal-kaya-sigorta";

export const ASSETS = {
  logoMark: `${GCS_BASE}/images/logo-mark.png`,
  favicon: `${GCS_BASE}/favicon.png`,
  heroBackdrop: `${GCS_BASE}/images/hero-backdrop.webp`,
  branchAuto: `${GCS_BASE}/images/branch-auto.webp`,
  branchHome: `${GCS_BASE}/images/branch-home.webp`,
  branchHealth: `${GCS_BASE}/images/branch-health.webp`,
  branchBusiness: `${GCS_BASE}/images/branch-business.webp`,
  branchAgriculture: `${GCS_BASE}/images/branch-agriculture.webp`,
  processStep1: `${GCS_BASE}/images/process-step-1.webp`,
  processStep2: `${GCS_BASE}/images/process-step-2.webp`,
  processStep3: `${GCS_BASE}/images/process-step-3.webp`,
  agencyLogo: `${GCS_BASE}/images/kirsehirwebdesign-logo.webp`,
} as const;

export const BRAND = {
  name: "Hilal Kaya Sigorta",
  legalName: "Hilal Kaya Sigorta Aracılık Hizmetleri",
  tagline: "İşimiz güvenliğiniz.",
  city: "Kırşehir",
  phoneDisplay: "0505 517 11 30",
  phoneHref: "tel:+905055171130",
  whatsappHref:
    "https://wa.me/905055171130?text=Merhaba%2C%20Hilal%20Kaya%20Sigorta%20web%20sitesinden%20teklif%20almak%20istiyorum.",
  whatsappClaimHref:
    "https://wa.me/905055171130?text=Merhaba%2C%20acil%20hasar%20ve%20yol%20yard%C4%B1m%20deste%C4%9Fi%20i%C3%A7in%20ula%C5%9F%C4%B1yorum.",
  instagramHref: "https://www.instagram.com/hilalkayasigorta/",
  instagramHandle: "@hilalkayasigorta",
  email: "info@hilalkayasigorta.com",
  addressShort: "Medrese Mah., Atatürk Cad. No: 33/4, Merkez / Kırşehir 40100",
  addressFull:
    "Medrese Mahallesi, Atatürk Caddesi, No: 33/4, Merkez / Kırşehir 40100",
  mapsHref:
    "https://www.google.com/maps/search/?api=1&query=Medrese+Mahallesi+Atat%C3%BCrk+Caddesi+33%2F4+Merkez+K%C4%B1r%C5%9Fehir+40100",
  hours: {
    weekdays: "Pazartesi – Cuma: 08:00 – 18:00",
    saturday: "Cumartesi: 09:00 – 17:00",
    sunday: "Pazar: Kapalı",
    emergency: "7/24 Hasar & Yol Yardım Hattı Aktif",
  },
} as const;

export interface PartnerInsurer {
  name: string;
  logo: string;
  /** Optical sizing class so stacked & wide logos feel balanced and crisp */
  sizeClass?: string;
}

export const PARTNER_INSURERS: PartnerInsurer[] = [
  { name: "Allianz", logo: `${GCS_BASE}/images/partners/allianz.svg`, sizeClass: "h-9 max-w-[155px]" },
  { name: "AXA Sigorta", logo: `${GCS_BASE}/images/partners/axa.png?v=2`, sizeClass: "h-11 max-w-[168px]" },
  { name: "Anadolu Sigorta", logo: `${GCS_BASE}/images/partners/anadolu.svg?v=2`, sizeClass: "h-14 max-w-[165px]" },
  { name: "Türkiye Sigorta", logo: `${GCS_BASE}/images/partners/turkiye-sigorta.svg`, sizeClass: "h-10 max-w-[165px]" },
  { name: "Sompo Sigorta", logo: `${GCS_BASE}/images/partners/sompo.svg`, sizeClass: "h-9 max-w-[165px]" },
  { name: "AkSigorta", logo: `${GCS_BASE}/images/partners/aksigorta.svg`, sizeClass: "h-7 max-w-[165px]" },
  { name: "HDI Sigorta", logo: `${GCS_BASE}/images/partners/hdi.svg`, sizeClass: "h-12 max-w-[150px]" },
  { name: "Mapfre Sigorta", logo: `${GCS_BASE}/images/partners/mapfre.png?v=2`, sizeClass: "h-12 max-w-[160px]" },
  { name: "Doğa Sigorta", logo: `${GCS_BASE}/images/partners/doga.svg`, sizeClass: "h-10 max-w-[165px]" },
  { name: "Quick Sigorta", logo: `${GCS_BASE}/images/partners/quick.svg`, sizeClass: "h-11 max-w-[165px]" },
  { name: "Neova Sigorta", logo: `${GCS_BASE}/images/partners/neova.svg`, sizeClass: "h-12 max-w-[165px]" },
  { name: "Ray Sigorta", logo: `${GCS_BASE}/images/partners/ray.svg`, sizeClass: "h-11 max-w-[160px]" },
  { name: "Zurich Sigorta", logo: `${GCS_BASE}/images/partners/zurich.svg`, sizeClass: "h-14 max-w-[155px]" },
  { name: "Hepiyi Sigorta", logo: `${GCS_BASE}/images/partners/hepiyi.svg`, sizeClass: "h-12 max-w-[155px]" },
];

export interface InsuranceBranch {
  id: string;
  slug: string;
  code: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  description: string;
  image: string;
  highlights: string[];
  badge: string;
  ctaLabel: string;
  category: "bireysel" | "ticari" | "tarim";
}

export const INSURANCE_BRANCHES: InsuranceBranch[] = [
  {
    id: "kasko-trafik",
    slug: "kasko-trafik",
    code: "01",
    title: "Kasko & Trafik Sigortası",
    shortTitle: "Kasko & Trafik",
    subtitle: "İMM yüksek limitli, ikame araçlı ve yetkili servis güvenceli araç koruması.",
    description:
      "Zorunlu Trafik ve Genişletilmiş Kasko poliçelerinizi 25+ şirketten aynı anda karşılaştırır; limitsiz İMM, orijinal parça, cam ve çekici teminatlarını şeffaf biçimde sunarız.",
    image: ASSETS.branchAuto,
    highlights: [
      "Limitsiz veya 5M TL+ İhtiyari Mali Mesuliyet (İMM)",
      "Kırşehir ve tüm Türkiye'de 7/24 çekici & ikame araç",
      "Hasarsızlık indirimi koruma ve mini onarım paketi",
    ],
    badge: "En Çok Tercih Edilen",
    ctaLabel: "Araç Teklifi Al",
    category: "bireysel",
  },
  {
    id: "konut-dask",
    slug: "konut-dask",
    code: "02",
    title: "Konut & DASK Güvencesi",
    shortTitle: "Konut & DASK",
    subtitle: "Evinizi ve eşyalarınızı deprem, yangın, su baskını ve hırsızlığa karşı koruyun.",
    description:
      "Zorunlu Deprem Sigortası (DASK) ile sınırlı kalmadan; kombi bakımından tesisat arızasına, elektronik cihazdan kiracı sorumluluğuna kadar evinizi tam güvenceye alın.",
    image: ASSETS.branchHome,
    highlights: [
      "Anında DASK poliçe kesimi ve yenileme takibi",
      "Bina + Eşya enflasyon korumalı güncel rayiç",
      "Ücretsiz kombi bakımı, çilingir ve tesisat asistansı",
    ],
    badge: "Aile Koruması",
    ctaLabel: "Konut Teklifi Al",
    category: "bireysel",
  },
  {
    id: "saglik",
    slug: "saglik",
    code: "03",
    title: "Tamamlayıcı & Özel Sağlık",
    shortTitle: "Sağlık Sigortası",
    subtitle: "Anlaşmalı özel hastanelerde fark ücreti ödemeden nitelikli sağlık hizmeti.",
    description:
      "SGK güvencenizi Tamamlayıcı Sağlık Sigortası (TSS) ile güçlendirin veya kapsamlı Özel Sağlık Sigortası ile Kırşehir, Ankara ve tüm Türkiye'deki seçkin hastanelerde güvenle muayene olun.",
    image: ASSETS.branchHealth,
    highlights: [
      "Yatarak tedavide %100 limitsiz karşılanma",
      "Yılda 10 kez ayakta muayene, tahlil ve görüntüleme",
      "Aile paketlerinde ek indirim ve vergi avantajı",
    ],
    badge: "Ailece Güvende",
    ctaLabel: "Sağlık Teklifi Al",
    category: "bireysel",
  },
  {
    id: "isyeri-kobi",
    slug: "isyeri-kobi",
    code: "04",
    title: "İş Yeri, KOBİ & Nakliyat",
    shortTitle: "İş Yeri & KOBİ",
    subtitle: "Kırşehir esnafı, sanayi tesisleri ve işletmeler için kesintisiz ticari güvence.",
    description:
      "Mağaza, ofis, depo, fabrika ve filo araçlarınız için yangın, makine kırılması, iş durması, emtia nakliyat ve işveren mali mesuliyet teminatlarını tek çatı altında yapılandırıyoruz.",
    image: ASSETS.branchBusiness,
    highlights: [
      "Sektöre özel riziko analizi ve eksik sigorta koruması",
      "İşveren ve üçüncü şahıs mali sorumluluk kapsamı",
      "Yük & emtia nakliyat ve ticari filo çözümleri",
    ],
    badge: "Kurumsal & Esnaf",
    ctaLabel: "Ticari Teklif Al",
    category: "ticari",
  },
  {
    id: "tarsim-tarim",
    slug: "tarsim-tarim",
    code: "05",
    title: "TARSİM Tarım & Hayvancılık",
    shortTitle: "Tarım / TARSİM",
    subtitle: "Kırşehir'in bereketli toprakları, mahsulü ve çiftlikleri için devlet destekli koruma.",
    description:
      "Bitkisel ürün, dolu, don, fırtına, büyükbaş/küçükbaş hayvan hayat ve traktör kasko sigortalarında devlet destekli TARSİM süreçlerini eksiksiz yönetiyoruz.",
    image: ASSETS.branchAgriculture,
    highlights: [
      "%50 ile %70'e varan devlet prim desteği danışmanlığı",
      "Bitkisel ürün, sera ve hayvan hayat sigortaları",
      "Traktör, biçerdöver ve tarım makinesi özel kaskosu",
    ],
    badge: "Kırşehir'e Özel",
    ctaLabel: "TARSİM Teklifi Al",
    category: "tarim",
  },
];

export const TESTIMONIALS = [
  {
    name: "Murat Karakoç",
    role: "Araç & Filo Sahibi • Kırşehir Merkez",
    quote:
      "Ankara yolunda yaşadığım küçük çaplı hasarda çağrı merkezinde beklemek yerine doğrudan Hilal Hanım'ı aradım. Çekici 25 dakikada geldi, ikame aracım aynı gün teslim edildi.",
    branch: "Genişletilmiş Kasko",
  },
  {
    name: "Selma & Hakan Yılmazer",
    role: "Aile Sağlık & Konut Müşterisi • Yenice Mah.",
    quote:
      "Üç kişilik ailemizin tamamlayıcı sağlık ve konut poliçelerini tek tek 10 farklı şirketten kıyaslayıp en net teminatı anlattılar. Gizli muafiyet sürprizi yaşamadık.",
    branch: "TSS & Konut",
  },
  {
    name: "İbrahim Altun",
    role: "Üretici & Çiftçi • Mucur / Kırşehir",
    quote:
      "TARSİM bitkisel ürün ve traktör kaskomuzu her sezon vade gelmeden hatırlatıyorlar. Dolu hasarı tespit sürecinde evrak takibini birebir üstlendiler.",
    branch: "TARSİM & Traktör",
  },
];

export const FAQS = [
  {
    question: "Teklif almak için ofisinize gelmem şart mı, süreç ne kadar sürüyor?",
    answer:
      "Hayır, ofisimize gelmeniz gerekmez. Web sitemizdeki hızlı talep şeridinden, WhatsApp hattımızdan veya telefonla bilgilerinizi paylaştığınızda 25+ anlaşmalı sigorta şirketinden hazırlanan karşılaştırmalı teklif tablosunu ortalama 15 dakika içinde size iletiyoruz. Onayınızla birlikte poliçeniz anında düzenlenip dijital olarak teslim edilir; dilerseniz Kırşehir Merkez ofisimizde çay eşliğinde de tüm detayları görüşebiliriz.",
  },
  {
    question: "Neden tek bir sigorta şirketi yerine Hilal Kaya Sigorta ile çalışmalıyım?",
    answer:
      "Tek şirkete bağlı acenteler yalnızca kendi tarifesini sunabilir. Hilal Kaya Sigorta olarak 25'ten fazla lider sigorta şirketinin ürünlerini bağımsız şekilde kıyaslarız; sadece en düşük fiyata değil, İMM limitine, orijinal parça şartına, ikame araç süresine ve hasar ödeme hızına bakarak sizin için en güçlü fiyat/teminat dengesini seçeriz.",
  },
  {
    question: "Hasar veya kaza anında kimi arayacağım?",
    answer:
      "Poliçeyi kestikten sonra sizi otomatik yanıt sistemleriyle baş başa bırakmıyoruz. 7/24 aktif olan 0505 517 11 30 hattımızdan ve WhatsApp hasar desteğimizden doğrudan acentenize ulaşırsınız; tutanak rehberliği, çekici yönlendirmesi, dosya açılışı ve eksper takibi tarafımızca koordine edilir.",
  },
  {
    question: "Kırşehir dışında yaşayanlar veya farklı plakalı araçlar da poliçe yaptırabilir mi?",
    answer:
      "Kesinlikle evet. Merkez ofisimiz Kırşehir'de bulunmakla birlikte Türkiye'nin 81 ilindeki tüm araç, konut, sağlık, iş yeri ve TARSİM poliçelerini dijital ortamda aynı hız ve güvenceyle düzenliyoruz.",
  },
  {
    question: "Trafik sigortası varken neden ayrıca Kasko yaptırmalıyım?",
    answer:
      "Zorunlu Trafik Sigortası yalnızca kaza anında karşı tarafa verdiğiniz maddi ve bedeni zararları yasal limitler dahilinde karşılar; kendi aracınızdaki hasarı ödemez. Kasko ise kendi aracınızı çarpma, devrilme, hırsızlık, dolu, sel ve yüksek İMM limitiyle lüks araçlara verilebilecek yüksek tutarlı hasarlara karşı tam güvence altına alır.",
  },
  {
    question: "Ödeme ve taksit seçenekleri nelerdir?",
    answer:
      "Anlaşmalı sigorta şirketlerinin politikalarına göre kredi kartına peşin fiyatına 6 ile 12 aya varan taksit seçenekleri, güvenli 3D Secure ödeme linki veya acentemiz üzerinden güvenli tahsilat imkânı sunuyoruz.",
  },
];
