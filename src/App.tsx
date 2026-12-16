import { useEffect, useMemo, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { TranquilityStrip } from './components/TranquilityStrip';
import { TreatmentsCatalog } from './components/TreatmentsCatalog';
import { BookingScheduler, BookingStep } from './components/BookingScheduler';
import { SpecialistAndReviews } from './components/SpecialistAndReviews';
import { FaqAndPaymentsSection } from './components/FaqAndPaymentsSection';
import { LocationSection } from './components/LocationSection';
import { Footer } from './components/Footer';
import { ConciergeDental, ConciergeSuggestedSlot } from './components/ConciergeDental';
import { TreatmentId } from './data/clinicData';
import {
  BookingFormValues,
  BookingValidationErrors,
  ConfirmedBooking,
  PatientType,
  TimeSlot,
  findNextRecommendedSlot,
  generateBookingReference,
  generateScheduleDays,
  getClinicOpenStatus,
  makeSlotKey,
  validateBookingForm,
} from './utils/bookingLogic';

const STORAGE_KEY_BOOKED_SLOTS = 'dental_premium_booked_slots_v1';
const STORAGE_KEY_LAST_BOOKING = 'dental_premium_last_booking_v1';

function loadStoredBookedSlots(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_BOOKED_SLOTS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function loadLastConfirmedBooking(): ConfirmedBooking | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_LAST_BOOKING);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ConfirmedBooking;
    if (parsed && typeof parsed.referenceCode === 'string' && typeof parsed.time === 'string') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export default function App() {
  const [bookedSlotKeys, setBookedSlotKeys] = useState<string[]>(() => loadStoredBookedSlots());
  const [step, setStep] = useState<BookingStep>(1);
  const [selectedTreatmentId, setSelectedTreatmentId] = useState<TreatmentId>('valoracion');
  const [patientType, setPatientType] = useState<PatientType>('first_time');
  const [selectedDayOffset, setSelectedDayOffset] = useState<number>(0);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [formValues, setFormValues] = useState<BookingFormValues>({
    fullName: '',
    whatsapp: '',
    email: '',
  });
  const [formErrors, setFormErrors] = useState<BookingValidationErrors>({});
  const [confirmedBooking, setConfirmedBooking] = useState<ConfirmedBooking | null>(() =>
    loadLastConfirmedBooking()
  );

  // Sync booked slot keys to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_BOOKED_SLOTS, JSON.stringify(bookedSlotKeys));
    } catch {
      // Ignore storage quota errors
    }
  }, [bookedSlotKeys]);

  const bookedSet = useMemo(() => new Set(bookedSlotKeys), [bookedSlotKeys]);
  const scheduleDays = useMemo(() => generateScheduleDays(new Date(), bookedSet), [bookedSet]);
  const openStatus = useMemo(
    () => getClinicOpenStatus(new Date(), 'America/Mexico_City'),
    []
  );
  const nextGeneralSlot = useMemo(() => findNextRecommendedSlot(scheduleDays, false), [scheduleDays]);
  const nextUrgentSlot = useMemo(() => findNextRecommendedSlot(scheduleDays, true), [scheduleDays]);

  const scrollToScheduler = () => {
    const el = document.getElementById('agendar');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleBookPrimary = () => {
    if (step === 'confirmed') {
      setStep(1);
    }
    scrollToScheduler();
  };

  const handleBookUrgency = () => {
    setSelectedTreatmentId('urgencia');
    setSelectedDayOffset(nextUrgentSlot.dayOffset);
    setSelectedTime(nextUrgentSlot.time);
    setStep(2);
    scrollToScheduler();
  };

  const handleQuickReserveNextSlot = () => {
    setSelectedTreatmentId('limpieza');
    setSelectedDayOffset(nextGeneralSlot.dayOffset);
    setSelectedTime(nextGeneralSlot.time);
    setStep(2);
    scrollToScheduler();
  };

  const handleSelectTreatmentFromCatalog = (treatmentId: TreatmentId) => {
    setSelectedTreatmentId(treatmentId);
    const targetDay = scheduleDays[selectedDayOffset] ?? scheduleDays[0];
    const currentStillAvailable = targetDay?.slots.some(
      (s) => s.time === selectedTime && s.status !== 'occupied'
    );
    if (!currentStillAvailable) {
      const recommended = findNextRecommendedSlot(scheduleDays, treatmentId === 'urgencia');
      setSelectedDayOffset(recommended.dayOffset);
      setSelectedTime(recommended.time);
    }
    setStep(2);
    scrollToScheduler();
  };

  const handleSelectDayOffset = (offset: number) => {
    setSelectedDayOffset(offset);
    setSelectedTime(null);
  };

  const handleSelectTime = (slot: TimeSlot) => {
    if (slot.status === 'occupied') return;
    setSelectedTime(slot.time);
  };

  const handleFormChange = (field: keyof BookingFormValues, value: string) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmitBooking = () => {
    const errors = validateBookingForm(formValues);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const activeDay = scheduleDays[selectedDayOffset] ?? scheduleDays[0];
    if (!activeDay || !selectedTime) {
      setStep(2);
      return;
    }

    const activeSlot = activeDay.slots.find((s) => s.time === selectedTime);
    const booking: ConfirmedBooking = {
      referenceCode: generateBookingReference(),
      treatmentId: selectedTreatmentId,
      patientType,
      dateKey: activeDay.dateKey,
      dayLabel: activeDay.fullLabel,
      time: selectedTime,
      slotStatus: activeSlot?.status ?? 'available',
      fullName: formValues.fullName.trim(),
      whatsapp: formValues.whatsapp.trim(),
      email: formValues.email.trim() || undefined,
      createdAtIso: new Date().toISOString(),
    };

    const slotKey = makeSlotKey(activeDay.dateKey, selectedTime);
    setBookedSlotKeys((prev) => (prev.includes(slotKey) ? prev : [...prev, slotKey]));
    setConfirmedBooking(booking);
    try {
      window.localStorage.setItem(STORAGE_KEY_LAST_BOOKING, JSON.stringify(booking));
    } catch {
      // Ignore storage errors
    }
    setFormErrors({});
    setStep('confirmed');
  };

  const handleReschedule = () => {
    if (confirmedBooking) {
      const oldSlotKey = makeSlotKey(confirmedBooking.dateKey, confirmedBooking.time);
      setBookedSlotKeys((prev) => prev.filter((k) => k !== oldSlotKey));
      setSelectedTreatmentId(confirmedBooking.treatmentId);
      setPatientType(confirmedBooking.patientType);
      setFormValues({
        fullName: confirmedBooking.fullName,
        whatsapp: confirmedBooking.whatsapp,
        email: confirmedBooking.email ?? '',
      });
    }
    setSelectedTime(null);
    setStep(2);
  };

  const handleStartNewBooking = () => {
    setSelectedTreatmentId('valoracion');
    setSelectedDayOffset(0);
    setSelectedTime(null);
    setFormValues({ fullName: '', whatsapp: '', email: '' });
    setFormErrors({});
    setStep(1);
  };

  const handleReserveFromConcierge = (slot: ConciergeSuggestedSlot) => {
    setSelectedTreatmentId(slot.treatmentId);
    const targetDay = scheduleDays[slot.dayOffset] ?? scheduleDays[0];
    const matchingSlot = targetDay?.slots.find(
      (s) => s.time.toLowerCase() === slot.time.toLowerCase() && s.status !== 'occupied'
    );

    if (matchingSlot) {
      setSelectedDayOffset(targetDay.dayOffset);
      setSelectedTime(matchingSlot.time);
      setStep(3);
    } else {
      const fallback = findNextRecommendedSlot(scheduleDays, Boolean(slot.isUrgent));
      setSelectedDayOffset(fallback.dayOffset);
      setSelectedTime(fallback.time);
      setStep(2);
    }

    scrollToScheduler();
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#162228]">
      <Navbar
        openStatus={openStatus}
        onBookClick={handleBookPrimary}
        onUrgencyClick={handleBookUrgency}
      />

      <main>
        <HeroSection
          nextSlotSummary={nextGeneralSlot}
          onBookPrimary={handleBookPrimary}
          onBookUrgency={handleBookUrgency}
          onQuickReserveNextSlot={handleQuickReserveNextSlot}
        />

        <TranquilityStrip />

        <TreatmentsCatalog
          selectedTreatmentId={selectedTreatmentId}
          onSelectTreatment={handleSelectTreatmentFromCatalog}
        />

        <BookingScheduler
          step={step}
          selectedTreatmentId={selectedTreatmentId}
          patientType={patientType}
          scheduleDays={scheduleDays}
          selectedDayOffset={selectedDayOffset}
          selectedTime={selectedTime}
          formValues={formValues}
          formErrors={formErrors}
          confirmedBooking={confirmedBooking}
          onChangeStep={setStep}
          onSelectTreatment={setSelectedTreatmentId}
          onChangePatientType={setPatientType}
          onSelectDayOffset={handleSelectDayOffset}
          onSelectTime={handleSelectTime}
          onFormChange={handleFormChange}
          onSubmitBooking={handleSubmitBooking}
          onReschedule={handleReschedule}
          onStartNewBooking={handleStartNewBooking}
        />

        <SpecialistAndReviews />

        <FaqAndPaymentsSection />

        <LocationSection />
      </main>

      <Footer />

      <ConciergeDental
        scheduleDays={scheduleDays}
        nextUrgentSlot={nextUrgentSlot}
        nextGeneralSlot={nextGeneralSlot}
        onReserveSuggestedSlot={handleReserveFromConcierge}
        onJumpToScheduler={handleBookPrimary}
      />
    </div>
  );
}
