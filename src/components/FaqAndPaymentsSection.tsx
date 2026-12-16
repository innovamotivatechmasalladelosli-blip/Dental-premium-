import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Minus, Plus } from 'lucide-react';
import { CLINIC_FAQS, CLINIC_INFO, FIRST_VISIT_STEPS } from '../data/clinicData';

export function FaqAndPaymentsSection() {
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  return (
    <section
      id="preguntas"
      className="scroll-mt-24 bg-[#FAF9F6] px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-32"
    >
      <div className="mx-auto max-w-[1200px]">
        <div className="grid grid-cols-1 gap-10 sm:gap-14 lg:grid-cols-12 lg:gap-20">
          {/* Left Column: How Your First Visit Works + Payment Methods */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex flex-col justify-between gap-8 sm:gap-12"
          >
            <div>
              <p className="text-[12.5px] sm:text-[13px] font-medium text-[#1E9E8E]">
                Antes de tu visita
              </p>
              <h2 className="mt-2 font-editorial text-[1.75rem] sm:text-[clamp(1.95rem,3vw,2.6rem)] font-medium leading-[1.14] tracking-[-0.02em] text-[#162228]">
                Todo claro desde el primer momento.
              </h2>

              <ol className="mt-7 sm:mt-9 space-y-5 sm:space-y-6">
                {FIRST_VISIT_STEPS.map((item) => (
                  <li key={item.step} className="grid grid-cols-[26px_1fr] gap-3">
                    <span className="text-[12px] font-semibold text-[#1E9E8E] tabular-nums pt-0.5">
                      {item.step}
                    </span>
                    <div>
                      <h3 className="text-[14.5px] sm:text-[15.5px] font-semibold text-[#162228]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-[13.5px] sm:text-[14px] leading-[1.6] text-[#526066]">
                        {item.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            {/* Clean Payment Info Block */}
            <div className="pt-2">
              <p className="text-[12.5px] font-semibold text-[#0F3D4C]">
                Formas de pago aceptadas
              </p>
              <p className="mt-1.5 text-[13.5px] sm:text-[14px] leading-[1.65] text-[#526066]">
                {CLINIC_INFO.paymentMethods.join(' · ')}
              </p>
            </div>
          </motion.div>

          {/* Right Column: Clean Minimalist Hairline FAQ Accordion */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 lg:pt-7"
          >
            <p className="text-[12.5px] sm:text-[13px] font-medium text-[#526066] mb-3">
              Preguntas frecuentes
            </p>
            <div className="divide-y divide-[#EAE4DC] border-y border-[#EAE4DC]">
              {CLINIC_FAQS.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div key={faq.id}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${faq.id}`}
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                      className="flex w-full items-center justify-between gap-4 py-4 sm:py-5 text-left cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F3D4C]"
                    >
                      <span className="text-[14.5px] sm:text-[15.5px] font-semibold leading-[1.4] text-[#162228] group-hover:text-[#0F3D4C] transition-colors">
                        {faq.question}
                      </span>
                      <span
                        aria-hidden="true"
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#526066] group-hover:bg-[#F4F1EC] group-hover:text-[#0F3D4C] transition-colors"
                      >
                        {isOpen ? (
                          <Minus size={15} strokeWidth={1.8} />
                        ) : (
                          <Plus size={15} strokeWidth={1.8} />
                        )}
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={`faq-panel-${faq.id}`}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <p className="pb-5 pr-6 sm:pr-10 text-[13.5px] sm:text-[14.5px] leading-[1.68] text-[#526066]">
                            {faq.answer}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
