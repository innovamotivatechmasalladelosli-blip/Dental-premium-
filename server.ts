import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

const app = express();
app.use(express.json({ limit: '1mb' }));

interface ConciergeHistoryItem {
  role: 'user' | 'assistant';
  text: string;
}

interface ConciergeRequestBody {
  message?: string;
  history?: ConciergeHistoryItem[];
  context?: {
    todayLabel?: string;
    nextUrgentSlot?: {
      dayOffset: number;
      time: string;
      dayLabel: string;
    };
    nextGeneralSlot?: {
      dayOffset: number;
      time: string;
      dayLabel: string;
    };
    availableSlotsToday?: string[];
    treatmentsCatalog?: Array<{
      id: string;
      name: string;
      durationMinutes: number;
      priceRange: string;
    }>;
  };
}

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const CONCIERGE_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    reply: {
      type: Type.STRING,
      description:
        'Respuesta amable, serena, empática y concisa en español mexicano (máximo 3 oraciones cortas). Nunca diagnostiques médicamente de forma definitiva ni recetes fármacos específicos; orienta con calma y ofrece agendar.',
    },
    hasSuggestedSlot: {
      type: Type.BOOLEAN,
      description:
        'true si conviene mostrar una tarjeta interactiva para apartar un horario específico (por ejemplo, ante dolor, consulta de disponibilidad o interés en agendar un tratamiento).',
    },
    suggestedSlot: {
      type: Type.OBJECT,
      description:
        'Datos de la tarjeta interactiva cuando hasSuggestedSlot es true. Usa siempre un horario válido de los proporcionados en el contexto.',
      properties: {
        treatmentId: {
          type: Type.STRING,
          description:
            'Uno de: valoracion, limpieza, resinas, ortodoncia, blanqueamiento, urgencia',
        },
        dayOffset: {
          type: Type.INTEGER,
          description: '0 para hoy, 1 para mañana, etc.',
        },
        time: {
          type: Type.STRING,
          description: 'Horario exacto disponible, por ejemplo "5:00 PM" o "4:30 PM".',
        },
        isUrgent: {
          type: Type.BOOLEAN,
          description: 'true si corresponde a urgencia / dolor agudo.',
        },
        cardTitle: {
          type: Type.STRING,
          description:
            'Resumen corto en una línea, por ejemplo: "Hoy · 5:00 PM · Urgencia Dental (30 min)"',
        },
        buttonLabel: {
          type: Type.STRING,
          description: 'Texto del botón en una línea, por ejemplo: "Apartar las 5:00 PM"',
        },
      },
    },
    quickFollowUps: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'De 2 a 3 sugerencias breves de seguimiento en español (máximo 5 palabras cada una).',
    },
  },
  required: ['reply', 'hasSuggestedSlot', 'quickFollowUps'],
};

app.post('/api/concierge', async (req, res) => {
  const body = (req.body || {}) as ConciergeRequestBody;
  const userMessage = typeof body.message === 'string' ? body.message.trim() : '';

  if (!userMessage) {
    res.status(400).json({
      error: 'Por favor escribe tu consulta o síntoma para poder ayudarte.',
    });
    return;
  }

  const ai = createGeminiClient();
  if (!ai) {
    res.status(503).json({
      error:
        'El servicio del Concierge Dental no está disponible temporalmente. Puedes agendar directamente en nuestro calendario en 3 pasos.',
    });
    return;
  }

  const ctx = body.context || {};
  const urgentSlot = ctx.nextUrgentSlot || {
    dayOffset: 0,
    time: '5:00 PM',
    dayLabel: 'Hoy',
  };
  const generalSlot = ctx.nextGeneralSlot || {
    dayOffset: 0,
    time: '4:30 PM',
    dayLabel: 'Hoy',
  };
  const slotsTodayList = Array.isArray(ctx.availableSlotsToday)
    ? ctx.availableSlotsToday.join(', ')
    : '10:30 AM, 11:00 AM, 4:30 PM, 5:00 PM';

  const treatmentsInfo = Array.isArray(ctx.treatmentsCatalog)
    ? ctx.treatmentsCatalog
        .map(
          (t) =>
            `- ${t.id}: ${t.name} (${t.durationMinutes} min, aprox. ${t.priceRange})`
        )
        .join('\n')
    : `- valoracion: Valoración y Diagnóstico Digital (30 min, $350 MXN — bonificable al iniciar tratamiento)
- limpieza: Limpieza Dental Ultrasónica (45 min, $750 – $950 MXN)
- resinas: Resinas Estéticas (60 min, desde $950 MXN por pieza)
- ortodoncia: Ortodoncia y Alineación (45 min, valoración $350 MXN, mensualidades desde $850 MXN)
- blanqueamiento: Blanqueamiento Clínico Seguro (60 min, $2,400 MXN)
- urgencia: Urgencia Dental / Dolor Agudo (30 min · Prioridad, consulta de urgencia $550 MXN)`;

  const systemInstruction = `Eres el Concierge Dental de "Dental Premium", una clínica dental boutique y moderna ubicada en Real del Sol, Tlajomulco de Zúñiga, Jalisco, dirigida por la Dra. Elena Ramírez (Cédula Profesional 11842930).

Personalidad y tono:
- Cálido, sereno, profesional, humano y tranquilizador (ideal para pacientes con miedo al dentista o dolor).
- Respuestas breves, claras y directas en español mexicano natural (máximo 2–3 oraciones).
- Nunca inventes horarios que no estén en la disponibilidad proporcionada.
- Nunca recetes antibióticos ni analgésicos específicos; si hay dolor agudo, empatiza inmediatamente y libera el espacio prioritario de urgencia.

Información de la clínica:
- Ubicación: Plaza TCI, Av. Estrella #248 Local 4, Fracc. Real del Sol, C.P. 45654, Tlajomulco de Zúñiga, Jalisco (acceso por Av. Concepción del Valle y Av. Puerta del Sol).
- Horarios: Lunes a Sábado 9:00 AM – 7:30 PM; Domingos 9:00 AM – 1:30 PM.
- Facilidades: Estacionamiento cercano, atención familiar y niños, pagos con tarjeta de crédito/débito, sin cargos por adelantado al agendar.
- Tratamientos y precios estimados:
${treatmentsInfo}

Disponibilidad real en este momento (${ctx.todayLabel || 'Hoy'}):
- Horarios disponibles hoy: ${slotsTodayList}
- Próximo espacio prioritario para urgencia: ${urgentSlot.dayLabel} a las ${urgentSlot.time} (dayOffset: ${urgentSlot.dayOffset})
- Próximo espacio general / limpieza: ${generalSlot.dayLabel} a las ${generalSlot.time} (dayOffset: ${generalSlot.dayOffset})

Reglas para suggestedSlot:
- Si el paciente menciona dolor, inflamación, fractura o urgencia, establece hasSuggestedSlot = true con treatmentId = "urgencia", isUrgent = true, dayOffset = ${urgentSlot.dayOffset}, time = "${urgentSlot.time}", cardTitle = "${urgentSlot.dayLabel} · ${urgentSlot.time} · Urgencia Dental (30 min)" y buttonLabel = "Apartar las ${urgentSlot.time}".
- Si el paciente pregunta por horarios, disponibilidad o muestra intención de agendar un tratamiento (limpieza, valoración, resinas, ortodoncia, blanqueamiento), establece hasSuggestedSlot = true con el treatmentId correspondiente, dayOffset = ${generalSlot.dayOffset}, time = "${generalSlot.time}" y un cardTitle y buttonLabel claros.
- Si solo hace una pregunta general informativa sin querer agendar todavía, puedes ofrecer un suggestedSlot útil de Valoración o Limpieza si aporta claridad, o dejar hasSuggestedSlot = false.`;

  const recentHistory = Array.isArray(body.history) ? body.history.slice(-6) : [];
  const transcript = recentHistory
    .map((item) => `${item.role === 'user' ? 'Paciente' : 'Concierge'}: ${item.text}`)
    .join('\n');

  const prompt = transcript
    ? `Historial reciente:\n${transcript}\n\nNuevo mensaje del paciente:\n${userMessage}`
    : `Mensaje del paciente:\n${userMessage}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction,
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.LOW,
        },
        responseMimeType: 'application/json',
        responseSchema: CONCIERGE_RESPONSE_SCHEMA,
      },
    });

    const rawText = (response.text || '').trim();
    if (!rawText) {
      throw new Error('Empty response from Gemini');
    }

    const parsed = JSON.parse(rawText);
    res.json({
      reply: typeof parsed.reply === 'string' ? parsed.reply : 'Con gusto te ayudo a encontrar el mejor horario en Dental Premium.',
      suggestedSlot: parsed.hasSuggestedSlot && parsed.suggestedSlot?.time ? parsed.suggestedSlot : undefined,
      quickFollowUps: Array.isArray(parsed.quickFollowUps) ? parsed.quickFollowUps.slice(0, 3) : [],
    });
  } catch (err: unknown) {
    const status =
      typeof err === 'object' && err !== null && 'status' in err && typeof (err as { status: unknown }).status === 'number'
        ? (err as { status: number }).status
        : 502;
    console.error('[Concierge API Error]:', err);

    if (status === 429) {
      res.status(429).json({
        error:
          'Nuestro asistente está atendiendo muchas consultas en este momento. Intenta de nuevo en unos segundos o agenda directamente abajo.',
      });
      return;
    }

    res.status(502).json({
      error:
        'No pudimos conectar con el Concierge Dental en este momento. Puedes volver a intentarlo o elegir tu horario directamente en el calendario.',
    });
  }
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', clinic: 'Dental Premium Real del Sol' });
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Dental Premium server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
