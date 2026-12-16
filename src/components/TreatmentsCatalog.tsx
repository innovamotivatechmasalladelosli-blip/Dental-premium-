import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { TREATMENTS, TreatmentCategory, TreatmentId } from '../data/clinicData';

interface TreatmentsCatalogProps {
  selectedTreatmentId: TreatmentId;
  onSelectTreatment: (treatmentId: TreatmentId) => void;
}

type CategoryFilter = 'todos' | TreatmentCategory;

const FILTER_TABS: Array<{ id: CategoryFilter; label: string }> = [
  { id: 'todos', label: 'Todos' },
  { id: 'prevencion', label: 'Prevención' },
  { id: 'estetica', label: 'Estética y Ortodoncia' },
  { id: 'urgencia', label: 'Urgencias' },
];

export function TreatmentsCatalog({
  selectedTreatmentId,
  onSelectTreatment,
}: TreatmentsCatalogProps) {
  const [activeFilter, setActiveFilter] = useState<CategoryFilter>('todos');

  const visibleTreatments =
    activeFilter === 'todos'
      ? TREATMENTS
      : TREATMENTS.filter((t) => t.category === activeFilter);

  return (
    <section
      id="tratamientos"
      className="scroll-mt-24 px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-32 bg-[#FAF9F6]"
    >
      <div className="mx-auto max-w-[1100px]">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 sm:gap-8"
        >
          <div className="max-w-xl">
            <p className="text-[12.5px] sm:text-[13px] font-medium text-[#1E9E8E]">
              Tratamientos y precios transparentes
            </p>
            <h2 className="mt-2 font-editorial text-[1.85rem] sm:text-[clamp(2rem,3.2vw,2.8rem)] font-medium leading-[1.12] tracking-[-0.022em] text-[#162228]">
              Odontología conservadora, clara desde tu primera visita.
            </h2>
          </div>

          {/* Minimalist category filter */}
          <div
            role="tablist"
            aria-label="Filtrar tratamientos"
            className="flex flex-wrap items-center gap-1.5"
          >
            {FILTER_TABS.map((tab) => {
              const active = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveFilter(tab.id)}
                  className={`rounded-full px-3.5 py-1.5 text-[12.5px] sm:text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#0F3D4C] text-[#FAF9F6]'
                      : 'text-[#526066] hover:bg-[#EAE4DC]/70 hover:text-[#162228]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Clean Architectural Editorial Index — zero card clutter, effortless vertical scanning */}
        <div className="mt-10 sm:mt-14 divide-y divide-[#E5DFD6] border-y border-[#E5DFD6]">
          {visibleTreatments.map((treatment, idx) => {
            const isSelected = treatment.id === selectedTreatmentId;
            const isUrgent = Boolean(treatment.isUrgent);

            return (
              <motion.article
                key={treatment.id}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.03, ease: [0.16, 1, 0.3, 1] }}
                className={`group grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-start md:items-center py-6 sm:py-7 px-3 sm:px-5 -mx-3 sm:-mx-5 rounded-[18px] transition-colors duration-150 ${
                  isUrgent
                    ? 'bg-[#FEF2EE]/70 hover:bg-[#FEF2EE]'
                    : isSelected
                      ? 'bg-white/90'
                      : 'hover:bg-[#F4F1EC]/65'
                }`}
              >
                {/* Title & calm 1-line summary */}
                <div className="md:col-span-6 lg:col-span-7">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h3 className="font-sans text-[17px] sm:text-[19px] font-semibold tracking-[-0.015em] text-[#162228]">
                      {treatment.name}
                    </h3>
                    <span
                      className={`text-[12.5px] tabular-nums ${
                        isUrgent ? 'font-semibold text-[#B6411E]' : 'text-[#526066]'
                      }`}
                    >
                      {treatment.durationLabel}
                    </span>
                  </div>
                  <p className="mt-1.5 max-w-[54ch] text-[13.5px] sm:text-[14.5px] leading-[1.6] text-[#526066]">
                    {treatment.description}
                  </p>
                </div>

                {/* Price */}
                <div className="md:col-span-3 lg:col-span-3 md:text-right">
                  <p
                    className={`text-[15px] sm:text-[16px] font-semibold tabular-nums ${
                      isUrgent ? 'text-[#B6411E]' : 'text-[#0F3D4C]'
                    }`}
                  >
                    {treatment.priceRange}
                  </p>
                </div>

                {/* Single clean action */}
                <div className="md:col-span-3 lg:col-span-2 md:flex md:justify-end">
                  <button
                    type="button"
                    onClick={() => onSelectTreatment(treatment.id)}
                    aria-label={`Ver horarios disponibles para ${treatment.name}`}
                    className={`inline-flex items-center gap-1.5 text-[13.5px] sm:text-[14px] font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 rounded-md ${
                      isUrgent
                        ? 'text-[#B6411E] hover:text-[#8E2F13] focus-visible:outline-[#D95D39]'
                        : 'text-[#0F3D4C] hover:text-[#1E9E8E] focus-visible:outline-[#0F3D4C]'
                    }`}
                  >
                    <span>Elegir horario</span>
                    <ArrowRight
                      size={15}
                      strokeWidth={1.6}
                      aria-hidden="true"
                      className="transition-transform duration-150 group-hover:translate-x-0.5"
                    />
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
