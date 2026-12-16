import { motion } from 'motion/react';
import { TRANQUILITY_PILLARS } from '../data/clinicData';

export function TranquilityStrip() {
  return (
    <section
      aria-label="Pilares de tranquilidad clínica"
      className="bg-[#0F3D4C] text-[#FAF9F6] px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24"
    >
      <div className="mx-auto max-w-[1200px]">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:gap-10 lg:grid-cols-4 lg:gap-14">
          {TRANQUILITY_PILLARS.map((pillar, idx) => (
            <motion.div
              key={pillar.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.45, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col gap-2"
            >
              <span className="text-[12px] font-semibold tracking-[0.08em] text-[#66D1C2] tabular-nums">
                0{idx + 1}
              </span>
              <h2 className="font-sans text-[15px] sm:text-[16.5px] font-semibold tracking-[0.005em] text-[#FAF9F6]">
                {pillar.title}
              </h2>
              <p className="text-[13px] sm:text-[14px] leading-[1.6] text-[#FAF9F6]/72">
                {pillar.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
