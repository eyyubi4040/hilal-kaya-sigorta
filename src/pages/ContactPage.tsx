import { useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  MapPin,
  Navigation,
  PhoneCall,
  Send,
} from "lucide-react";
import { BRAND } from "../config/brand";
import { WhatsAppIcon } from "../components/WhatsAppIcon";
import { InstagramIcon } from "../components/InstagramIcon";

const SUBJECTS = [
  "Yeni Poliçe Teklifi",
  "Poliçe Yenileme",
  "Hasar & Yol Yardım",
  "Kurumsal / Filo İş Birliği",
  "Diğer Bilgi Talebi",
];

export function ContactPage() {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [success, setSuccess] = useState<{ referenceCode: string; message: string } | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);

    const form = e.currentTarget;
    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector(":invalid") as HTMLElement | null;
      firstInvalid?.focus();
      setErrorMsg("Lütfen zorunlu alanları eksiksiz ve doğru formatta doldurunuz.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/iletisim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phone,
          email,
          subject,
          message,
          website: honeypot,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.message || "Mesajınız iletilemedi.");
      } else {
        setSuccess({ referenceCode: data.referenceCode, message: data.message });
        setFullName("");
        setPhone("");
        setEmail("");
        setMessage("");
      }
    } catch {
      setErrorMsg("Bağlantı hatası oluştu. Lütfen telefonla ulaşmayı deneyiniz.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-[#FAF9FC] pb-20 pt-28 text-[#120D1F]">
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="inline-block text-xs font-bold tracking-[0.16em] text-violet-700 uppercase">
            İletişim &amp; Ofis
          </span>
          <h1 className="mt-3 text-4xl font-extrabold tracking-[-0.03em] sm:text-5xl">
            Kırşehir Merkez Ofisimize{" "}
            <span className="font-serif-editorial font-normal italic text-violet-700">
              Ulaşın.
            </span>
          </h1>
          <p className="mt-4 text-base text-slate-600 sm:text-lg">
            Sorularınız, poliçe karşılaştırma talepleriniz veya hasar danışmanlığı için bize
            telefon, WhatsApp, form veya doğrudan ofisimizden ulaşabilirsiniz.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Contact Information Panel */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-3xl bg-[#120B22] p-8 text-white shadow-xl">
              <h2 className="text-xl font-bold">Doğrudan İletişim</h2>
              <p className="mt-2 text-sm text-slate-300">
                Medrese Mahallesi Atatürk Caddesi&apos;ndeki ofisimizde hafta içi ve cumartesi günleri hizmet
                veriyoruz.
              </p>

              <ul className="mt-7 space-y-5 text-sm">
                <li className="flex items-start gap-3.5">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-violet-400" aria-hidden="true" />
                  <div>
                    <p className="font-bold text-white">Adres</p>
                    <p className="mt-1 leading-relaxed text-slate-300">{BRAND.addressFull}</p>
                  </div>
                </li>
                <li className="flex items-start gap-3.5">
                  <PhoneCall className="mt-0.5 h-5 w-5 shrink-0 text-violet-400" aria-hidden="true" />
                  <div>
                    <p className="font-bold text-white">Telefon &amp; 7/24 Hasar</p>
                    <a
                      href={BRAND.phoneHref}
                      className="mt-1 inline-block text-base font-extrabold text-violet-300 hover:text-white"
                    >
                      {BRAND.phoneDisplay}
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-3.5">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-violet-400" aria-hidden="true" />
                  <div>
                    <p className="font-bold text-white">E-posta</p>
                    <a href={`mailto:${BRAND.email}`} className="mt-1 inline-block text-slate-300 hover:text-white">
                      {BRAND.email}
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-3.5">
                  <InstagramIcon className="mt-0.5 h-5 w-5 shrink-0 text-pink-400" />
                  <div>
                    <p className="font-bold text-white">Instagram</p>
                    <a
                      href={BRAND.instagramHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-block font-semibold text-pink-300 hover:text-white"
                    >
                      {BRAND.instagramHandle}
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-3.5">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-violet-400" aria-hidden="true" />
                  <div>
                    <p className="font-bold text-white">Çalışma Saatleri</p>
                    <p className="mt-1 text-slate-300">{BRAND.hours.weekdays}</p>
                    <p className="text-slate-300">{BRAND.hours.saturday}</p>
                    <p className="text-slate-400">{BRAND.hours.sunday}</p>
                    <p className="mt-1 font-semibold text-violet-300">{BRAND.hours.emergency}</p>
                  </div>
                </li>
              </ul>

              <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <a
                  href={BRAND.mapsHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-[#120D1F] hover:bg-violet-100"
                >
                  <Navigation className="h-4 w-4 text-violet-700" aria-hidden="true" />
                  <span>Yol Tarifi</span>
                </a>
                <a
                  href={BRAND.whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 text-sm font-bold text-white hover:bg-[#20BD5A]"
                >
                  <WhatsAppIcon className="h-5 w-5" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="rounded-3xl border border-slate-200/90 bg-white p-7 shadow-[0_18px_50px_rgba(18,13,31,0.05)] sm:p-10 lg:col-span-7">
            <h2 className="text-2xl font-extrabold text-[#120D1F]">Bize Mesaj Gönderin</h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Formu doldurun, uzman ekibimiz en kısa sürede sizi arasın.
            </p>

            {success ? (
              <div
                role="status"
                aria-live="polite"
                className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-6"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-bold text-emerald-900">
                      Mesajınız İletildi • Kayıt No: {success.referenceCode}
                    </p>
                    <p className="mt-1 text-sm text-emerald-800">{success.message}</p>
                    <button
                      type="button"
                      onClick={() => setSuccess(null)}
                      className="mt-4 inline-flex min-h-10 items-center rounded-full bg-emerald-700 px-4 text-xs font-bold text-white hover:bg-emerald-800"
                    >
                      Yeni Mesaj Gönder
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                method="POST"
                action="/api/iletisim"
                noValidate
                className="mt-7 space-y-5"
              >
                <input
                  type="text"
                  name="website"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  tabIndex={-1}
                  aria-hidden="true"
                  className="hidden"
                  autoComplete="off"
                />

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="mb-1.5 block text-sm font-semibold">
                      Ad Soyad <span className="text-rose-600" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="contact-name"
                      name="fullName"
                      type="text"
                      required
                      minLength={2}
                      autoComplete="name"
                      enterKeyHint="next"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (errorMsg) setErrorMsg(null);
                      }}
                      className="hks-input min-h-12 w-full rounded-xl border border-slate-300 bg-[#FAF9FC] px-4 text-[#120D1F] focus:border-violet-600 focus:bg-white"
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-phone" className="mb-1.5 block text-sm font-semibold">
                      Telefon <span className="text-rose-600" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="contact-phone"
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      required
                      pattern="[0-9+\s()-]{10,20}"
                      autoComplete="tel"
                      enterKeyHint="next"
                      placeholder="05XX XXX XX XX"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (errorMsg) setErrorMsg(null);
                      }}
                      className="hks-input min-h-12 w-full rounded-xl border border-slate-300 bg-[#FAF9FC] px-4 text-[#120D1F] focus:border-violet-600 focus:bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-email" className="mb-1.5 block text-sm font-semibold">
                      E-posta (Opsiyonel)
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      enterKeyHint="next"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="hks-input min-h-12 w-full rounded-xl border border-slate-300 bg-[#FAF9FC] px-4 text-[#120D1F] focus:border-violet-600 focus:bg-white"
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-subject" className="mb-1.5 block text-sm font-semibold">
                      Konu <span className="text-rose-600" aria-hidden="true">*</span>
                    </label>
                    <select
                      id="contact-subject"
                      name="subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="min-h-12 w-full rounded-xl border border-slate-300 bg-[#FAF9FC] px-4 text-[#120D1F] focus:border-violet-600 focus:bg-white"
                    >
                      {SUBJECTS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message" className="mb-1.5 block text-sm font-semibold">
                    Mesajınız <span className="text-rose-600" aria-hidden="true">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    required
                    minLength={5}
                    placeholder="Size nasıl yardımcı olabiliriz?"
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    className="hks-input w-full rounded-xl border border-slate-300 bg-[#FAF9FC] p-4 text-[#120D1F] focus:border-violet-600 focus:bg-white"
                  />
                </div>

                {errorMsg && (
                  <p
                    role="alert"
                    aria-live="assertive"
                    className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
                  >
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-12 items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-purple-600 px-8 text-sm font-bold text-white shadow-lg shadow-violet-600/25 transition-all hover:brightness-110 disabled:opacity-65"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Gönderiliyor...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>Mesajı Gönder</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
