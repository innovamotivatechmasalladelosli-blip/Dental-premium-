import { motion } from 'motion/react';
import { ExternalLink, MessageCircle, Navigation, Phone } from 'lucide-react';
import { CLINIC_INFO } from '../data/clinicData';
import { RealDelSolMap3D } from './RealDelSolMap3D';

export function LocationSection() {
  return (
    <section
      id="ubicacion"
      className="scroll-mt-24 bg-[#F4F1EC]/65 px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-32"
    >
      <div className="mx-auto max-w-[1200px]">
        <div className="grid grid-cols-1 gap-8 sm:gap-12 lg:grid-cols-12 lg:gap-16 lg:items-stretch">
          {/* Left Column: Schedule, Real del Sol Address & Direct Actions */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex flex-col justify-between gap-7 sm:gap-9"
          >
            <div>
              <p className="text-[12.5px] sm:text-[13px] font-medium text-[#1E9E8E]">
                Ubicación y horarios
              </p>
              <h2 className="mt-2 font-editorial text-[1.75rem] sm:text-[clamp(1.95rem,3vw,2.6rem)] font-medium leading-[1.14] tracking-[-0.02em] text-[#162228]">
                Encuéntranos en Real del Sol, Guadalajara.
              </h2>
              <p className="mt-3.5 text-[14.5px] sm:text-[15.5px] leading-[1.6] text-[#162228]">
                {CLINIC_INFO.locationFull}
              </p>
              <p className="mt-2 text-[13.5px] leading-[1.6] text-[#526066]">
                {CLINIC_INFO.accessReference}
              </p>

              {/* Open Unboxed Schedule Rows — lets the 2.5D map stay the dominant anchor */}
              <div className="mt-7 sm:mt-9 border-t border-[#DDD6CA] pt-5">
                <p className="text-[12px] font-semibold tracking-[0.02em] text-[#0F3D4C]">
                  Horarios de atención
                </p>
                <dl className="mt-2.5 divide-y divide-[#E5DFD6] text-[14px] sm:text-[14.5px]">
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="font-medium text-[#162228]">Lunes a Sábado</dt>
                    <dd className="font-semibold text-[#0F3D4C] tabular-nums">
                      {CLINIC_INFO.hoursWeekdays}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="font-medium text-[#162228]">Domingos</dt>
                    <dd className="font-semibold text-[#0F3D4C] tabular-nums">
                      {CLINIC_INFO.hoursSunday}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-[1fr_auto] sm:flex sm:flex-wrap items-center gap-2.5">
                <a
                  href={CLINIC_INFO.mapsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-full bg-[#0F3D4C] px-4 py-2.5 sm:px-5 sm:py-3 text-[13px] sm:text-[14px] font-semibold text-[#FAF9F6] hover:bg-[#0B2E3A] transition-colors whitespace-nowrap"
                >
                  <Navigation size={14} strokeWidth={1.6} aria-hidden="true" />
                  <span>Abrir en Google Maps</span>
                  <ExternalLink size={12} strokeWidth={1.6} className="hidden sm:inline" aria-hidden="true" />
                </a>

                <a
                  href={CLINIC_INFO.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-full border border-[#D6CEC2] bg-white px-4 py-2.5 sm:px-5 sm:py-3 text-[13px] sm:text-[14px] font-semibold text-[#162228] hover:bg-[#FAF9F6] transition-colors whitespace-nowrap"
                >
                  <MessageCircle size={14} strokeWidth={1.6} className="text-[#0F3D4C]" aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
              </div>

              <a
                href={CLINIC_INFO.phoneHref}
                className="inline-flex items-center gap-2 self-start text-[13px] sm:text-[13.5px] font-medium text-[#526066] hover:text-[#0F3D4C] transition-colors tabular-nums pt-0.5"
              >
                <Phone size={14} strokeWidth={1.6} aria-hidden="true" />
                <span>Teléfono directo: {CLINIC_INFO.whatsappDisplay}</span>
              </a>
            </div>
          </motion.div>

          {/* Right Column: Clean Interactive 2.5D Street Map of Real del Sol */}
          <div className="lg:col-span-7 flex flex-col">
            <RealDelSolMap3D />
          </div>
        </div>
      </div>
    </section>
  );
}
