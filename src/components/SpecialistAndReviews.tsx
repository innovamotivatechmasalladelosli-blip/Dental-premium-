import { useState } from 'react';
import { motion } from 'motion/react';
import { CLINIC_IMAGES, CLINIC_INFO, PATIENT_TESTIMONIALS } from '../data/clinicData';

export function SpecialistAndReviews() {
  const [avatarFailed, setAvatarFailed] = useState(false);

  return (
    <section
      id="especialista"
      className="scroll-mt-24 bg-[#FAF9F6] px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-32"
    >
      <div className="mx-auto max-w-[1100px]">
        {/* Beat 1: Calm Open Editorial Specialist Profile with Sculptural 3D Avatar */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col md:flex-row items-center md:items-center gap-8 sm:gap-12 lg:gap-16"
        >
          <div className="shrink-0">
            <div className="relative h-48 w-48 sm:h-56 sm:w-56 lg:h-64 lg:w-64 overflow-hidden rounded-[28px] sm:rounded-[32px] bg-[#F4F1EC] ring-1 ring-[#E5DFD6]/90 shadow-porcelain">
              {!avatarFailed ? (
                <img
                  src={CLINIC_IMAGES.specialistPortrait}
                  alt="Avatar 3D de la Dra. Elena Ramírez, especialista titular de Clínica Dental Center"
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarFailed(true)}
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <div className="h-full w-full flex flex-col items-center justify-center bg-[#F4F1EC] p-6 text-center">
                  <span className="font-editorial text-2xl font-medium text-[#0F3D4C]">ER</span>
                  <span className="mt-1 text-xs font-medium text-[#526066]">
                    {CLINIC_INFO.specialist.name}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="text-center md:text-left">
            <p className="text-[12.5px] sm:text-[13px] font-medium text-[#1E9E8E]">
              Especialista titular
            </p>

            <h2 className="mt-2 font-editorial text-[1.9rem] sm:text-[clamp(2.1rem,3.3vw,2.9rem)] font-medium leading-[1.12] tracking-[-0.022em] text-[#162228]">
              {CLINIC_INFO.specialist.name}
            </h2>

            <p className="mt-2 text-[15px] sm:text-[16px] font-medium text-[#0F3D4C]">
              {CLINIC_INFO.specialist.role}
            </p>

            <p className="mt-3 text-[13px] sm:text-[13.5px] text-[#526066] tabular-nums">
              <strong className="font-semibold text-[#162228]">
                {CLINIC_INFO.specialist.license}
              </strong>
              <span aria-hidden="true" className="mx-2 text-[#D6CEC2]">·</span>
              <span>{CLINIC_INFO.specialist.university}</span>
            </p>

            <p className="mt-5 sm:mt-6 max-w-[58ch] text-[15px] sm:text-[16px] leading-[1.72] text-[#526066]">
              {CLINIC_INFO.specialist.philosophy}
            </p>

            <p className="mt-4 text-[13px] sm:text-[13.5px] font-medium text-[#0F3D4C]">
              {CLINIC_INFO.specialist.focusAreas.join(' · ')}
            </p>
          </div>
        </motion.div>

        {/* Beat 2: Open Full-Width Editorial Patient Voices — no cramped boxes */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="mt-14 pt-12 sm:mt-20 sm:pt-16 border-t border-[#E5DFD6]"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-8 sm:mb-10">
            <h3 className="font-sans text-[15px] sm:text-[16px] font-semibold text-[#162228]">
              Opiniones de pacientes en Real del Sol
            </h3>
            <p className="text-[13px] font-medium text-[#526066] tabular-nums">
              4.9 / 5 promedio verificado en Google
            </p>
          </div>

          <div className="flex gap-6 overflow-x-auto snap-x snap-mandatory pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-3 sm:gap-10 lg:gap-12 sm:overflow-visible no-scrollbar">
            {PATIENT_TESTIMONIALS.map((review) => (
              <blockquote
                key={review.id}
                className="min-w-[82%] sm:min-w-0 snap-start flex flex-col justify-between"
              >
                <div>
                  <span
                    aria-hidden="true"
                    className="block font-editorial text-[34px] leading-none text-[#1E9E8E]/55 select-none"
                  >
                    “
                  </span>
                  <p className="mt-2 text-[14px] sm:text-[15px] leading-[1.68] text-[#162228]">
                    {review.quote}
                  </p>
                </div>
                <footer className="mt-5">
                  <p className="text-[13px] sm:text-[13.5px] font-semibold text-[#162228]">
                    {review.author}
                  </p>
                  <p className="text-[12px] text-[#526066]">
                    {review.context} · {review.rating} / 5.0
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
