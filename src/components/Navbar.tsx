import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { ClinicOpenStatus } from '../utils/bookingLogic';

interface NavbarProps {
  openStatus: ClinicOpenStatus;
  onBookClick: () => void;
  onUrgencyClick: () => void;
}

const NAV_LINKS = [
  { id: 'tratamientos', label: 'Tratamientos' },
  { id: 'agendar', label: 'Agendar' },
  { id: 'especialista', label: 'Especialista' },
  { id: 'preguntas', label: 'Preguntas' },
  { id: 'ubicacion', label: 'Ubicación' },
] as const;

export function Navbar({ openStatus, onBookClick, onUrgencyClick }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');

  useEffect(() => {
    const ids = ['inicio', ...NAV_LINKS.map((l) => l.id)];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) {
          setActiveSection(visible.target.id === 'inicio' ? '' : visible.target.id);
        }
      },
      { rootMargin: '-28% 0px -52% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleLinkClick = () => {
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F6]/90 backdrop-blur-md border-b border-[#EAE4DC]/80">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 h-16 sm:h-[74px] flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Clean single-line brand wordmark */}
        <a
          href="#inicio"
          aria-label="Clínica Dental Center — Inicio"
          className="shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F3D4C] rounded-md"
        >
          <BrandLogo variant="dark" />
        </a>

        {/* Zone 2: Editorial single-line navigation links with calm active indicator */}
        <nav
          aria-label="Navegación principal"
          className="hidden lg:flex items-center gap-8 text-[14px] font-medium text-[#526066]"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                aria-current={isActive ? 'location' : undefined}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  isActive
                    ? 'text-[#0F3D4C] font-semibold'
                    : 'text-[#526066] hover:text-[#162228]'
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] rounded-full bg-[#0F3D4C] transition-opacity duration-200 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Live hours + Clean primary CTA */}
        <div className="flex items-center gap-3 sm:gap-5 shrink-0">
          <span className="hidden xl:inline text-[12.5px] font-medium text-[#526066] tabular-nums whitespace-nowrap">
            {openStatus.label}
          </span>

          <button
            type="button"
            onClick={onBookClick}
            className="rounded-full bg-[#0F3D4C] px-4 py-2 sm:px-5 sm:py-2.5 text-[13px] font-semibold text-[#FAF9F6] hover:bg-[#0B2E3A] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F3D4C]"
          >
            Agendar cita
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú de navegación'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex lg:hidden h-9 w-9 items-center justify-center rounded-lg border border-[#DDD6CA] bg-white text-[#162228] hover:bg-[#F4F1EC] transition-colors cursor-pointer shrink-0"
          >
            {mobileMenuOpen ? <X size={17} strokeWidth={1.6} /> : <Menu size={17} strokeWidth={1.6} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Panel */}
      {mobileMenuOpen && (
        <nav
          aria-label="Navegación móvil"
          className="lg:hidden border-t border-[#E5DFD6] bg-[#FAF9F6] px-4 py-5 sm:px-6"
        >
          <p className="pb-3 mb-3 border-b border-[#EAE4DC] text-[12.5px] font-medium text-[#526066] tabular-nums">
            {openStatus.label}
          </p>
          <div className="flex flex-col gap-1">
            <a
              href="#tratamientos"
              onClick={handleLinkClick}
              className="rounded-lg px-2 py-2.5 text-[15px] font-medium text-[#162228] hover:bg-[#F4F1EC] transition-colors"
            >
              Tratamientos
            </a>
            <a
              href="#especialista"
              onClick={handleLinkClick}
              className="rounded-lg px-2 py-2.5 text-[15px] font-medium text-[#162228] hover:bg-[#F4F1EC] transition-colors"
            >
              Especialista
            </a>
            <a
              href="#preguntas"
              onClick={handleLinkClick}
              className="rounded-lg px-2 py-2.5 text-[15px] font-medium text-[#162228] hover:bg-[#F4F1EC] transition-colors"
            >
              Preguntas frecuentes
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onUrgencyClick();
              }}
              className="rounded-lg px-2 py-2.5 text-left text-[15px] font-medium text-[#B6411E] hover:bg-[#FEF2EE] transition-colors cursor-pointer"
            >
              Urgencias · Atención hoy
            </button>
            <a
              href="#ubicacion"
              onClick={handleLinkClick}
              className="rounded-lg px-2 py-2.5 text-[15px] font-medium text-[#162228] hover:bg-[#F4F1EC] transition-colors"
            >
              Ubicación y horarios
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
