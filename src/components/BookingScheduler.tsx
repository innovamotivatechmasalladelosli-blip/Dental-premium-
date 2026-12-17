import { FormEvent } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CalendarPlus,
  Check,
  Clock,
  Download,
  MapPin,
  RefreshCw,
} from 'lucide-react';
import { CLINIC_INFO, TREATMENTS, TreatmentId, getTreatmentById } from '../data/clinicData';
import {
  BookingFormValues,
  BookingValidationErrors,
  ConfirmedBooking,
  PatientType,
  ScheduleDay,
  TimeSlot,
  buildGoogleCalendarUrl,
  buildIcsContent,
} from '../utils/bookingLogic';
import { ThreeWaveBackdrop } from './ThreeWaveBackdrop';

export type BookingStep = 1 | 2 | 3 | 'confirmed';

interface BookingSchedulerProps {
  step: BookingStep;
  selectedTreatmentId: TreatmentId;
  patientType: PatientType;
  scheduleDays: ScheduleDay[];
  selectedDayOffset: number;
  selectedTime: string | null;
  formValues: BookingFormValues;
  formErrors: BookingValidationErrors;
  confirmedBooking: ConfirmedBooking | null;
  onChangeStep: (step: BookingStep) => void;
  onSelectTreatment: (id: TreatmentId) => void;
  onChangePatientType: (type: PatientType) => void;
  onSelectDayOffset: (offset: number) => void;
  onSelectTime: (slot: TimeSlot) => void;
  onFormChange: (field: keyof BookingFormValues, value: string) => void;
  onSubmitBooking: () => void;
  onReschedule: () => void;
  onStartNewBooking: () => void;
}

export function BookingScheduler({
  step,
  selectedTreatmentId,
  patientType,
  scheduleDays,
  selectedDayOffset,
  selectedTime,
  formValues,
  formErrors,
  confirmedBooking,
  onChangeStep,
  onSelectTreatment,
  onChangePatientType,
  onSelectDayOffset,
  onSelectTime,
  onFormChange,
  onSubmitBooking,
  onReschedule,
  onStartNewBooking,
}: BookingSchedulerProps) {
  const selectedTreatment = getTreatmentById(selectedTreatmentId);
  const currentDay = scheduleDays[selectedDayOffset] ?? scheduleDays[0];
  const selectedSlotObj = currentDay?.slots.find((s) => s.time === selectedTime) ?? null;

  const stepIndex = step === 'confirmed' ? 4 : step;

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmitBooking();
  };

  const handleDownloadIcs = () => {
    if (!confirmedBooking) return;
    const icsData = buildIcsContent(confirmedBooking);
    const blob = new Blob([icsData], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cita-dental-premium-${confirmedBooking.referenceCode.toLowerCase()}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section
      id="agendar"
      className="relative overflow-hidden scroll-mt-24 bg-[#EEF3F3] px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-32"
    >
      {/* Subtle sculpted 3D glass wave flowing behind the scheduling section */}
      <ThreeWaveBackdrop
        variant="scheduler"
        className="absolute inset-x-0 top-0 h-[420px] opacity-70"
      />

      <div className="relative z-10 mx-auto max-w-[980px]">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="text-center max-w-xl mx-auto"
        >
          <p className="text-[12.5px] sm:text-[13px] font-medium text-[#1E9E8E]">
            Agenda en línea · Real del Sol
          </p>
          <h2 className="mt-2 font-editorial text-[1.8rem] sm:text-[clamp(2rem,3.2vw,2.75rem)] font-medium leading-[1.13] tracking-[-0.02em] text-[#162228]">
            Reserva tu espacio en tres pasos simples.
          </h2>
          <p className="mt-3 text-[14px] sm:text-[15.5px] leading-[1.6] text-[#526066]">
            Horarios reales, confirmación por WhatsApp y sin cargos por adelantado.
          </p>
        </motion.div>

        {/* Main White Porcelain Card */}
        <div className="mt-8 sm:mt-12 rounded-[22px] sm:rounded-[26px] bg-white border border-[#EAE4DC]/90 shadow-porcelain overflow-hidden">
          {/* Minimalist Progress Header — clean 3-col layout on mobile so nothing clips */}
          {step !== 'confirmed' && (
            <div className="border-b border-[#EAE4DC]/80 bg-[#FAF9F6]/65 px-3 py-3.5 sm:px-9 sm:py-5">
              <div className="grid grid-cols-3 gap-1.5 sm:flex sm:items-center sm:justify-between sm:gap-4">
                {[
                  { num: 1 as const, label: 'Tratamiento', shortLabel: 'Tratamiento' },
                  { num: 2 as const, label: 'Día y horario', shortLabel: 'Horario' },
                  { num: 3 as const, label: 'Confirmación', shortLabel: 'Confirmar' },
                ].map((item, idx) => {
                  const isActive = step === item.num;
                  const isCompleted = stepIndex > item.num;
                  const canJump =
                    item.num < stepIndex ||
                    (item.num === 2 && step === 1) ||
                    (item.num === 3 && Boolean(selectedTime));

                  return (
                    <div
                      key={item.num}
                      className="flex items-center justify-center sm:flex-1 sm:justify-start sm:gap-3 min-w-0"
                    >
                      <button
                        type="button"
                        disabled={!canJump && !isActive}
                        onClick={() => {
                          if (canJump) onChangeStep(item.num);
                        }}
                        className={`flex flex-col sm:flex-row items-center gap-1 sm:gap-2.5 text-center sm:text-left transition-colors min-w-0 ${
                          canJump ? 'cursor-pointer' : 'cursor-default'
                        }`}
                      >
                        <span
                          className={`flex h-6 w-6 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-full text-[11.5px] sm:text-[12.5px] font-semibold tabular-nums transition-colors ${
                            isActive
                              ? 'bg-[#0F3D4C] text-[#FAF9F6]'
                              : isCompleted
                                ? 'bg-[#E6F6F4] text-[#1E9E8E]'
                                : 'bg-[#EAE4DC]/80 text-[#526066]'
                          }`}
                        >
                          {isCompleted ? <Check size={13} strokeWidth={2} aria-hidden="true" /> : item.num}
                        </span>
                        <span
                          className={`text-[11.5px] sm:text-[14px] font-semibold leading-tight truncate ${
                            isActive
                              ? 'text-[#162228]'
                              : isCompleted
                                ? 'text-[#0F3D4C]'
                                : 'text-[#526066]'
                          }`}
                        >
                          <span className="sm:hidden">{item.shortLabel}</span>
                          <span className="hidden sm:inline">{item.label}</span>
                        </span>
                      </button>

                      {idx < 2 && (
                        <div
                          aria-hidden="true"
                          className={`hidden sm:block h-[1.5px] flex-1 rounded-full transition-colors ${
                            stepIndex > item.num ? 'bg-[#1E9E8E]/50' : 'bg-[#EAE4DC]'
                          }`}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 1: Choose Treatment & Patient Type */}
          {step === 1 && (
            <div className="p-5 sm:p-9 lg:p-11">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h3 className="font-sans text-[17px] sm:text-[19px] font-semibold text-[#162228]">
                    1. Elige tu tratamiento
                  </h3>
                  <p className="mt-1 text-[13px] sm:text-[14px] text-[#526066]">
                    Si no estás seguro, inicia con una Valoración y Diagnóstico Digital.
                  </p>
                </div>

                {/* Segmented Patient Type Control — fits cleanly within 390px */}
                <div
                  role="group"
                  aria-label="Tipo de paciente"
                  className="grid grid-cols-2 w-full sm:inline-flex sm:w-auto sm:self-start rounded-full bg-[#F4F1EC] p-1"
                >
                  <button
                    type="button"
                    aria-pressed={patientType === 'first_time'}
                    onClick={() => onChangePatientType('first_time')}
                    className={`rounded-full px-3 py-1.5 sm:px-3.5 sm:py-2 text-[12px] sm:text-[12.5px] font-semibold transition-all duration-150 text-center whitespace-nowrap cursor-pointer ${
                      patientType === 'first_time'
                        ? 'bg-[#0F3D4C] text-[#FAF9F6]'
                        : 'text-[#526066] hover:text-[#162228]'
                    }`}
                  >
                    Primera vez
                  </button>
                  <button
                    type="button"
                    aria-pressed={patientType === 'returning'}
                    onClick={() => onChangePatientType('returning')}
                    className={`rounded-full px-3 py-1.5 sm:px-3.5 sm:py-2 text-[12px] sm:text-[12.5px] font-semibold transition-all duration-150 text-center whitespace-nowrap cursor-pointer ${
                      patientType === 'returning'
                        ? 'bg-[#0F3D4C] text-[#FAF9F6]'
                        : 'text-[#526066] hover:text-[#162228]'
                    }`}
                  >
                    Paciente recurrente
                  </button>
                </div>
              </div>

              <div className="mt-5 sm:mt-7 grid grid-cols-1 gap-2.5 sm:gap-3.5 sm:grid-cols-2">
                {TREATMENTS.map((treatment) => {
                  const isSelected = treatment.id === selectedTreatmentId;
                  const isUrgent = Boolean(treatment.isUrgent);

                  return (
                    <button
                      key={treatment.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => onSelectTreatment(treatment.id)}
                      className={`group flex items-center justify-between gap-3 rounded-[15px] sm:rounded-[16px] px-4 py-3 sm:px-4.5 sm:py-3.5 text-left transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 ${
                        isSelected
                          ? isUrgent
                            ? 'bg-[#FEF2EE] ring-2 ring-[#D95D39] focus-visible:outline-[#D95D39]'
                            : 'bg-[#0F3D4C] text-[#FAF9F6] focus-visible:outline-[#0F3D4C]'
                          : isUrgent
                            ? 'bg-[#FEF2EE]/75 hover:bg-[#FEF2EE] focus-visible:outline-[#D95D39]'
                            : 'bg-[#FAF9F6] hover:bg-[#F4F1EC] focus-visible:outline-[#0F3D4C]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p
                          className={`text-[14px] sm:text-[15px] font-semibold leading-snug ${
                            isSelected && !isUrgent ? 'text-[#FAF9F6]' : 'text-[#162228]'
                          }`}
                        >
                          {treatment.name}
                        </p>
                        <p
                          className={`mt-0.5 text-[12px] sm:text-[12.5px] tabular-nums ${
                            isSelected && !isUrgent
                              ? 'text-[#FAF9F6]/75'
                              : isUrgent
                                ? 'text-[#B6411E]'
                                : 'text-[#526066]'
                          }`}
                        >
                          {treatment.durationLabel} · {treatment.priceRange}
                        </p>
                      </div>

                      <span
                        aria-hidden="true"
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                          isSelected
                            ? isUrgent
                              ? 'border-[#D95D39] bg-[#D95D39] text-white'
                              : 'border-[#FAF9F6] bg-[#FAF9F6] text-[#0F3D4C]'
                            : 'border-[#D6CEC2] bg-white'
                        }`}
                      >
                        {isSelected && <Check size={12} strokeWidth={2.5} />}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 pt-4 sm:mt-8 sm:pt-6 border-t border-[#EAE4DC] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
                <p className="text-[13px] sm:text-[13.5px] text-[#526066]">
                  Seleccionado:{' '}
                  <strong className="font-semibold text-[#162228]">
                    {selectedTreatment.name}
                  </strong>{' '}
                  <span className="tabular-nums">({selectedTreatment.durationLabel})</span>
                </p>

                <button
                  type="button"
                  onClick={() => onChangeStep(2)}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0F3D4C] px-6 py-3 sm:px-7 sm:py-3.5 text-[14px] sm:text-[14.5px] font-semibold text-[#FAF9F6] hover:bg-[#0B2E3A] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Elegir día y horario</span>
                  <ArrowRight size={16} strokeWidth={1.6} aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Real-Time Date & Slot Picker */}
          {step === 2 && currentDay && (
            <div className="p-4 sm:p-8 lg:p-10">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3">
                <div>
                  <h3 className="font-sans text-[17px] sm:text-[19px] font-semibold text-[#162228]">
                    2. Día y horario en tiempo real
                  </h3>
                  <p className="mt-0.5 sm:mt-1 text-[13px] sm:text-[14px] text-[#526066]">
                    {selectedTreatment.name} · {selectedTreatment.durationLabel}
                  </p>
                </div>

                {/* Availability Legend (explicit text + color for accessibility) */}
                <div className="flex flex-wrap items-center gap-3.5 text-[12px] sm:text-[12.5px] text-[#526066]">
                  <span className="inline-flex items-center gap-1.5">
                    <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#1E9E8E]" />
                    Varios espacios
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#D95D39]" />
                    Últimos horarios
                  </span>
                </div>
              </div>

              {/* Horizontal Date Strip */}
              <div
                role="tablist"
                aria-label="Seleccionar fecha"
                className="mt-4 sm:mt-6 flex gap-2 sm:gap-2.5 overflow-x-auto pb-1.5 no-scrollbar"
              >
                {scheduleDays.map((day) => {
                  const isSelected = day.dayOffset === selectedDayOffset;
                  const dotColor =
                    day.availabilityLevel === 'plenty'
                      ? 'bg-[#1E9E8E]'
                      : day.availabilityLevel === 'limited'
                        ? 'bg-[#D95D39]'
                        : 'bg-[#D6CEC2]';

                  return (
                    <button
                      key={day.dateKey}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => onSelectDayOffset(day.dayOffset)}
                      className={`flex min-w-[72px] sm:min-w-[92px] flex-1 flex-col items-center rounded-[15px] sm:rounded-[18px] px-2.5 py-2.5 sm:px-3 sm:py-3.5 transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F3D4C] ${
                        isSelected
                          ? 'bg-[#0F3D4C] text-[#FAF9F6] shadow-porcelain'
                          : 'bg-[#FAF9F6] text-[#162228] border border-[#EAE4DC] hover:border-[#0F3D4C]/40'
                      }`}
                    >
                      <span
                        className={`text-[11px] sm:text-[12px] font-medium ${
                          isSelected ? 'text-[#FAF9F6]/80' : 'text-[#526066]'
                        }`}
                      >
                        {day.weekdayShort}
                      </span>
                      <span className="mt-0.5 sm:mt-1 text-[18px] sm:text-[20px] font-semibold tabular-nums leading-none">
                        {day.dayNumber}
                      </span>
                      <span
                        className={`mt-0.5 sm:mt-1 text-[10.5px] sm:text-[11px] capitalize ${
                          isSelected ? 'text-[#FAF9F6]/70' : 'text-[#526066]'
                        }`}
                      >
                        {day.monthShort}
                      </span>
                      <span className="mt-1.5 sm:mt-2 inline-flex items-center gap-1">
                        <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
                        <span className="sr-only">
                          {day.availabilityLevel === 'plenty'
                            ? 'Varios espacios disponibles'
                            : 'Últimos horarios disponibles'}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Time Slots Grid — 3 compact columns on mobile */}
              <div className="mt-5 sm:mt-8">
                <div className="flex flex-wrap items-center justify-between gap-1.5 mb-3 sm:mb-4">
                  <p className="text-[13.5px] sm:text-[14px] font-semibold text-[#162228]">
                    Horarios para {currentDay.fullLabel}
                  </p>
                  <p className="text-[12px] sm:text-[12.5px] text-[#526066] tabular-nums">
                    {currentDay.isSunday
                      ? 'Dominical: 9:00 AM – 1:30 PM'
                      : 'Horario: 9:00 AM – 7:30 PM'}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2 sm:gap-3 md:grid-cols-5">
                  {currentDay.slots.map((slot) => {
                    const isSelected = selectedTime === slot.time;
                    const isOccupied = slot.status === 'occupied';
                    const isRescue = slot.status === 'rescue';

                    if (isOccupied) {
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          disabled
                          aria-label={`${slot.time} — Ocupado`}
                          className="flex flex-col items-center justify-center rounded-[13px] sm:rounded-[16px] border border-[#EAE4DC]/80 bg-[#F4F1EC]/75 px-2 py-2.5 sm:px-3 sm:py-3.5 text-[#526066]/45 cursor-not-allowed"
                        >
                          <span className="text-[13px] sm:text-[14px] font-medium tabular-nums line-through">
                            {slot.time}
                          </span>
                          <span className="mt-0.5 text-[10.5px] sm:text-[11px]">Ocupado</span>
                        </button>
                      );
                    }

                    if (isRescue) {
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => onSelectTime(slot)}
                          className={`flex flex-col items-center justify-center rounded-[13px] sm:rounded-[16px] px-1.5 py-2.5 sm:px-3 sm:py-3 transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E9E8E] ${
                            isSelected
                              ? 'bg-[#0F3D4C] text-[#FAF9F6] border-2 border-[#0F3D4C] shadow-porcelain'
                              : 'border-[1.5px] border-dashed border-[#1E9E8E] bg-[#E6F6F4]/45 text-[#0F3D4C] hover:bg-[#E6F6F4]'
                          }`}
                        >
                          <span className="text-[13px] sm:text-[14.5px] font-semibold tabular-nums">
                            {slot.time}
                          </span>
                          <span
                            className={`mt-0.5 text-[10px] sm:text-[11px] font-medium leading-tight text-center ${
                              isSelected ? 'text-[#E6F6F4]' : 'text-[#14796D]'
                            }`}
                          >
                            {slot.rescueNote}
                          </span>
                        </button>
                      );
                    }

                    return (
                      <button
                        key={slot.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => onSelectTime(slot)}
                        className={`flex flex-col items-center justify-center rounded-[13px] sm:rounded-[16px] px-2 py-2.5 sm:px-3 sm:py-3.5 transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F3D4C] ${
                          isSelected
                            ? 'bg-[#0F3D4C] text-[#FAF9F6] border border-[#0F3D4C] shadow-porcelain'
                            : 'bg-white text-[#162228] border border-[#D6CEC2] hover:border-[#0F3D4C] hover:bg-[#FAF9F6]'
                        }`}
                      >
                        <span className="text-[13px] sm:text-[14.5px] font-semibold tabular-nums">
                          {slot.time}
                        </span>
                        <span
                          className={`mt-0.5 text-[10.5px] sm:text-[11px] ${
                            isSelected ? 'text-[#FAF9F6]/80' : 'text-[#1E9E8E]'
                          }`}
                        >
                          Disponible
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Rescue Slot Micro-Explanation */}
                <p className="mt-4 text-[12.5px] leading-[1.55] text-[#526066]">
                  <strong className="font-semibold text-[#14796D]">Espacio de Rescate (borde punteado):</strong>{' '}
                  Horario liberado por lista prioritaria; recepción valida y confirma tu lugar por WhatsApp en máximo 10 minutos.
                </p>
              </div>

              <div className="mt-8 pt-6 border-t border-[#EAE4DC] flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onChangeStep(1)}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#D6CEC2] bg-white px-5 py-3 text-[14px] font-semibold text-[#162228] hover:bg-[#FAF9F6] transition-colors cursor-pointer"
                >
                  <ArrowLeft size={15} strokeWidth={1.6} aria-hidden="true" />
                  <span>Cambiar tratamiento</span>
                </button>

                <button
                  type="button"
                  disabled={!selectedTime}
                  onClick={() => onChangeStep(3)}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0F3D4C] px-7 py-3.5 text-[14.5px] font-semibold text-[#FAF9F6] hover:bg-[#0B2E3A] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>
                    {selectedTime ? `Continuar · ${selectedTime}` : 'Selecciona un horario'}
                  </span>
                  <ArrowRight size={16} strokeWidth={1.6} aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Express Confirmation Form + Clinical Summary Card */}
          {step === 3 && currentDay && (
            <div className="p-5 sm:p-8 lg:p-10">
              <h3 className="font-sans text-[19px] font-semibold text-[#162228]">
                3. Datos de confirmación express
              </h3>
              <p className="mt-1 text-[14px] text-[#526066]">
                Solo necesitamos estos datos para enviarte tu pase de cita y recordatorio por WhatsApp.
              </p>

              <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-12">
                {/* Express Form */}
                <form
                  onSubmit={handleFormSubmit}
                  noValidate
                  className="lg:col-span-7 flex flex-col gap-5"
                >
                  <div>
                    <label
                      htmlFor="booking-full-name"
                      className="block text-[13.5px] font-semibold text-[#162228]"
                    >
                      Nombre completo <span className="text-[#D95D39]">*</span>
                    </label>
                    <input
                      id="booking-full-name"
                      name="fullName"
                      type="text"
                      autoComplete="name"
                      placeholder="Ej. Sofía Hernández Morales"
                      value={formValues.fullName}
                      onChange={(e) => onFormChange('fullName', e.target.value)}
                      aria-invalid={Boolean(formErrors.fullName)}
                      aria-describedby={formErrors.fullName ? 'error-full-name' : undefined}
                      className={`mt-2 w-full rounded-[14px] border bg-[#FAF9F6]/60 px-4 py-3.5 text-[15px] text-[#162228] placeholder:text-[#526066]/55 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                        formErrors.fullName
                          ? 'border-[#D95D39] focus:ring-[#D95D39]/25'
                          : 'border-[#D6CEC2] focus:border-[#0F3D4C] focus:ring-[#0F3D4C]/15'
                      }`}
                    />
                    {formErrors.fullName && (
                      <p
                        id="error-full-name"
                        role="alert"
                        className="mt-1.5 text-[12.5px] font-medium text-[#B6411E]"
                      >
                        {formErrors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="booking-whatsapp"
                      className="block text-[13.5px] font-semibold text-[#162228]"
                    >
                      WhatsApp de contacto <span className="text-[#D95D39]">*</span>
                    </label>
                    <input
                      id="booking-whatsapp"
                      name="whatsapp"
                      type="tel"
                      autoComplete="tel"
                      placeholder="33 1234 5678"
                      value={formValues.whatsapp}
                      onChange={(e) => onFormChange('whatsapp', e.target.value)}
                      aria-invalid={Boolean(formErrors.whatsapp)}
                      aria-describedby={formErrors.whatsapp ? 'error-whatsapp' : undefined}
                      className={`mt-2 w-full rounded-[14px] border bg-[#FAF9F6]/60 px-4 py-3.5 text-[15px] tabular-nums text-[#162228] placeholder:text-[#526066]/55 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                        formErrors.whatsapp
                          ? 'border-[#D95D39] focus:ring-[#D95D39]/25'
                          : 'border-[#D6CEC2] focus:border-[#0F3D4C] focus:ring-[#0F3D4C]/15'
                      }`}
                    />
                    {formErrors.whatsapp && (
                      <p
                        id="error-whatsapp"
                        role="alert"
                        className="mt-1.5 text-[12.5px] font-medium text-[#B6411E]"
                      >
                        {formErrors.whatsapp}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="booking-email"
                      className="block text-[13.5px] font-semibold text-[#162228]"
                    >
                      Correo electrónico{' '}
                      <span className="font-normal text-[#526066]">(opcional)</span>
                    </label>
                    <input
                      id="booking-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="tu@correo.com"
                      value={formValues.email}
                      onChange={(e) => onFormChange('email', e.target.value)}
                      aria-invalid={Boolean(formErrors.email)}
                      aria-describedby={formErrors.email ? 'error-email' : undefined}
                      className={`mt-2 w-full rounded-[14px] border bg-[#FAF9F6]/60 px-4 py-3.5 text-[15px] text-[#162228] placeholder:text-[#526066]/55 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                        formErrors.email
                          ? 'border-[#D95D39] focus:ring-[#D95D39]/25'
                          : 'border-[#D6CEC2] focus:border-[#0F3D4C] focus:ring-[#0F3D4C]/15'
                      }`}
                    />
                    {formErrors.email && (
                      <p
                        id="error-email"
                        role="alert"
                        className="mt-1.5 text-[12.5px] font-medium text-[#B6411E]"
                      >
                        {formErrors.email}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 flex flex-col gap-3">
                    <button
                      type="submit"
                      className="w-full rounded-full bg-[#0F3D4C] px-7 py-4 text-[15px] font-semibold text-[#FAF9F6] shadow-porcelain hover:bg-[#0B2E3A] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F3D4C]"
                    >
                      Confirmar mi cita
                    </button>

                    <p className="text-[12.5px] leading-[1.55] text-[#526066] text-center">
                      Sin cargos por adelantado. Recibirás tu confirmación por WhatsApp y podrás reagendar fácilmente.
                    </p>

                    <button
                      type="button"
                      onClick={() => onChangeStep(2)}
                      className="mt-1 inline-flex items-center justify-center gap-1.5 text-[13.5px] font-medium text-[#526066] hover:text-[#0F3D4C] transition-colors cursor-pointer"
                    >
                      <ArrowLeft size={14} strokeWidth={1.6} aria-hidden="true" />
                      <span>Volver a elegir horario</span>
                    </button>
                  </div>
                </form>

                {/* Clinical Appointment Summary Card */}
                <aside
                  aria-label="Resumen de tu cita"
                  className="lg:col-span-5 rounded-[22px] bg-[#FAF9F6] border border-[#EAE4DC] p-6 flex flex-col justify-between"
                >
                  <div>
                    <p className="text-[12px] font-semibold tracking-[0.02em] text-[#1E9E8E]">
                      Resumen de tu cita clínica
                    </p>
                    <h4 className="mt-2 font-editorial text-[22px] font-medium leading-snug text-[#162228]">
                      {selectedTreatment.name}
                    </h4>
                    <p className="mt-1 text-[13px] text-[#526066]">
                      {patientType === 'first_time'
                        ? 'Primera vez en Clínica Dental Center'
                        : 'Paciente recurrente'}
                    </p>

                    <dl className="mt-6 space-y-4 border-t border-[#EAE4DC] pt-5 text-[14px]">
                      <div className="flex items-start gap-3">
                        <Calendar
                          size={17}
                          strokeWidth={1.5}
                          className="mt-0.5 shrink-0 text-[#0F3D4C]"
                          aria-hidden="true"
                        />
                        <div>
                          <dt className="text-[12px] text-[#526066]">Fecha y hora</dt>
                          <dd className="font-semibold text-[#162228] tabular-nums">
                            {currentDay.fullLabel} · {selectedTime}
                          </dd>
                          {selectedSlotObj?.status === 'rescue' && (
                            <p className="mt-0.5 text-[12px] font-medium text-[#14796D]">
                              Espacio prioritario · Confirmación en 10 min
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <Clock
                          size={17}
                          strokeWidth={1.5}
                          className="mt-0.5 shrink-0 text-[#0F3D4C]"
                          aria-hidden="true"
                        />
                        <div>
                          <dt className="text-[12px] text-[#526066]">Duración y estimado</dt>
                          <dd className="font-medium text-[#162228] tabular-nums">
                            {selectedTreatment.durationLabel} · {selectedTreatment.priceRange}
                          </dd>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <MapPin
                          size={17}
                          strokeWidth={1.5}
                          className="mt-0.5 shrink-0 text-[#0F3D4C]"
                          aria-hidden="true"
                        />
                        <div>
                          <dt className="text-[12px] text-[#526066]">Consultorio</dt>
                          <dd className="font-medium text-[#162228]">
                            C. Cometa 26, Real del Sol, C.P. 45654, Guadalajara
                          </dd>
                        </div>
                      </div>
                    </dl>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#EAE4DC] text-[12.5px] text-[#526066]">
                    Atención con la {CLINIC_INFO.specialist.name}
                  </div>
                </aside>
              </div>
            </div>
          )}

          {/* POST-BOOKING CONFIRMATION STATE */}
          {step === 'confirmed' && confirmedBooking && (
            <div className="p-6 sm:p-10 lg:p-12 text-center max-w-2xl mx-auto">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E6F6F4] text-[#1E9E8E]">
                <Check size={28} strokeWidth={2} aria-hidden="true" />
              </div>

              <p className="mt-5 text-[13px] font-semibold tracking-[0.02em] text-[#1E9E8E] tabular-nums">
                Folio de cita · {confirmedBooking.referenceCode}
              </p>

              <h3 className="mt-2 font-editorial text-[clamp(1.75rem,3vw,2.35rem)] font-medium leading-tight text-[#162228]">
                ¡Listo, {confirmedBooking.fullName.split(' ')[0]}! Tu espacio está reservado.
              </h3>

              <p className="mt-3 text-[15px] leading-[1.6] text-[#526066]">
                {confirmedBooking.slotStatus === 'rescue'
                  ? `Nuestro equipo confirmará tu espacio prioritario por WhatsApp al ${confirmedBooking.whatsapp} en menos de 10 minutos.`
                  : `Enviaremos el recordatorio y ubicación exacta a tu WhatsApp (${confirmedBooking.whatsapp}). Sin cargos por adelantado.`}
              </p>

              {/* Confirmed Clinical Pass Summary */}
              <div className="mt-8 rounded-[22px] bg-[#FAF9F6] border border-[#EAE4DC] p-6 text-left">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-[12px] text-[#526066]">Tratamiento</p>
                    <p className="mt-0.5 text-[15px] font-semibold text-[#162228]">
                      {getTreatmentById(confirmedBooking.treatmentId).name}
                    </p>
                  </div>
                  <div>
                    <p className="text-[12px] text-[#526066]">Fecha y horario</p>
                    <p className="mt-0.5 text-[15px] font-semibold text-[#0F3D4C] tabular-nums">
                      {confirmedBooking.dayLabel} · {confirmedBooking.time}
                    </p>
                  </div>
                  <div>
                    <p className="text-[12px] text-[#526066]">Especialista</p>
                    <p className="mt-0.5 text-[14px] font-medium text-[#162228]">
                      {CLINIC_INFO.specialist.name}
                    </p>
                  </div>
                  <div>
                    <p className="text-[12px] text-[#526066]">Ubicación</p>
                    <p className="mt-0.5 text-[14px] font-medium text-[#162228]">
                      C. Cometa 26, Real del Sol, C.P. 45654, Guadalajara
                    </p>
                  </div>
                </div>
              </div>

              {/* Calendar Export Actions */}
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
                <a
                  href={buildGoogleCalendarUrl(confirmedBooking)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[#0F3D4C] px-6 py-3.5 text-[14px] font-semibold text-[#FAF9F6] hover:bg-[#0B2E3A] transition-colors whitespace-nowrap"
                >
                  <CalendarPlus size={16} strokeWidth={1.6} aria-hidden="true" />
                  <span>Agregar a Google Calendar</span>
                </a>

                <button
                  type="button"
                  onClick={handleDownloadIcs}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-[#D6CEC2] bg-white px-6 py-3.5 text-[14px] font-semibold text-[#162228] hover:bg-[#FAF9F6] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Download size={16} strokeWidth={1.6} aria-hidden="true" />
                  <span>Apple Calendar (.ics)</span>
                </button>
              </div>

              {/* Reschedule & New Booking Controls */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[13.5px]">
                <button
                  type="button"
                  onClick={onReschedule}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#0F3D4C] hover:text-[#1E9E8E] transition-colors cursor-pointer"
                >
                  <RefreshCw size={14} strokeWidth={1.6} aria-hidden="true" />
                  <span>¿Necesitas cambiar tu horario?</span>
                </button>
                <button
                  type="button"
                  onClick={onStartNewBooking}
                  className="font-medium text-[#526066] hover:text-[#162228] transition-colors cursor-pointer"
                >
                  Agendar otra cita
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
