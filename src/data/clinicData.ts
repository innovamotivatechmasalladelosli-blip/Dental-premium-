export type TreatmentId =
  | 'valoracion'
  | 'limpieza'
  | 'resinas'
  | 'ortodoncia'
  | 'blanqueamiento'
  | 'urgencia';

export type TreatmentCategory = 'prevencion' | 'estetica' | 'urgencia';

export interface Treatment {
  id: TreatmentId;
  category: TreatmentCategory;
  name: string;
  shortName: string;
  durationLabel: string;
  durationMinutes: number;
  priceRange: string;
  description: string;
  includes: string[];
  isUrgent?: boolean;
}

export interface TranquilityPillar {
  id: string;
  title: string;
  description: string;
}

export interface PatientTestimonial {
  id: string;
  author: string;
  context: string;
  rating: string;
  quote: string;
}

export interface ClinicFaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface VisitStep {
  step: string;
  title: string;
  detail: string;
}

const BASE_URL =
  (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/';

export const CLINIC_IMAGES = {
  heroSuite: `${BASE_URL}images/consultorio-fachada.jpg`,
  specialistPortrait: `${BASE_URL}images/doctor-avatar-3d.jpg`,
} as const;

export const CLINIC_INFO = {
  name: 'Clínica Dental Center',
  locationShort: 'Real del Sol, Tlajomulco',
  locationFull:
    'Plaza TCI, Av. Estrella #248 Local 4, Fracc. Real del Sol, C.P. 45654, Tlajomulco de Zúñiga, Jalisco',
  accessReference:
    'Ingresando por Av. Concepción del Valle y Av. Puerta del Sol, a dos minutos de Centrocity La Estrella.',
  whatsappDisplay: '+52 33 1716 3559',
  whatsappHref:
    'https://wa.me/523317163559?text=Hola%20Dental%20Premium%2C%20me%20gustar%C3%ADa%20confirmar%20informaci%C3%B3n%20sobre%20una%20cita.',
  phoneHref: 'tel:+523317163559',
  mapsHref:
    'https://www.google.com/maps/search/?api=1&query=Avenida+Estrella+Real+del+Sol+45654+Tlajomulco+de+Z%C3%BA%C3%B1iga+Jalisco',
  hoursWeekdays: '9:00 AM – 7:30 PM',
  hoursSunday: '9:00 AM – 1:30 PM',
  paymentMethods: [
    'Efectivo',
    'Tarjetas Visa, Mastercard y Amex',
    'Transferencia SPEI',
    'Facturación fiscal disponible',
  ],
  specialist: {
    name: 'Dra. Elena Ramírez',
    role: 'Cirujana Dentista · Odontología Estética y Rehabilitación',
    license: 'Cédula Profesional 11842930',
    university: 'Universidad de Guadalajara · Posgrado en Odontología Restauradora',
    focusAreas: [
      'Odontología preventiva y familiar',
      'Restauración estética conservadora',
      'Atención gentil para niños y pacientes nerviosos',
    ],
    philosophy:
      'Creemos que visitar al dentista debe ser un momento tranquilo, claro y libre de dolor. Explicamos cada paso antes de comenzar, utilizamos anestesia tópica de acción suave y respetamos siempre tu ritmo, ya sea en tu primera revisión o en la atención de tus hijos.',
  },
} as const;

export const TREATMENTS: Treatment[] = [
  {
    id: 'valoracion',
    category: 'prevencion',
    name: 'Valoración y Diagnóstico Digital',
    shortName: 'Valoración Digital',
    durationLabel: '30 min',
    durationMinutes: 30,
    priceRange: '$350 MXN',
    description:
      'Revisión completa para conocer el estado real de tu salud bucal antes de tomar cualquier decisión.',
    includes: [
      'Exploración integral y evaluación con cámara intraoral',
      'Plan de tratamiento y presupuesto claro por escrito',
    ],
  },
  {
    id: 'limpieza',
    category: 'prevencion',
    name: 'Limpieza Dental Ultrasónica',
    shortName: 'Limpieza Ultrasónica',
    durationLabel: '45 min',
    durationMinutes: 45,
    priceRange: '$750 – $950 MXN',
    description:
      'Eliminación suave de sarro y manchas superficiales con ultrasonido que cuida tus encías sin sensibilidad.',
    includes: [
      'Profilaxis ultrasónica indolora y pulido de esmalte',
      'Revisión periodontal y aplicación de flúor',
    ],
  },
  {
    id: 'resinas',
    category: 'estetica',
    name: 'Resinas Estéticas',
    shortName: 'Resinas Estéticas',
    durationLabel: '60 min',
    durationMinutes: 60,
    priceRange: 'Desde $950 MXN',
    description:
      'Restauraciones discretas igualadas al tono exacto de tu esmalte natural para devolver fuerza y armonía.',
    includes: [
      'Anestesia tópica previa y resina compuesta de alta resistencia',
      'Ajuste de mordida y pulido brillante natural',
    ],
  },
  {
    id: 'ortodoncia',
    category: 'estetica',
    name: 'Ortodoncia y Alineación',
    shortName: 'Ortodoncia',
    durationLabel: '45 min',
    durationMinutes: 45,
    priceRange: 'Valoración $350 MXN',
    description:
      'Seguimiento preciso con brackets estéticos o convencionales y citas de control mensual puntuales.',
    includes: [
      'Diagnóstico de mordida y plan estimado de duración',
      'Opciones de mensualidades accesibles sin sorpresas',
    ],
  },
  {
    id: 'blanqueamiento',
    category: 'estetica',
    name: 'Blanqueamiento Clínico Seguro',
    shortName: 'Blanqueamiento',
    durationLabel: '60 min',
    durationMinutes: 60,
    priceRange: '$2,400 MXN',
    description:
      'Aclaramiento controlado en consultorio que respeta la estructura del esmalte y minimiza sensibilidad.',
    includes: [
      'Protección gingival profesional y gel de grado clínico',
      'Tratamiento desensibilizante al finalizar la sesión',
    ],
  },
  {
    id: 'urgencia',
    category: 'urgencia',
    name: 'Urgencia Dental / Dolor Agudo',
    shortName: 'Urgencia Dental',
    durationLabel: '30 min · Prioridad',
    durationMinutes: 30,
    priceRange: 'Consulta $550 MXN',
    description:
      'Atención prioritaria el mismo día para aliviar dolor intenso, inflamación, infección o fracturas.',
    includes: [
      'Diagnóstico inmediato y manejo prioritario del dolor',
      'Estabilización clínica el mismo día y receta si se requiere',
    ],
    isUrgent: true,
  },
];

export const TRANQUILITY_PILLARS: TranquilityPillar[] = [
  {
    id: 'diagnostico',
    title: 'Diagnóstico Digital',
    description: 'Evaluación clara y sin sorpresas antes de iniciar cualquier procedimiento.',
  },
  {
    id: 'esterilizacion',
    title: 'Esterilización Hospitalaria',
    description: 'Instrumental sellado, trazable y abierto frente a cada paciente.',
  },
  {
    id: 'trato',
    title: 'Trato Gentil y Sin Prisas',
    description: 'Explicación paso a paso pensada para pacientes nerviosos y niños.',
  },
  {
    id: 'transparencia',
    title: 'Transparencia Total',
    description: 'Presupuesto claro por escrito desde la primera valoración.',
  },
];

export const PATIENT_TESTIMONIALS: PatientTestimonial[] = [
  {
    id: 't1',
    author: 'Mariana Delgado',
    context: 'Vecina de Real del Sol · Limpieza y resina',
    rating: '5.0',
    quote:
      'Tenía años posponiendo ir al dentista por nervios. La Dra. Elena me explicó todo con muchísima calma, no sentí nada de dolor y respetaron exactamente mi hora.',
  },
  {
    id: 't2',
    author: 'Carlos Mendoza',
    context: 'Tlajomulco · Urgencia el mismo día',
    rating: '5.0',
    quote:
      'Amanecí con un dolor fuerte de muela y pude apartar un espacio prioritario esa misma tarde desde mi celular. En menos de una hora ya estaba aliviado y con presupuesto claro.',
  },
  {
    id: 't3',
    author: 'Laura Jiménez',
    context: 'Real del Sol · Consulta familiar',
    rating: '5.0',
    quote:
      'Llevé a mi hijo de 7 años a su primera limpieza y salió feliz. El consultorio es impecable, muy tranquilo y siempre nos reciben puntuales.',
  },
];

export const FIRST_VISIT_STEPS: VisitStep[] = [
  {
    step: '01',
    title: 'Recepción puntual sin filas',
    detail: 'Respetamos tu horario reservado y contamos con estacionamiento frente a Plaza TCI.',
  },
  {
    step: '02',
    title: 'Valoración clara y sin prisas',
    detail: 'Revisamos tu caso contigo paso a paso y resolvemos todas tus dudas antes de intervenir.',
  },
  {
    step: '03',
    title: 'Presupuesto por escrito',
    detail: 'Conoces el costo exacto desde el inicio, sin pagos por adelantado al agendar en línea.',
  },
];

export const CLINIC_FAQS: ClinicFaqItem[] = [
  {
    id: 'dolor',
    question: '¿Los tratamientos causan dolor o molestia?',
    answer:
      'Trabajamos con enfoque mínimamente invasivo: aplicamos anestesia tópica previa para adormecer la zona antes de cualquier procedimiento, usamos limpieza ultrasónica regulada y avanzamos siempre a tu ritmo.',
  },
  {
    id: 'pagos',
    question: '¿Qué formas de pago aceptan y emiten factura?',
    answer:
      'Aceptamos efectivo, tarjetas de débito y crédito (Visa, Mastercard y American Express) y transferencia SPEI. Al agendar en línea no cobramos anticipo y emitimos factura fiscal si la solicitas.',
  },
  {
    id: 'urgencias',
    question: '¿Tienen espacio hoy si tengo dolor fuerte o una fractura?',
    answer:
      'Sí. Reservamos espacios prioritarios de lunes a domingo para urgencias y dolor agudo. Puedes apartarlos directamente en la agenda en línea o escribirnos por WhatsApp al +52 33 1716 3559.',
  },
  {
    id: 'ninos',
    question: '¿Atienden a niños y familias?',
    answer:
      'Sí, atendemos a niños, adolescentes y adultos con trato paciente y explicaciones amigables para que los pequeños pierdan el miedo al dentista desde su primera revisión.',
  },
  {
    id: 'cambios',
    question: '¿Puedo cambiar o cancelar mi cita sin costo?',
    answer:
      'Claro. Puedes reagendar directamente desde tu pase de confirmación o enviándonos un mensaje por WhatsApp al menos 2 horas antes sin ningún cargo.',
  },
  {
    id: 'estacionamiento',
    question: '¿Cuentan con estacionamiento en el consultorio?',
    answer:
      'Sí, estamos ubicados en planta baja dentro de Plaza TCI sobre Av. Estrella #248 Local 4, con cajones de estacionamiento gratuitos justo frente al consultorio.',
  },
];

export function getTreatmentById(id: TreatmentId): Treatment {
  return TREATMENTS.find((t) => t.id === id) ?? TREATMENTS[0];
}
