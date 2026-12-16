import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { detectSoftwareWebGL, scheduleAfterDraw } from '../utils/webglUtils';

interface ThreeWaveBackdropProps {
  variant?: 'hero' | 'scheduler' | 'chat';
  className?: string;
}

const CHAT_SILK_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Luminous white liquid-silk / satin fluid surface shader (broad, velvety, glossy organic folds)
const CHAT_SILK_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform vec2 uResolution;
  varying vec2 vUv;

  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

  float snoise(vec2 v) {
    const vec4 C = vec4(
      0.211324865405187,
      0.366025403784439,
      -0.577350269189626,
      0.024390243902439
    );
    vec2 i  = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod289(i);
    vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
    m = m * m;
    m = m * m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
    vec3 g;
    g.x = a0.x * x0.x + h.x * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  // Broad, calm liquid satin elevation field with slow, serene drift
  float silkHeight(vec2 uv, float t) {
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = vec2(uv.x * aspect, uv.y) * 1.16;

    // Very gentle slow organic drift for serene curving satin drapes
    vec2 flow = vec2(
      snoise(p * 0.68 + vec2(t * 0.055, -t * 0.042)),
      snoise(p * 0.68 + vec2(3.7 - t * 0.046, 1.9 + t * 0.052))
    );

    vec2 w = p + flow * 0.44;

    // Slow, broad liquid swells and soft satin ripples
    float h = 0.0;
    h += 0.44 * snoise(w * 0.88 + vec2(t * 0.048, t * 0.038));
    h += 0.26 * sin(w.x * 1.85 + w.y * 1.30 - t * 0.21);
    h += 0.18 * cos(w.y * 2.05 - w.x * 0.95 + t * 0.16);
    h += 0.10 * snoise(w * 1.45 + vec2(-t * 0.06, 4.2 + t * 0.042));

    // Soft pillowy compression so ridges stay rounded and tranquil
    return sin(h * 1.2) * 0.72 + h * 0.28;
  }

  void main() {
    float t = uTime;
    float eps = 0.048;

    float hC = silkHeight(vUv, t);
    float hX = silkHeight(vUv + vec2(eps, 0.0), t);
    float hY = silkHeight(vUv + vec2(0.0, eps), t);

    // Softer, gentler 3D normal slope for calm clinical serenity
    vec3 N = normalize(vec3((hC - hX) * 2.25, (hC - hY) * 2.25, 0.28));
    vec3 V = vec3(0.0, 0.0, 1.0);

    // Overhead softbox key + gentle side fill for subtle creamy liquid sheen
    vec3 L1 = normalize(vec3(0.42, 0.52, 0.74));
    vec3 L2 = normalize(vec3(-0.55, -0.28, 0.78));

    float diff1 = max(dot(N, L1), 0.0);
    float diff2 = max(dot(N, L2), 0.0);

    vec3 H1 = normalize(L1 + V);
    vec3 H2 = normalize(L2 + V);

    float specBroad = pow(max(dot(N, H1), 0.0), 6.5);
    float specGloss = pow(max(dot(N, H1), 0.0), 22.0);
    float specFill  = pow(max(dot(N, H2), 0.0), 9.0);
    float fresnel   = pow(1.0 - max(dot(N, V), 0.0), 2.2);

    // Calm, airy pure white / porcelain-pearl tonal ramp
    vec3 valleyColor = vec3(0.876, 0.896, 0.914);
    vec3 satinBody   = vec3(0.952, 0.960, 0.968);
    vec3 peakWhite   = vec3(0.996, 0.998, 1.000);

    float lightMix = clamp(diff1 * 0.76 + diff2 * 0.26 + hC * 0.14, 0.0, 1.0);
    vec3 col = mix(valleyColor, satinBody, smoothstep(0.16, 0.68, lightMix));
    col = mix(col, peakWhite, smoothstep(0.58, 0.95, lightMix));

    // Gentle pure-white glossy sheen along the slow silk folds
    col += vec3(1.0) * (specBroad * 0.13 + specGloss * 0.21 + specFill * 0.06);
    col = mix(col, vec3(1.0), fresnel * 0.12);

    float edgeSoft = smoothstep(0.0, 0.12, vUv.y) * smoothstep(0.0, 0.10, 1.0 - vUv.y);
    col = mix(vec3(0.962, 0.970, 0.976), col, 0.45 + 0.55 * edgeSoft);

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }
`;

export function ThreeWaveBackdrop({
  variant = 'hero',
  className = '',
}: ThreeWaveBackdropProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareWebGL();
    const isChat = variant === 'chat';

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl && !isChat,
        alpha: !isChat,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    if (!isChat) {
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.setClearColor(0x000000, 0);
    } else {
      renderer.toneMapping = THREE.NoToneMapping;
    }

    // Smooth resolution scaling (slightly lighter on software WebGL so continuous chat shader stays responsive)
    const pixelRatio = isSoftwareGl
      ? isChat
        ? 0.72
        : 1
      : Math.min(window.devicePixelRatio, 2);
    renderer.setPixelRatio(pixelRatio);

    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 240);
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const startTime = performance.now();

    let disposed = false;
    let frameId = 0;
    let timerId = 0;
    let isVisible = true;

    // -------------------------------------------------------------------------
    // CHAT VARIANT: Full-bleed continuously auto-animating white liquid silk shader
    // -------------------------------------------------------------------------
    if (isChat) {
      const orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const quadGeo = new THREE.PlaneGeometry(2, 2);
      const silkMat = new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 1.4 },
          uResolution: { value: new THREE.Vector2(width, height) },
        },
        vertexShader: CHAT_SILK_VERTEX_SHADER,
        fragmentShader: CHAT_SILK_FRAGMENT_SHADER,
        depthTest: false,
        depthWrite: false,
      });

      const quad = new THREE.Mesh(quadGeo, silkMat);
      scene.add(quad);

      const renderSilk = (elapsedSec: number) => {
        silkMat.uniforms.uTime.value = 1.4 + elapsedSec;
        renderer.render(scene, orthoCam);
      };

      // Continuous autonomous animation loop (moves continuously without any user input)
      const tickChat = () => {
        if (disposed) return;
        if (isVisible) {
          const elapsed = (performance.now() - startTime) * 0.001;
          renderSilk(elapsed);
          if (isSoftwareGl) {
            scheduleAfterDraw(
              renderer,
              tickChat,
              (id) => {
                timerId = id;
              },
              80
            );
            return;
          }
        } else if (isSoftwareGl) {
          timerId = window.setTimeout(tickChat, 250);
          return;
        }
        frameId = requestAnimationFrame(tickChat);
      };

      const handleResize = () => {
        if (!container || disposed) return;
        const w = Math.max(container.clientWidth, 280);
        const h = Math.max(container.clientHeight, 240);
        renderer.setSize(w, h);
        silkMat.uniforms.uResolution.value.set(w, h);
        if (prefersReducedMotion) {
          renderSilk(0);
        }
      };

      const handleContextLost = (e: Event) => {
        e.preventDefault();
        setWebglFailed(true);
      };
      renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

      const observer = new IntersectionObserver(
        (entries) => {
          isVisible = entries[0]?.isIntersecting ?? true;
        },
        { threshold: 0.02 }
      );
      observer.observe(container);
      window.addEventListener('resize', handleResize);

      if (prefersReducedMotion) {
        renderSilk(0);
      } else {
        if (!isSoftwareGl) {
          renderer.compile(scene, orthoCam);
        }
        tickChat();
      }

      return () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        clearTimeout(timerId);
        observer.disconnect();
        window.removeEventListener('resize', handleResize);
        renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
        quadGeo.dispose();
        silkMat.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    }

    // -------------------------------------------------------------------------
    // HERO / SCHEDULER VARIANTS: Subtle architectural translucent 3D glass waves
    // -------------------------------------------------------------------------
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, variant === 'hero' ? 2.6 : 2.2, 8.8);
    camera.lookAt(0, 0, 0);

    const hemiLight = new THREE.HemisphereLight(0xf6fbfb, 0xeae4dc, 1.35);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.6);
    keyLight.position.set(6, 8, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x1e9e8e, 0.75);
    rimLight.position.set(-7, 3, -4);
    scene.add(rimLight);

    const ribbonGeo1 = new THREE.PlaneGeometry(18, 5.2, 64, 20);
    const ribbonGeo2 = new THREE.PlaneGeometry(18, 4.4, 64, 20);
    const basePos1 = new Float32Array(ribbonGeo1.attributes.position.array);
    const basePos2 = new Float32Array(ribbonGeo2.attributes.position.array);

    const ribbonMat1 = new THREE.MeshPhysicalMaterial({
      color: variant === 'hero' ? 0xd0e8e6 : 0xd5e8e6,
      roughness: 0.2,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.16,
      transparent: true,
      opacity: isSoftwareGl ? 0.54 : 0.66,
      transmission: isSoftwareGl ? 0 : 0.42,
      thickness: 0.9,
      ior: 1.42,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    const ribbonMat2 = new THREE.MeshPhysicalMaterial({
      color: variant === 'hero' ? 0xe7dfd4 : 0xe1ecee,
      roughness: 0.3,
      metalness: 0.01,
      clearcoat: 0.85,
      clearcoatRoughness: 0.2,
      transparent: true,
      opacity: isSoftwareGl ? 0.44 : 0.55,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    const wave1 = new THREE.Mesh(ribbonGeo1, ribbonMat1);
    wave1.rotation.x = -Math.PI * 0.38;
    wave1.rotation.z = variant === 'hero' ? -0.14 : 0.1;
    wave1.position.set(0, -0.35, -0.6);
    wave1.renderOrder = 2;
    scene.add(wave1);

    const wave2 = new THREE.Mesh(ribbonGeo2, ribbonMat2);
    wave2.rotation.x = -Math.PI * 0.34;
    wave2.rotation.z = variant === 'hero' ? -0.06 : 0.16;
    wave2.position.set(0.15, -0.9, -1.8);
    wave2.renderOrder = 1;
    scene.add(wave2);

    const deformRibbon = (
      geo: THREE.PlaneGeometry,
      base: Float32Array,
      time: number,
      scrollPhase: number,
      amp: number,
      freq: number
    ) => {
      const pos = geo.attributes.position as THREE.BufferAttribute;
      const arr = pos.array as Float32Array;
      for (let i = 0; i < arr.length; i += 3) {
        const bx = base[i];
        const by = base[i + 1];
        const z =
          Math.sin(bx * freq + time + scrollPhase) * amp +
          Math.cos(by * 0.85 - time * 0.7 + scrollPhase * 0.6) * (amp * 0.7);
        arr[i + 2] = z;
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    };

    let renderBusy = false;
    let renderDirty = false;
    let scrollFactor = 0;

    const renderFrame = (elapsedSec: number) => {
      deformRibbon(ribbonGeo1, basePos1, elapsedSec * 0.46, scrollFactor * 1.4, 0.58, 0.36);
      deformRibbon(ribbonGeo2, basePos2, elapsedSec * 0.38 + 1.6, scrollFactor * 1.1, 0.46, 0.31);
      wave1.position.y = -0.35 + Math.sin(scrollFactor * 0.8) * 0.25;
      renderer.render(scene, camera);
    };

    const requestSingleRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const elapsed = (performance.now() - startTime) * 0.001;
        renderFrame(prefersReducedMotion ? 0.6 : elapsed);
        const done = () => {
          renderBusy = false;
          if (renderDirty && !disposed) requestSingleRender();
        };
        if (isSoftwareGl) {
          scheduleAfterDraw(
            renderer,
            done,
            (id) => {
              timerId = id;
            },
            90
          );
        } else {
          done();
        }
      });
    };

    const tick = () => {
      if (disposed) return;
      if (isVisible) {
        const elapsed = (performance.now() - startTime) * 0.001;
        renderFrame(elapsed);
      }
      frameId = requestAnimationFrame(tick);
    };

    const handleScroll = () => {
      scrollFactor = window.scrollY * 0.0022;
      if (isSoftwareGl || prefersReducedMotion) {
        requestSingleRender();
      }
    };

    const handleResize = () => {
      if (!container || disposed) return;
      const w = Math.max(container.clientWidth, 300);
      const h = Math.max(container.clientHeight, 240);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (isSoftwareGl || prefersReducedMotion) {
        requestSingleRender();
      }
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible && (isSoftwareGl || prefersReducedMotion)) {
          requestSingleRender();
        }
      },
      { threshold: 0.02 }
    );
    observer.observe(container);

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);

    scrollFactor = window.scrollY * 0.0022;
    if (prefersReducedMotion || isSoftwareGl) {
      requestSingleRender();
    } else {
      renderer.compile(scene, camera);
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(timerId);
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      ribbonGeo1.dispose();
      ribbonGeo2.dispose();
      ribbonMat1.dispose();
      ribbonMat2.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [variant]);

  if (webglFailed) {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none select-none bg-gradient-to-br from-[#F7F9FB] via-[#EDF1F5] to-[#FFFFFF] ${className}`}
      />
    );
  }

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      data-testid={`three-wave-${variant}`}
      className={`pointer-events-none select-none overflow-hidden ${className}`}
    />
  );
}
