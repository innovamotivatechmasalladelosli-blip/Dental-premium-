import { FormEvent, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUp, CalendarCheck2, Clock, MessageCircle, RotateCcw, X } from 'lucide-react';
import { TREATMENTS, TreatmentId } from '../data/clinicData';
import { ScheduleDay } from '../utils/bookingLogic';
import { ThreeWaveBackdrop } from './ThreeWaveBackdrop';

export interface ConciergeSuggestedSlot {
  treatmentId: TreatmentId;
  dayOffset: number;
  time: string;
  isUrgent?: boolean;
  cardTitle: string;
  buttonLabel: string;
}

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  suggestedSlot?: ConciergeSuggestedSlot;
  quickFollowUps?: string[];
  isError?: boolean;
  retryPrompt?: string;
}

interface ConciergeDentalProps {
  scheduleDays: ScheduleDay[];
  nextUrgentSlot: { dayOffset: number; dayLabel: string; time: string };
  nextGeneralSlot: { dayOffset: number; dayLabel: string; time: string };
  onReserveSuggestedSlot: (slot: ConciergeSuggestedSlot) => void;
  onJumpToScheduler: () => void;
}

const INITIAL_QUICK_REPLIES = [
  'Tengo dolor de muela hoy',
  'Costo de limpieza dental',
  'Ver horarios esta tarde',
];

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  text: 'Hola, bienvenido a Clínica Dental Center. Puedo ayudarte a elegir tu tratamiento, consultar costos estimados o encontrar el espacio más próximo hoy. ¿En qué te ayudo?',
  quickFollowUps: INITIAL_QUICK_REPLIES,
};

function normalizeTreatmentId(raw?: string): TreatmentId {
  const validIds: TreatmentId[] = [
    'valoracion',
    'limpieza',
    'resinas',
    'ortodoncia',
    'blanqueamiento',
    'urgencia',
  ];
  if (raw && validIds.includes(raw as TreatmentId)) {
    return raw as TreatmentId;
  }
  return 'valoracion';
}

export function ConciergeDental({
  scheduleDays,
  nextUrgentSlot,
  nextGeneralSlot,
  onReserveSuggestedSlot,
  onJumpToScheduler,
}: ConciergeDentalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [reservedCardIds, setReservedCardIds] = useState<Record<string, boolean>>({});
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading, isOpen]);

  useEffect(() => {
    if (isOpen) {
      const timer = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 140);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const historySnapshot = messages
      .filter((m) => !m.isError)
      .slice(-6)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    const today = scheduleDays[0];
    const availableSlotsToday = today
      ? today.slots
          .filter((s) => s.status === 'available' || s.status === 'rescue')
          .map((s) => (s.status === 'rescue' ? `${s.time} (Confirmación en 10 min)` : s.time))
      : ['10:30 AM', '11:00 AM', '4:30 PM', '5:00 PM'];

    try {
      const response = await fetch('/api/concierge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: historySnapshot,
          context: {
            todayLabel: today?.fullLabel ?? 'Hoy',
            nextUrgentSlot,
            nextGeneralSlot,
            availableSlotsToday,
            treatmentsCatalog: TREATMENTS.map((t) => ({
              id: t.id,
              name: t.name,
              durationMinutes: t.durationMinutes,
              priceRange: t.priceRange,
            })),
          },
        }),
      });

      if (response.status === 404 || response.status === 405) {
        const lower = trimmed.toLowerCase();
        let reply =
          'Con gusto te ayudo. En Clínica Dental Center (Real del Sol) atendemos de lunes a sábado de 9:00 AM a 7:30 PM y domingos de 9:00 AM a 1:30 PM. ¿Te gustaría apartar tu valoración o limpieza?';
        let fallbackSlot: ConciergeSuggestedSlot | undefined = {
          treatmentId: 'valoracion',
          dayOffset: nextGeneralSlot.dayOffset,
          time: nextGeneralSlot.time,
          isUrgent: false,
          cardTitle: `${nextGeneralSlot.dayLabel} · ${nextGeneralSlot.time} · Valoración (30 min)`,
          buttonLabel: `Apartar las ${nextGeneralSlot.time}`,
        };
        let followUps = ['Costo de limpieza dental', 'Ubicación del consultorio', 'Tengo dolor hoy'];

        if (/dolor|urgenc|molest|inflam|fractur|quebr|sangr/.test(lower)) {
          reply = `Lamento que tengas molestia; podemos darte atención prioritaria hoy mismo. Tengo un espacio de urgencia a las ${nextUrgentSlot.time} con la Dra. Elena Ramírez (consulta $550 MXN).`;
          fallbackSlot = {
            treatmentId: 'urgencia',
            dayOffset: nextUrgentSlot.dayOffset,
            time: nextUrgentSlot.time,
            isUrgent: true,
            cardTitle: `${nextUrgentSlot.dayLabel} · ${nextUrgentSlot.time} · Urgencia Dental (30 min)`,
            buttonLabel: `Apartar las ${nextUrgentSlot.time}`,
          };
          followUps = ['¿Dónde están ubicados?', 'Formas de pago'];
        } else if (/limpiez|sarro|profilax|costo|precio|cuanto|cuánto/.test(lower)) {
          reply =
            'La Limpieza Dental Ultrasónica tiene un costo estimado de $750 a $950 MXN (45 min) y la Valoración Digital $350 MXN, sin cargos por adelantado al agendar.';
          fallbackSlot = {
            treatmentId: 'limpieza',
            dayOffset: nextGeneralSlot.dayOffset,
            time: nextGeneralSlot.time,
            isUrgent: false,
            cardTitle: `${nextGeneralSlot.dayLabel} · ${nextGeneralSlot.time} · Limpieza Ultrasónica (45 min)`,
            buttonLabel: `Apartar las ${nextGeneralSlot.time}`,
          };
          followUps = ['Ver horarios esta tarde', 'Ubicación y horarios'];
        } else if (/ubicac|donde|dónde|direcc|llegar|estacion/.test(lower)) {
          reply =
            'Estamos en Plaza TCI, Av. Estrella #248 Local 4, Fracc. Real del Sol, C.P. 45654, Tlajomulco de Zúñiga (a 2 minutos de Centrocity La Estrella, con estacionamiento frente a la plaza).';
          fallbackSlot = undefined;
          followUps = ['Ver horarios esta tarde', 'Costo de limpieza dental'];
        } else if (/horari|tarde|hoy|mañana|disponib|cita|agendar/.test(lower)) {
          reply = `Hoy contamos con lugares disponibles como ${availableSlotsToday.slice(0, 3).join(', ')}. Puedes apartar el próximo espacio disponible en un clic aquí abajo.`;
          followUps = ['Costo de limpieza dental', 'Ubicación del consultorio'];
        }

        setMessages((prev) => [
          ...prev,
          {
            id: `ai-${Date.now()}`,
            role: 'assistant',
            text: reply,
            suggestedSlot: fallbackSlot,
            quickFollowUps: followUps,
          },
        ]);
        return;
      }

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const errorText =
          typeof data.error === 'string'
            ? data.error
            : 'No pudimos completar tu consulta en este momento. Puedes intentar de nuevo o elegir tu horario directamente.';
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            text: errorText,
            isError: true,
            retryPrompt: trimmed,
          },
        ]);
        return;
      }

      const rawSlot = data.suggestedSlot;
      const suggestedSlot: ConciergeSuggestedSlot | undefined =
        rawSlot && typeof rawSlot.time === 'string'
          ? {
              treatmentId: normalizeTreatmentId(rawSlot.treatmentId),
              dayOffset:
                typeof rawSlot.dayOffset === 'number' &&
                rawSlot.dayOffset >= 0 &&
                rawSlot.dayOffset < scheduleDays.length
                  ? rawSlot.dayOffset
                  : 0,
              time: rawSlot.time,
              isUrgent: Boolean(rawSlot.isUrgent),
              cardTitle:
                typeof rawSlot.cardTitle === 'string' && rawSlot.cardTitle.trim()
                  ? rawSlot.cardTitle
                  : `${nextUrgentSlot.dayLabel} · ${rawSlot.time}`,
              buttonLabel:
                typeof rawSlot.buttonLabel === 'string' && rawSlot.buttonLabel.trim()
                  ? rawSlot.buttonLabel
                  : `Apartar las ${rawSlot.time}`,
            }
          : undefined;

      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          role: 'assistant',
          text:
            typeof data.reply === 'string' && data.reply.trim()
              ? data.reply
              : 'Con gusto te ayudo a agendar en Clínica Dental Center.',
          suggestedSlot,
          quickFollowUps: Array.isArray(data.quickFollowUps) ? data.quickFollowUps : [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: 'Parece que hubo un problema de conexión. Puedes reintentar o agendar directamente en el calendario de la página.',
          isError: true,
          retryPrompt: trimmed,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(inputValue);
  };

  const handleReserveClick = (messageId: string, slot: ConciergeSuggestedSlot) => {
    setReservedCardIds((prev) => ({ ...prev, [messageId]: true }));
    onReserveSuggestedSlot(slot);
    if (window.innerWidth < 768) {
      setIsOpen(false);
    }
  };

  const latestMessageId = messages[messages.length - 1]?.id;

  return (
    <>
      {/* Clean Classic Chat FAB (simple chat speech bubble icon, no glowing gradients) */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Abrir chat de Clínica Dental Center"
          className="fixed bottom-3.5 right-3.5 sm:bottom-6 sm:right-6 z-40 inline-flex items-center gap-2 sm:gap-2.5 rounded-full bg-[#0F3D4C] px-3.5 py-2.5 sm:px-4 sm:py-3 text-[#FAF9F6] shadow-porcelain-lg hover:bg-[#0B2E3A] transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F3D4C]"
        >
          <MessageCircle size={17} strokeWidth={1.8} className="sm:w-[19px] sm:h-[19px]" aria-hidden="true" />
          <span className="text-[13px] sm:text-[14px] font-semibold whitespace-nowrap">Chat</span>
        </button>
      )}

      {/* Expanded Classic Clean Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 md:inset-auto md:bottom-6 md:right-6 flex items-end md:items-stretch justify-end">
            {/* Mobile backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              aria-hidden="true"
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-[#162228]/35 md:hidden"
            />

            <motion.section
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              role="dialog"
              aria-label="Chat Clínica Dental Center"
              className="relative z-10 flex w-full h-[80dvh] max-h-[600px] md:w-[376px] md:h-[560px] flex-col overflow-hidden rounded-t-[24px] md:rounded-[20px] border border-[#DDD6CA] shadow-porcelain-lg bg-[#FAF9F6]"
            >
              {/* Clean Solid Header with Simple Chat Icon */}
              <header className="flex items-center justify-between gap-3 border-b border-[#E5DFD6] bg-white px-5 py-4">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F3D4C] text-[#FAF9F6]">
                    <MessageCircle size={18} strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="font-sans text-[14.5px] font-semibold text-[#162228] truncate">
                      Chat Clínica Dental Center
                    </h2>
                    <p className="text-[12px] text-[#526066] truncate">
                      Dudas, costos y horarios disponibles
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Cerrar chat"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E5DFD6] bg-[#FAF9F6] text-[#526066] hover:bg-[#F4F1EC] hover:text-[#162228] transition-colors cursor-pointer"
                >
                  <X size={16} strokeWidth={1.6} />
                </button>
              </header>

              {/* Messages Area with Continuous White Liquid Silk Waves Backdrop */}
              <div className="relative flex-1 overflow-hidden bg-[#F1F4F7]">
                <ThreeWaveBackdrop variant="chat" className="absolute inset-0 z-0" />
                <div
                  ref={scrollRef}
                  className="relative z-10 h-full overflow-y-auto px-4 py-4 space-y-3.5"
                >
                {messages.map((msg) => {
                  const isUser = msg.role === 'user';
                  const isLatest = msg.id === latestMessageId;
                  const isReserved = Boolean(reservedCardIds[msg.id]);

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[88%] rounded-[20px] px-4 py-3 text-[14px] leading-[1.55] ${
                          isUser
                            ? 'bg-[#0F3D4C] text-[#FAF9F6] rounded-br-sm shadow-[0_6px_18px_-8px_rgba(15,61,76,0.35)]'
                            : msg.isError
                              ? 'bg-white/94 border border-[#D95D39]/40 text-[#162228] rounded-bl-sm shadow-[0_6px_20px_-8px_rgba(15,61,76,0.12)]'
                              : 'bg-white/88 border border-white text-[#162228] rounded-bl-sm shadow-[0_6px_22px_-8px_rgba(15,61,76,0.12)]'
                        }`}
                      >
                        <p>{msg.text}</p>

                        {msg.isError && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {msg.retryPrompt && (
                              <button
                                type="button"
                                onClick={() => void sendMessage(msg.retryPrompt!)}
                                className="inline-flex items-center gap-1.5 rounded-full bg-[#0F3D4C] px-3.5 py-1.5 text-[12px] font-semibold text-[#FAF9F6] hover:bg-[#0B2E3A] cursor-pointer"
                              >
                                <RotateCcw size={12} strokeWidth={1.8} aria-hidden="true" />
                                <span>Reintentar</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setIsOpen(false);
                                onJumpToScheduler();
                              }}
                              className="inline-flex items-center gap-1.5 rounded-full border border-[#D6CEC2] bg-[#FAF9F6] px-3.5 py-1.5 text-[12px] font-semibold text-[#162228] hover:bg-white cursor-pointer"
                            >
                              <span>Ir al calendario</span>
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Embedded Interactive Appointment Card */}
                      {msg.suggestedSlot && (
                        <div
                          className={`mt-2.5 w-full max-w-[88%] rounded-[18px] p-4 border shadow-[0_6px_20px_-8px_rgba(15,61,76,0.12)] ${
                            msg.suggestedSlot.isUrgent
                              ? 'bg-[#FEF2EE]/95 border-[#D95D39]/40'
                              : 'bg-white/92 border-white'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <span
                              className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                                msg.suggestedSlot.isUrgent
                                  ? 'bg-[#D95D39]/15 text-[#B6411E]'
                                  : 'bg-[#E6F6F4] text-[#1E9E8E]'
                              }`}
                            >
                              {isReserved ? (
                                <CalendarCheck2 size={16} strokeWidth={1.7} aria-hidden="true" />
                              ) : (
                                <Clock size={16} strokeWidth={1.7} aria-hidden="true" />
                              )}
                            </span>
                            <div className="min-w-0">
                              <p
                                className={`text-[11.5px] font-semibold ${
                                  msg.suggestedSlot.isUrgent ? 'text-[#B6411E]' : 'text-[#1E9E8E]'
                                }`}
                              >
                                {msg.suggestedSlot.isUrgent
                                  ? 'Espacio prioritario disponible'
                                  : 'Horario recomendado'}
                              </p>
                              <p className="mt-0.5 text-[13.5px] font-semibold text-[#162228] tabular-nums leading-snug text-balance">
                                {msg.suggestedSlot.cardTitle.replace(/(\d+)\s+min/g, '$1\u00A0min')}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleReserveClick(msg.id, msg.suggestedSlot!)}
                            className="mt-3.5 w-full rounded-full bg-[#0F3D4C] px-4 py-2.5 text-[13px] font-semibold text-[#FAF9F6] hover:bg-[#0B2E3A] transition-colors cursor-pointer"
                          >
                            {isReserved
                              ? 'Horario seleccionado en el calendario'
                              : msg.suggestedSlot.buttonLabel}
                          </button>
                        </div>
                      )}

                      {/* Quick Replies on latest assistant turn */}
                      {!isUser &&
                        isLatest &&
                        !isLoading &&
                        msg.quickFollowUps &&
                        msg.quickFollowUps.length > 0 && (
                          <div className="mt-2.5 flex flex-wrap gap-1.5 max-w-[95%]">
                            {msg.quickFollowUps.map((reply) => (
                              <button
                                key={reply}
                                type="button"
                                onClick={() => void sendMessage(reply)}
                                className="rounded-full bg-white/85 border border-white px-3.5 py-2 text-[12.5px] font-medium text-[#162228] shadow-[0_4px_14px_-6px_rgba(15,61,76,0.14)] hover:bg-white hover:text-[#0F3D4C] transition-colors cursor-pointer"
                              >
                                {reply}
                              </button>
                            ))}
                          </div>
                        )}
                    </div>
                  );
                })}

                {isLoading && (
                  <div className="flex items-start" aria-live="polite">
                    <div className="bg-white/90 border border-white rounded-[20px] rounded-bl-sm px-4 py-3 text-[13px] text-[#526066] shadow-[0_6px_18px_-8px_rgba(15,61,76,0.12)]">
                      Consultando disponibilidad…
                    </div>
                  </div>
                )}
                </div>
              </div>

              {/* Clean Input Bar */}
              <form
                onSubmit={handleSubmit}
                className="border-t border-[#E6EAEF] bg-[#F8FAFB] p-3.5"
              >
                <div className="flex items-center gap-2 rounded-full bg-white border border-[#DCE3E8] pl-4 pr-1.5 py-1.5 shadow-[0_4px_14px_-8px_rgba(15,61,76,0.10)] focus-within:border-[#0F3D4C] transition-colors">
                  <label htmlFor="concierge-input" className="sr-only">
                    Escribe tu duda o síntoma
                  </label>
                  <input
                    ref={inputRef}
                    id="concierge-input"
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    disabled={isLoading}
                    placeholder="Escribe tu mensaje..."
                    className="flex-1 bg-transparent text-[14px] text-[#162228] placeholder:text-[#526066]/65 focus:outline-none min-w-0"
                  />
                  <button
                    type="submit"
                    disabled={!inputValue.trim() || isLoading}
                    aria-label="Enviar mensaje"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F3D4C] text-[#FAF9F6] hover:bg-[#0B2E3A] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    <ArrowUp size={16} strokeWidth={2} />
                  </button>
                </div>
              </form>
            </motion.section>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
