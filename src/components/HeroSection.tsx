import { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { CLINIC_IMAGES } from '../data/clinicData';
import { ThreeWaveBackdrop } from './ThreeWaveBackdrop';

interface HeroSectionProps {
  nextSlotSummary: {
    dayOffset: number;
    dayLabel: string;
    time: string;
  };
  onBookPrimary: () => void;
  onBookUrgency: () => void;
  onQuickReserveNextSlot: () => void;
}

export function HeroSection({
  nextSlotSummary,
  onBookPrimary,
  onBookUrgency,
  onQuickReserveNextSlot,
}: HeroSectionProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', '6%']);

  return (
    <section
      id="inicio"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#FAF9F6] px-4 pt-10 pb-14 sm:px-6 sm:pt-18 sm:pb-24 lg:px-8 lg:pt-24 lg:pb-32"
    >
      {/* Subtle sculpted 3D porcelain-glass wave drifting softly behind the hero */}
      <ThreeWaveBackdrop
        variant="hero"
        className="absolute inset-x-0 top-0 h-[440px] sm:h-[560px] lg:h-[680px] opacity-65"
      />

      <div className="relative z-10 mx-auto max-w-[1200px]">
        <div className="grid grid-cols-1 gap-10 sm:gap-14 lg:grid-cols-12 lg:gap-16 lg:items-center">
          {/* Left Column: Dominant Editorial Headline + One Clear Primary Action */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col justify-center"
          >
            <p className="text-[12.5px] sm:text-[13px] font-medium tracking-[0.03em] text-[#1E9E8E]">
              Real del Sol · Guadalajara
            </p>

            <h1 className="mt-3.5 sm:mt-5 font-editorial text-[2.15rem] sm:text-[clamp(2.6rem,4.3vw,3.9rem)] font-medium leading-[1.06] tracking-[-0.028em] text-[#162228]">
              Odontología precisa y sin dolor, diseñada alrededor de tu tiempo.
            </h1>

            <p className="mt-5 sm:mt-7 max-w-[44ch] text-[15.5px] sm:text-[17px] leading-[1.68] text-[#526066]">
              Agenda tu valoración, limpieza ultrasónica o atención de urgencia en menos de un minuto con horarios reales.
            </p>

            {/* Single Dominant Primary CTA + Calm Secondary Text Action */}
            <div className="mt-8 sm:mt-11 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-7">
              <button
                type="button"
                onClick={onBookPrimary}
                className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#0F3D4C] px-7 py-3.5 sm:px-8 sm:py-4 text-[14.5px] font-semibold text-[#FAF9F6] hover:bg-[#0B2E3A] transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F3D4C]"
              >
                <span>Reservar mi cita</span>
                <ArrowRight size={16} strokeWidth={1.6} aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onBookUrgency}
                className="inline-flex items-center justify-center sm:justify-start gap-1.5 py-1 text-[14px] sm:text-[14.5px] font-semibold text-[#B6411E] hover:text-[#8E2F13] transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D95D39] rounded-md"
              >
                <span>¿Dolor agudo? Atención hoy</span>
                <ArrowRight size={14} strokeWidth={1.8} aria-hidden="true" />
              </button>
            </div>

            {/* Quiet Unboxed Next-Slot & Rating Cue */}
            <div className="mt-10 sm:mt-14 flex flex-wrap items-center gap-x-8 gap-y-3 text-[13px] sm:text-[13.5px] text-[#526066]">
              <button
                type="button"
                onClick={onQuickReserveNextSlot}
                className="inline-flex items-center gap-1.5 font-medium text-[#162228] hover:text-[#1E9E8E] transition-colors tabular-nums cursor-pointer"
              >
                <span className="text-[#526066] font-normal">
                  Próximo espacio{nextSlotSummary.dayOffset === 0 ? ' hoy' : ''}:
                </span>
                <span className="font-semibold text-[#0F3D4C]">
                  {nextSlotSummary.dayOffset === 0 ? '' : `${nextSlotSummary.dayLabel}, `}
                  {nextSlotSummary.time}
                </span>
                <ArrowRight size={13} strokeWidth={1.6} aria-hidden="true" />
              </button>

              <span aria-hidden="true" className="hidden sm:inline text-[#D6CEC2]">
                ·
              </span>

              <span className="tabular-nums">
                <strong className="font-semibold text-[#162228]">4.9 / 5</strong> en Google · Lun–Dom
              </span>
            </div>
          </motion.div>

          {/* Right Column: Large Clean Unobstructed Clinic Photograph */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <div className="relative overflow-hidden rounded-[24px] sm:rounded-[30px] bg-[#EAE4DC] aspect-[4/3] shadow-porcelain-lg">
              {!heroImgFailed ? (
                <motion.img
                  style={{ y: imageY, scale: 1.02 }}
                  src={CLINIC_IMAGES.heroSuite}
                  alt="Fachada de Clínica Dental Center en Calle Cometa 26, Real del Sol, Guadalajara"
                  onError={() => setHeroImgFailed(true)}
                  className="h-full w-full object-cover object-center"
                />
              ) : (
                <div className="h-full w-full bg-[#EAE4DC] flex items-center justify-center p-8 text-center">
                  <p className="font-editorial text-xl text-[#0F3D4C]">
                    Clínica Dental Center · Real del Sol
                  </p>
                </div>
              )}
            </div>
            <p className="mt-3.5 text-[12px] sm:text-[12.5px] text-[#526066]">
              Clínica Dental Center · C. Cometa 26, Real del Sol
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
