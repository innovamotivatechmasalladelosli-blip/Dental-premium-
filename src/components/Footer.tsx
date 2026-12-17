import { useState } from 'react';
import { X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { CLINIC_INFO } from '../data/clinicData';

export function Footer() {
  const [privacyOpen, setPrivacyOpen] = useState(false);

  return (
    <footer className="bg-[#0F3D4C] text-[#FAF9F6] px-4 pt-10 pb-20 sm:px-6 sm:py-14 lg:py-16">
      <div className="mx-auto max-w-[1200px]">
        <div className="grid grid-cols-1 gap-6 sm:gap-10 md:grid-cols-12 pb-7 sm:pb-10 border-b border-[#FAF9F6]/15">
          <div className="md:col-span-5">
            <BrandLogo variant="light" />
            <p className="mt-3 sm:mt-4 max-w-sm text-[13.5px] sm:text-[14px] leading-[1.6] text-[#FAF9F6]/75">
              Odontología integral, estética y de urgencia diseñada para brindarte tranquilidad y precisión en cada visita.
            </p>
          </div>

          <div className="md:col-span-4 space-y-1.5 sm:space-y-2 text-[13.5px] sm:text-[14px] text-[#FAF9F6]/80">
            <p className="text-[12px] sm:text-[12.5px] font-semibold tracking-[0.02em] text-[#E6F6F4]">
              Consultorio
            </p>
            <p className="leading-[1.55]">{CLINIC_INFO.locationFull}</p>
            <p className="pt-0.5 tabular-nums">
              <a
                href={CLINIC_INFO.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-[#FAF9F6]/35 underline-offset-4 hover:decoration-[#FAF9F6] transition-colors"
              >
                WhatsApp y Teléfono: {CLINIC_INFO.whatsappDisplay}
              </a>
            </p>
          </div>

          <div className="md:col-span-3 space-y-1.5 sm:space-y-2 text-[13.5px] sm:text-[14px] text-[#FAF9F6]/80">
            <p className="text-[12px] sm:text-[12.5px] font-semibold tracking-[0.02em] text-[#E6F6F4]">
              Horarios
            </p>
            <p className="tabular-nums">Lun – Sáb: {CLINIC_INFO.hoursWeekdays}</p>
            <p className="tabular-nums">Domingos: {CLINIC_INFO.hoursSunday}</p>
          </div>
        </div>

        <div className="mt-5 sm:mt-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 text-[12.5px] sm:text-[13px] text-[#FAF9F6]/65">
          <p>© {new Date().getFullYear()} Clínica Dental Center · Real del Sol, Tlajomulco de Zúñiga.</p>
          <button
            type="button"
            onClick={() => setPrivacyOpen(true)}
            className="self-start sm:self-auto underline decoration-[#FAF9F6]/30 underline-offset-4 hover:text-[#FAF9F6] transition-colors cursor-pointer"
          >
            Aviso de privacidad
          </button>
        </div>
      </div>

      {/* Privacy Notice Modal */}
      {privacyOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="privacy-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#162228]/50 backdrop-blur-xs p-4"
        >
          <div className="w-full max-w-lg rounded-[24px] bg-[#FAF9F6] p-6 sm:p-8 text-[#162228] shadow-porcelain-lg border border-[#EAE4DC]">
            <div className="flex items-start justify-between gap-4">
              <h2
                id="privacy-modal-title"
                className="font-editorial text-[22px] font-medium text-[#162228]"
              >
                Aviso de Privacidad
              </h2>
              <button
                type="button"
                onClick={() => setPrivacyOpen(false)}
                aria-label="Cerrar aviso de privacidad"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D6CEC2] text-[#526066] hover:bg-white hover:text-[#162228] cursor-pointer"
              >
                <X size={16} strokeWidth={1.6} />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-[14px] leading-[1.65] text-[#526066]">
              <p>
                Clínica Dental Center, con domicilio en Plaza TCI, Av. Estrella #248 Local 4, Fracc. Real del Sol, C.P. 45654, Tlajomulco de Zúñiga, Jalisco, utiliza tu nombre, número de WhatsApp y correo electrónico exclusivamente para confirmar, recordar o reagendar tu cita odontológica.
              </p>
              <p>
                Tus datos de contacto nunca se comparten con terceros ni se utilizan para publicidad no solicitada. Puedes solicitar la actualización o eliminación de tu registro directamente en recepción o vía WhatsApp al {CLINIC_INFO.whatsappDisplay}.
              </p>
            </div>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setPrivacyOpen(false)}
                className="rounded-full bg-[#0F3D4C] px-5 py-2.5 text-[13.5px] font-semibold text-[#FAF9F6] hover:bg-[#0B2E3A] cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
