import { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import 'maplibre-gl/dist/maplibre-gl.css';
import { CLINIC_INFO } from '../data/clinicData';

const resolvedWorkerUrl =
  typeof window !== 'undefined'
    ? new URL(maplibreWorkerUrl, window.location.href).href
    : maplibreWorkerUrl;
maplibregl.setWorkerUrl(resolvedWorkerUrl);

// Real GPS coordinates for Av. Estrella, Fraccionamiento Real del Sol, C.P. 45654, Tlajomulco de Zúñiga, Jalisco
const CLINIC_COORDS: [number, number] = [-103.39528, 20.52984];

// Free OpenFreeMap Liberty vector style (OpenStreetMap road precision + 3D buildings, no API key required)
const VECTOR_STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';

export function RealDelSolMap3D() {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [mapFailed, setMapFailed] = useState(false);

  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;

    let map: maplibregl.Map;
    try {
      map = new maplibregl.Map({
        container,
        style: VECTOR_STYLE_URL,
        center: CLINIC_COORDS,
        zoom: 16.3,
        pitch: 46,
        minPitch: 46,
        maxPitch: 46,
        bearing: -14,
        minZoom: 13.5,
        maxZoom: 19,
        touchPitch: false,
        attributionControl: false,
      });
    } catch {
      setMapFailed(true);
      return;
    }

    mapRef.current = map;

    map.addControl(
      new maplibregl.NavigationControl({
        showCompass: false,
        showZoom: true,
        visualizePitch: false,
      }),
      'top-right'
    );

    map.addControl(
      new maplibregl.AttributionControl({
        compact: true,
      }),
      'bottom-right'
    );

    // Custom clean clinic pin marker (Google Maps teardrop style in Clínica Dental Center deep teal)
    const pinWrapper = document.createElement('div');
    pinWrapper.className = 'flex flex-col items-center cursor-pointer select-none';
    pinWrapper.setAttribute('aria-label', 'Ubicación de Clínica Dental Center en Real del Sol');

    const badge = document.createElement('div');
    badge.className =
      'mb-1.5 rounded-full bg-white px-3 py-1 text-[11.5px] font-semibold tracking-[-0.01em] text-[#0F3D4C] shadow-[0_6px_18px_rgba(15,61,76,0.20)] border border-[#D8E2E6] whitespace-nowrap';
    badge.textContent = 'Clínica Dental Center · Plaza TCI';

    const svgNS = 'http://www.w3.org/2000/svg';
    const pinSvg = document.createElementNS(svgNS, 'svg');
    pinSvg.setAttribute('width', '34');
    pinSvg.setAttribute('height', '44');
    pinSvg.setAttribute('viewBox', '0 0 34 44');
    pinSvg.setAttribute('aria-hidden', 'true');
    pinSvg.style.filter = 'drop-shadow(0 5px 8px rgba(15, 61, 76, 0.28))';

    const pinPath = document.createElementNS(svgNS, 'path');
    pinPath.setAttribute(
      'd',
      'M17 1.5C8.716 1.5 2 8.216 2 16.5C2 26.8 14.3 39.2 16.3 41.2C16.69 41.58 17.31 41.58 17.7 41.2C19.7 39.2 32 26.8 32 16.5C32 8.216 25.284 1.5 17 1.5Z'
    );
    pinPath.setAttribute('fill', '#0F3D4C');
    pinPath.setAttribute('stroke', '#FFFFFF');
    pinPath.setAttribute('stroke-width', '2.4');

    const innerDot = document.createElementNS(svgNS, 'circle');
    innerDot.setAttribute('cx', '17');
    innerDot.setAttribute('cy', '16.2');
    innerDot.setAttribute('r', '5.5');
    innerDot.setAttribute('fill', '#FFFFFF');

    const accentDot = document.createElementNS(svgNS, 'circle');
    accentDot.setAttribute('cx', '17');
    accentDot.setAttribute('cy', '16.2');
    accentDot.setAttribute('r', '2.2');
    accentDot.setAttribute('fill', '#1E9E8E');

    pinSvg.appendChild(pinPath);
    pinSvg.appendChild(innerDot);
    pinSvg.appendChild(accentDot);

    pinWrapper.appendChild(badge);
    pinWrapper.appendChild(pinSvg);

    const popupContent = document.createElement('div');
    popupContent.className = 'px-1 py-0.5 text-left font-sans';

    const popupTitle = document.createElement('p');
    popupTitle.className = 'text-[13px] font-semibold text-[#0F3D4C]';
    popupTitle.textContent = 'Clínica Dental Center';

    const popupAddr = document.createElement('p');
    popupAddr.className = 'mt-0.5 text-[11.5px] leading-[1.45] text-[#526066]';
    popupAddr.textContent = 'Plaza TCI, Av. Estrella #248 Local 4, Fracc. Real del Sol, C.P. 45654';

    const popupLink = document.createElement('a');
    popupLink.href = CLINIC_INFO.mapsHref;
    popupLink.target = '_blank';
    popupLink.rel = 'noopener noreferrer';
    popupLink.className =
      'mt-2 inline-block text-[11.5px] font-semibold text-[#1E9E8E] hover:text-[#0F3D4C] underline underline-offset-2';
    popupLink.textContent = 'Cómo llegar en Google Maps →';

    popupContent.appendChild(popupTitle);
    popupContent.appendChild(popupAddr);
    popupContent.appendChild(popupLink);

    const popup = new maplibregl.Popup({
      offset: [0, -44],
      closeButton: true,
      maxWidth: '250px',
    }).setDOMContent(popupContent);

    const marker = new maplibregl.Marker({
      element: pinWrapper,
      anchor: 'bottom',
    })
      .setLngLat(CLINIC_COORDS)
      .setPopup(popup)
      .addTo(map);

    map.on('load', () => {
      setMapReady(true);

      // Enhance subtle 2.5D architectural building extrusions using real OSM footprints
      const style = map.getStyle();
      const layers = style?.layers ?? [];
      const existing3d = layers.find((layer: maplibregl.LayerSpecification) => layer.type === 'fill-extrusion');

      if (existing3d) {
        try {
          map.setPaintProperty(existing3d.id, 'fill-extrusion-color', '#E7ECEF');
          map.setPaintProperty(existing3d.id, 'fill-extrusion-opacity', 0.88);
        } catch {
          // Ignore if style expressions differ
        }
      } else {
        const firstSymbolId = layers.find((layer: maplibregl.LayerSpecification) => layer.type === 'symbol')?.id;
        if (map.getSource('openmaptiles')) {
          try {
            map.addLayer(
              {
                id: 'real-del-sol-buildings-25d',
                source: 'openmaptiles',
                'source-layer': 'building',
                type: 'fill-extrusion',
                minzoom: 14.5,
                paint: {
                  'fill-extrusion-color': '#E7ECEF',
                  'fill-extrusion-height': [
                    'coalesce',
                    ['get', 'render_height'],
                    ['get', 'height'],
                    6.5,
                  ],
                  'fill-extrusion-base': [
                    'coalesce',
                    ['get', 'render_min_height'],
                    ['get', 'min_height'],
                    0,
                  ],
                  'fill-extrusion-opacity': 0.85,
                },
              },
              firstSymbolId
            );
          } catch {
            // Keep default 2D footprint if source-layer unavailable
          }
        }
      }
    });

    map.on('error', (e: maplibregl.ErrorEvent) => {
      // Only trigger fallback if core style completely failed to load
      if (!mapReady && e.error && /Failed to fetch|NetworkError/i.test(String(e.error))) {
        setMapFailed(true);
      }
    });

    const handleResize = () => {
      map.resize();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      marker.remove();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  if (mapFailed) {
    return (
      <div className="relative h-full min-h-[380px] sm:min-h-[430px] w-full overflow-hidden rounded-[24px] border border-[#DDD6CA] bg-[#EEF1F3] flex flex-col items-center justify-center p-8 text-center">
        <p className="font-editorial text-[22px] font-medium text-[#162228]">
          Clínica Dental Center · Real del Sol
        </p>
        <p className="mt-2 max-w-[36ch] text-[14px] text-[#526066]">
          {CLINIC_INFO.locationFull}
        </p>
        <a
          href={CLINIC_INFO.mapsHref}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex items-center rounded-full bg-[#0F3D4C] px-5 py-2.5 text-[13.5px] font-semibold text-[#FAF9F6] hover:bg-[#0B2E3A] transition-colors"
        >
          Ver ubicación exacta en Google Maps
        </a>
      </div>
    );
  }

  return (
    <div
      data-testid="real-del-sol-map"
      data-view-mode="2.5d"
      className="relative h-full min-h-[300px] sm:min-h-[420px] lg:min-h-[460px] w-full overflow-hidden rounded-[20px] sm:rounded-[24px] border border-[#D8D3CA] bg-[#F2F1EC] shadow-porcelain"
    >
      <div
        ref={mapContainerRef}
        className="absolute inset-0 h-full w-full"
        aria-label="Mapa interactivo 2.5D de calles de Fraccionamiento Real del Sol, Tlajomulco de Zúñiga"
      />

      {/* Subtle Loading Veil until Vector Tiles Paint */}
      {!mapReady && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#F4F3EF]/85 transition-opacity"
        >
          <span className="text-[13px] font-medium text-[#526066]">
            Cargando mapa de Real del Sol…
          </span>
        </div>
      )}
    </div>
  );
}
