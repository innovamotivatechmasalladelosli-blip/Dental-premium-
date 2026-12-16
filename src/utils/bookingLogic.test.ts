import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildGoogleCalendarUrl,
  buildIcsContent,
  findNextRecommendedSlot,
  generateScheduleDays,
  getClinicOpenStatus,
  makeSlotKey,
  normalizeMexicanPhoneDigits,
  validateBookingForm,
} from './bookingLogic';

test('generateScheduleDays creates 7 days respecting weekday and Sunday schedules', () => {
  // Monday Dec 7, 2026
  const monday = new Date(2026, 11, 7, 10, 0, 0);
  const days = generateScheduleDays(monday);
  assert.equal(days.length, 7);
  assert.equal(days[0].weekdayShort, 'Hoy');
  assert.equal(days[1].weekdayShort, 'Mañana');

  const sunday = days.find((d) => d.isSunday);
  assert.ok(sunday, 'Expected a Sunday in 7-day range');
  assert.equal(sunday.slots.length, 4);
  assert.equal(sunday.slots[sunday.slots.length - 1].time, '12:30 PM');

  // Today weekday should include 4:00 PM rescue slot and 4:30 PM & 5:00 PM available
  const rescueSlot = days[0].slots.find((s) => s.time === '4:00 PM');
  assert.equal(rescueSlot?.status, 'rescue');
  const generalSlot = days[0].slots.find((s) => s.time === '4:30 PM');
  assert.equal(generalSlot?.status, 'available');
  const urgentSlot = days[0].slots.find((s) => s.time === '5:00 PM');
  assert.equal(urgentSlot?.status, 'available');
});

test('booked slots are immediately marked occupied in subsequent schedule generation', () => {
  const monday = new Date(2026, 11, 7, 10, 0, 0);
  const bookedKey = makeSlotKey('2026-12-07', '4:30 PM');
  const days = generateScheduleDays(monday, new Set([bookedKey]));

  const slot = days[0].slots.find((s) => s.time === '4:30 PM');
  assert.equal(slot?.status, 'occupied');

  const nextRecommended = findNextRecommendedSlot(days, false);
  assert.notEqual(nextRecommended.time, '4:30 PM');
});

test('getClinicOpenStatus reflects weekday and Sunday hours accurately', () => {
  const openWeekday = new Date(2026, 11, 7, 15, 0, 0); // Mon 3:00 PM
  assert.equal(getClinicOpenStatus(openWeekday).isOpen, true);
  assert.match(getClinicOpenStatus(openWeekday).label, /7:30 PM/);

  const openSunday = new Date(2026, 11, 13, 11, 0, 0); // Sun 11:00 AM
  assert.equal(getClinicOpenStatus(openSunday).isOpen, true);
  assert.match(getClinicOpenStatus(openSunday).label, /1:30 PM/);

  const closedSundayAfternoon = new Date(2026, 11, 13, 15, 0, 0); // Sun 3:00 PM
  assert.equal(getClinicOpenStatus(closedSundayAfternoon).isOpen, false);
});

test('validateBookingForm catches empty/invalid fields and accepts valid Mexican WhatsApp', () => {
  const emptyErrors = validateBookingForm({ fullName: '', whatsapp: '', email: '' });
  assert.ok(emptyErrors.fullName);
  assert.ok(emptyErrors.whatsapp);
  assert.equal(emptyErrors.email, undefined);

  const badPhoneAndEmail = validateBookingForm({
    fullName: 'Ana López',
    whatsapp: '33123',
    email: 'not-an-email',
  });
  assert.equal(badPhoneAndEmail.fullName, undefined);
  assert.ok(badPhoneAndEmail.whatsapp);
  assert.ok(badPhoneAndEmail.email);

  assert.equal(normalizeMexicanPhoneDigits('+52 33 2480 9120'), '3324809120');

  const valid = validateBookingForm({
    fullName: 'Ana Sofía López',
    whatsapp: '33 2480 9120',
    email: 'ana@ejemplo.mx',
  });
  assert.deepEqual(valid, {});
});

test('calendar generators output valid Google Calendar URL and ICS event content', () => {
  const booking = {
    referenceCode: 'DP-4821',
    treatmentId: 'limpieza' as const,
    patientType: 'first_time' as const,
    dateKey: '2026-12-07',
    dayLabel: 'Hoy, 7 dic',
    time: '4:30 PM',
    slotStatus: 'available' as const,
    fullName: 'Mariana Delgado',
    whatsapp: '33 2480 9120',
    createdAtIso: '2026-12-07T18:00:00.000Z',
  };

  const gcalUrl = buildGoogleCalendarUrl(booking);
  assert.ok(gcalUrl.startsWith('https://calendar.google.com/calendar/render?'));
  assert.match(gcalUrl, /20261207T163000%2F20261207T171500/);

  const ics = buildIcsContent(booking);
  assert.match(ics, /BEGIN:VCALENDAR/);
  assert.match(ics, /DTSTART:20261207T163000/);
  assert.match(ics, /DTEND:20261207T171500/);
  assert.match(ics, /DP-4821/);
});
