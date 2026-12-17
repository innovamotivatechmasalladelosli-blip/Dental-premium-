import { TreatmentId, getTreatmentById } from '../data/clinicData';

export type PatientType = 'first_time' | 'returning';
export type SlotStatus = 'available' | 'occupied' | 'rescue';
export type DayAvailabilityLevel = 'plenty' | 'limited' | 'full';

export interface TimeSlot {
  id: string;
  time: string;
  hour24: number;
  minute: number;
  status: SlotStatus;
  rescueNote?: string;
}

export interface ScheduleDay {
  dayOffset: number;
  dateKey: string;
  weekdayShort: string;
  dayNumber: string;
  monthShort: string;
  fullLabel: string;
  isSunday: boolean;
  availabilityLevel: DayAvailabilityLevel;
  availableCount: number;
  slots: TimeSlot[];
}

export interface BookingFormValues {
  fullName: string;
  whatsapp: string;
  email: string;
}

export interface BookingValidationErrors {
  fullName?: string;
  whatsapp?: string;
  email?: string;
}

export interface ConfirmedBooking {
  referenceCode: string;
  treatmentId: TreatmentId;
  patientType: PatientType;
  dateKey: string;
  dayLabel: string;
  time: string;
  slotStatus: SlotStatus;
  fullName: string;
  whatsapp: string;
  email?: string;
  createdAtIso: string;
}

const WEEKDAYS_ES = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const MONTHS_ES = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
];

const WEEKDAY_SLOTS: Array<{ time: string; hour24: number; minute: number }> = [
  { time: '9:30 AM', hour24: 9, minute: 30 },
  { time: '10:30 AM', hour24: 10, minute: 30 },
  { time: '11:00 AM', hour24: 11, minute: 0 },
  { time: '12:00 PM', hour24: 12, minute: 0 },
  { time: '1:30 PM', hour24: 13, minute: 30 },
  { time: '4:00 PM', hour24: 16, minute: 0 },
  { time: '4:30 PM', hour24: 16, minute: 30 },
  { time: '5:00 PM', hour24: 17, minute: 0 },
  { time: '6:00 PM', hour24: 18, minute: 0 },
  { time: '6:30 PM', hour24: 18, minute: 30 },
];

const SUNDAY_SLOTS: Array<{ time: string; hour24: number; minute: number }> = [
  { time: '9:30 AM', hour24: 9, minute: 30 },
  { time: '10:30 AM', hour24: 10, minute: 30 },
  { time: '11:30 AM', hour24: 11, minute: 30 },
  { time: '12:30 PM', hour24: 12, minute: 30 },
];

export function formatDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function makeSlotKey(dateKey: string, time: string): string {
  return `${dateKey}|${time}`;
}

export function generateScheduleDays(
  referenceDate: Date = new Date(),
  bookedSlotKeys: ReadonlySet<string> = new Set()
): ScheduleDay[] {
  const days: ScheduleDay[] = [];

  for (let offset = 0; offset < 7; offset++) {
    const d = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth(),
      referenceDate.getDate() + offset
    );
    const dateKey = formatDateKey(d);
    const dayOfWeek = d.getDay();
    const isSunday = dayOfWeek === 0;
    const baseTemplate = isSunday ? SUNDAY_SLOTS : WEEKDAY_SLOTS;

    const slots: TimeSlot[] = baseTemplate.map((item, idx) => {
      const slotKey = makeSlotKey(dateKey, item.time);
      if (bookedSlotKeys.has(slotKey)) {
        return {
          id: slotKey,
          time: item.time,
          hour24: item.hour24,
          minute: item.minute,
          status: 'occupied',
        };
      }

      // Deterministic, realistic clinic occupancy pattern
      let status: SlotStatus = 'available';
      let rescueNote: string | undefined;

      if (offset === 0) {
        if (isSunday) {
          if (item.time === '9:30 AM') status = 'occupied';
          if (item.time === '11:30 AM') {
            status = 'rescue';
            rescueNote = 'Confirmación en 10 min';
          }
        } else {
          // Today weekday/Saturday: 4:30 PM & 5:00 PM available, 4:00 PM rescue, some morning slots busy
          if (
            item.time === '9:30 AM' ||
            item.time === '12:00 PM' ||
            item.time === '1:30 PM' ||
            item.time === '6:00 PM'
          ) {
            status = 'occupied';
          } else if (item.time === '4:00 PM') {
            status = 'rescue';
            rescueNote = 'Confirmación en 10 min';
          }
        }
      } else if (offset === 1) {
        if (!isSunday && (item.time === '10:30 AM' || item.time === '12:00 PM' || item.time === '6:30 PM')) {
          status = 'occupied';
        } else if (!isSunday && item.time === '4:00 PM') {
          status = 'rescue';
          rescueNote = 'Confirmación en 10 min';
        } else if (isSunday && item.time === '10:30 AM') {
          status = 'occupied';
        }
      } else {
        // Days 2-6: varied realistic availability
        const hash = (offset * 7 + idx * 3) % 5;
        if (hash === 0 || (offset === 2 && idx % 2 === 1 && idx < 7)) {
          status = 'occupied';
        } else if (!isSunday && item.time === '4:00 PM') {
          status = 'rescue';
          rescueNote = 'Confirmación en 10 min';
        }
      }

      return {
        id: slotKey,
        time: item.time,
        hour24: item.hour24,
        minute: item.minute,
        status,
        rescueNote,
      };
    });

    const availableCount = slots.filter(
      (s) => s.status === 'available' || s.status === 'rescue'
    ).length;

    const availabilityLevel: DayAvailabilityLevel =
      availableCount === 0
        ? 'full'
        : availableCount <= 3 || offset === 2
          ? 'limited'
          : 'plenty';

    const weekdayShort =
      offset === 0 ? 'Hoy' : offset === 1 ? 'Mañana' : WEEKDAYS_ES[dayOfWeek];
    const dayNumber = String(d.getDate());
    const monthShort = MONTHS_ES[d.getMonth()];
    const fullLabel =
      offset === 0
        ? `Hoy, ${dayNumber} ${monthShort}`
        : offset === 1
          ? `Mañana, ${dayNumber} ${monthShort}`
          : `${WEEKDAYS_ES[dayOfWeek]} ${dayNumber} ${monthShort}`;

    days.push({
      dayOffset: offset,
      dateKey,
      weekdayShort,
      dayNumber,
      monthShort,
      fullLabel,
      isSunday,
      availabilityLevel,
      availableCount,
      slots,
    });
  }

  return days;
}

export interface ClinicOpenStatus {
  isOpen: boolean;
  label: string;
}

export function getClinicOpenStatus(
  referenceDate: Date = new Date(),
  timeZone?: string
): ClinicOpenStatus {
  let day = referenceDate.getDay();
  let hour = referenceDate.getHours();
  let minute = referenceDate.getMinutes();

  if (timeZone) {
    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone,
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).formatToParts(referenceDate);

      const weekdayStr = parts.find((p) => p.type === 'weekday')?.value;
      const hourStr = parts.find((p) => p.type === 'hour')?.value;
      const minuteStr = parts.find((p) => p.type === 'minute')?.value;

      const weekdayMap: Record<string, number> = {
        Sun: 0,
        Mon: 1,
        Tue: 2,
        Wed: 3,
        Thu: 4,
        Fri: 5,
        Sat: 6,
      };
      if (weekdayStr && weekdayStr in weekdayMap) {
        day = weekdayMap[weekdayStr];
      }
      if (hourStr) hour = Number(hourStr) % 24;
      if (minuteStr) minute = Number(minuteStr);
    } catch {
      // Fallback to local clock
    }
  }

  const totalMinutes = hour * 60 + minute;

  const openMinutes = 9 * 60; // 9:00 AM
  const closeMinutes = day === 0 ? 13 * 60 + 30 : 19 * 60 + 30; // Sun 1:30 PM, Mon-Sat 7:30 PM

  if (totalMinutes >= openMinutes && totalMinutes < closeMinutes) {
    return {
      isOpen: true,
      label: day === 0 ? 'Abierto hoy · Hasta 1:30 PM' : 'Abierto hoy · Hasta 7:30 PM',
    };
  }

  if (totalMinutes < openMinutes) {
    return {
      isOpen: false,
      label: 'Abre hoy · 9:00 AM',
    };
  }

  return {
    isOpen: false,
    label: 'Abre mañana · 9:00 AM',
  };
}

export function findNextRecommendedSlot(
  days: ScheduleDay[],
  preferUrgent = false
): { dayOffset: number; dateKey: string; dayLabel: string; time: string } {
  const preferredTimes = preferUrgent
    ? ['5:00 PM', '4:00 PM', '4:30 PM', '6:30 PM', '10:30 AM']
    : ['4:30 PM', '10:30 AM', '11:00 AM', '5:00 PM', '9:30 AM'];

  for (const day of days) {
    for (const target of preferredTimes) {
      const found = day.slots.find(
        (s) => s.time === target && (s.status === 'available' || s.status === 'rescue')
      );
      if (found) {
        return {
          dayOffset: day.dayOffset,
          dateKey: day.dateKey,
          dayLabel: day.dayOffset === 0 ? 'Hoy' : day.fullLabel,
          time: found.time,
        };
      }
    }
    const anyAvailable = day.slots.find(
      (s) => s.status === 'available' || s.status === 'rescue'
    );
    if (anyAvailable) {
      return {
        dayOffset: day.dayOffset,
        dateKey: day.dateKey,
        dayLabel: day.dayOffset === 0 ? 'Hoy' : day.fullLabel,
        time: anyAvailable.time,
      };
    }
  }

  const fallbackDay = days[0];
  return {
    dayOffset: 0,
    dateKey: fallbackDay?.dateKey ?? formatDateKey(new Date()),
    dayLabel: 'Hoy',
    time: preferUrgent ? '5:00 PM' : '4:30 PM',
  };
}

export function normalizeMexicanPhoneDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('52')) {
    return digits.slice(2);
  }
  if (digits.length === 13 && digits.startsWith('521')) {
    return digits.slice(3);
  }
  return digits;
}

export function validateBookingForm(values: BookingFormValues): BookingValidationErrors {
  const errors: BookingValidationErrors = {};
  const trimmedName = values.fullName.trim();
  const phoneDigits = normalizeMexicanPhoneDigits(values.whatsapp);
  const trimmedEmail = values.email.trim();

  if (!trimmedName) {
    errors.fullName = 'Ingresa tu nombre completo para registrar tu cita.';
  } else if (trimmedName.length < 3) {
    errors.fullName = 'Escribe tu nombre y al menos un apellido.';
  }

  if (!values.whatsapp.trim()) {
    errors.whatsapp = 'Necesitamos tu WhatsApp para enviarte la confirmación.';
  } else if (phoneDigits.length !== 10) {
    errors.whatsapp = 'Ingresa un número de WhatsApp válido de 10 dígitos (ej. 33 1234 5678).';
  }

  if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    errors.email = 'El correo electrónico no tiene un formato válido.';
  }

  return errors;
}

export function generateBookingReference(seed = Date.now()): string {
  const num = 1000 + (Math.abs(seed) % 9000);
  return `DP-${num}`;
}

export function parseSlotStartDate(dateKey: string, time: string): Date {
  const [yearStr, monthStr, dayStr] = dateKey.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr) - 1;
  const day = Number(dayStr);

  const match = time.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  let hour = 10;
  let minute = 0;
  if (match) {
    hour = Number(match[1]);
    minute = Number(match[2]);
    const period = match[3].toUpperCase();
    if (period === 'PM' && hour !== 12) hour += 12;
    if (period === 'AM' && hour === 12) hour = 0;
  }
  return new Date(year, month, day, hour, minute, 0);
}

function formatIcsTimestamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}T${pad(date.getHours())}${pad(date.getMinutes())}00`;
}

export function buildGoogleCalendarUrl(booking: ConfirmedBooking): string {
  const treatment = getTreatmentById(booking.treatmentId);
  const start = parseSlotStartDate(booking.dateKey, booking.time);
  const end = new Date(start.getTime() + treatment.durationMinutes * 60_000);

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `Cita Clínica Dental Center: ${treatment.shortName}`,
    dates: `${formatIcsTimestamp(start)}/${formatIcsTimestamp(end)}`,
    details: `Folio: ${booking.referenceCode}\nPaciente: ${booking.fullName}\nServicio: ${treatment.name}\nSin cargos por adelantado.`,
    location:
      'Clínica Dental Center, Plaza TCI, Av. Estrella #248 Local 4, Fracc. Real del Sol, C.P. 45654, Tlajomulco de Zúñiga, Jalisco',
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function buildIcsContent(booking: ConfirmedBooking): string {
  const treatment = getTreatmentById(booking.treatmentId);
  const start = parseSlotStartDate(booking.dateKey, booking.time);
  const end = new Date(start.getTime() + treatment.durationMinutes * 60_000);

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Clínica Dental Center//Agendamiento Real del Sol//ES',
    'BEGIN:VEVENT',
    `UID:${booking.referenceCode}@dentalpremium.mx`,
    `DTSTART:${formatIcsTimestamp(start)}`,
    `DTEND:${formatIcsTimestamp(end)}`,
    `SUMMARY:Cita Clínica Dental Center — ${treatment.shortName}`,
    `DESCRIPTION:Folio ${booking.referenceCode}. Paciente: ${booking.fullName}. Servicio: ${treatment.name}.`,
    'LOCATION:Plaza TCI, Av. Estrella #248 Local 4, Fracc. Real del Sol, C.P. 45654, Tlajomulco de Zúñiga, Jalisco',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}
