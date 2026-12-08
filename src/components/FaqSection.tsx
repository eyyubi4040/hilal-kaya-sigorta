import { ChevronDown } from "lucide-react";
import { FAQS } from "../config/brand";

export function FaqSection() {
  return (
    <section
      aria-labelledby="faq-heading"
      className="border-t border-slate-200/80 bg-white py-20 text-[#120D1F] sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-block text-xs font-bold tracking-[0.16em] text-violet-700 uppercase">
            Merak Edilenler
          </span>
          <h2
            id="faq-heading"
            className="mt-3 text-3xl font-extrabold tracking-[-0.02em] text-[#120D1F] sm:text-4xl"
          >
            Sıkça Sorulan Sorular
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Poliçe seçimi, fiyat karşılaştırması ve hasar süreçleri hakkında en net yanıtlar.
          </p>
        </div>

        <div className="mt-12 divide-y divide-slate-200/90 rounded-3xl border border-slate-200/90 bg-[#FAF9FC] px-6 sm:px-8">
          {FAQS.map((faq, idx) => (
            <details
              key={faq.question}
              className="hks-accordion group py-5"
              open={idx === 0}
            >
              <summary className="flex items-start gap-3.5 text-left text-base font-bold text-[#120D1F] transition-colors hover:text-violet-700 sm:text-lg">
                <ChevronDown
                  aria-hidden="true"
                  className="accordion-chevron mt-1 h-5 w-5 shrink-0 text-violet-600 transition-transform duration-200"
                />
                <span>{faq.question}</span>
              </summary>
              <div className="pl-8 pt-3 pr-2 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                <p>{faq.answer}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
