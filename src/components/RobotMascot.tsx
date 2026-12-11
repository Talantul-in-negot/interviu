import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * Procedural 3D robot mascot, ported from Talantul-in-negot/romana's helper.js
 * (makeBot/tick), using the `three` npm package instead of loading it from a CDN.
 * Falls back to the project's flat 2D SVG robot if WebGL isn't available.
 */

export type RobotMood = 'ok' | 'happy' | 'worry';

interface Bot {
  el: HTMLCanvasElement;
  look: number;
  lookY: number;
  setMood: (m: RobotMood) => void;
  hop: (t: number) => void;
  wave: (t: number) => void;
  tick: (t: number) => void;
  dispose: () => void;
}

function makeBot(width: number, height: number): Bot | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.setSize(width, height);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, width / height, 0.1, 50);
  camera.position.set(0, 0.35, 7.2);
  camera.lookAt(0, 0.15, 0);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x7a96b8, 0.9));
  const key = new THREE.DirectionalLight(0xffffff, 0.9);
  key.position.set(-3, 4, 5);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x9cc8ff, 0.6);
  rim.position.set(3, 1, -3);
  scene.add(rim);

  const std = (c: number, r: number, m = 0, e = 0x000000) =>
    new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, emissive: e });

  const g = new THREE.Group();
  scene.add(g);
  const head = new THREE.Group();
  g.add(head);

  const shell = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), std(0x7cc5f7, 0.32, 0.15));
  shell.scale.set(1.08, 0.95, 0.92);
  head.add(shell);

  const screen = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), std(0x0f2440, 0.18, 0.3));
  screen.scale.set(0.8, 0.6, 0.42);
  screen.position.set(0, 0.02, 0.6);
  head.add(screen);

  const glow = new THREE.MeshStandardMaterial({
    color: 0x8ff0ff,
    emissive: 0x4fdcff,
    emissiveIntensity: 1.1,
    roughness: 0.3,
  });
  const eyes = [-0.3, 0.3].map((x) => {
    const e = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), glow);
    e.scale.set(0.12, 0.17, 0.06);
    e.position.set(x, 0.08, 1.0);
    head.add(e);
    return e;
  });
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.035, 12, 32, Math.PI), glow);
  mouth.position.set(0, -0.2, 1.0);
  mouth.rotation.z = Math.PI;
  head.add(mouth);

  [-1, 1].forEach((s) => {
    const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 32), std(0x4a9bd9, 0.35, 0.2));
    ear.rotation.z = Math.PI / 2;
    ear.position.set(s * 1.07, 0.02, 0);
    head.add(ear);
  });
  const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.42, 16), std(0x4a9bd9, 0.4));
  stalk.position.y = 1.08;
  head.add(stalk);
  const tipMat = new THREE.MeshStandardMaterial({
    color: 0xffd54f,
    emissive: 0xffb300,
    emissiveIntensity: 0.8,
    roughness: 0.3,
  });
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.13, 32, 24), tipMat);
  tip.position.y = 1.34;
  head.add(tip);

  const arms = [-1, 1].map((s) => {
    const a = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), std(0x5aa8e0, 0.35, 0.1));
    a.scale.set(0.16, 0.24, 0.16);
    a.position.set(s * 1.0, -0.62, 0.15);
    g.add(a);
    return a;
  });

  const self: Bot & { mood: RobotMood; hopAt: number; waveAt: number } = {
    el: renderer.domElement,
    mood: 'ok',
    look: 0,
    lookY: 0,
    hopAt: -9,
    waveAt: -9,
    setMood(m) {
      self.mood = m;
      tipMat.color.set(m === 'worry' ? 0xff8a65 : 0xffd54f);
      tipMat.emissive.set(m === 'worry' ? 0xff5722 : 0xffb300);
      mouth.scale.set(m === 'happy' ? 1.7 : 1, m === 'happy' ? 1.7 : 1, 1);
      mouth.position.y = m === 'happy' ? -0.24 : -0.2;
    },
    hop(t) {
      self.hopAt = t;
    },
    wave(t) {
      self.waveAt = t;
      self.hopAt = t;
    },
    tick(t) {
      const reduced =
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const a = reduced ? 0 : 1;
      const dt = t - self.hopAt;
      const hop = dt < 0.6 ? Math.sin((dt / 0.6) * Math.PI) * 0.35 : 0;
      const cheer = self.mood === 'happy' && dt < 2.2 ? (dt / 2.2) * Math.PI * 2 : 0;

      g.position.y = a * (Math.sin(t * 1.8) * 0.07 + hop);
      g.rotation.y = a * (Math.sin(t * 0.6) * 0.2 + self.look * 0.75) + cheer;
      head.rotation.x = a * self.lookY * 0.5;
      head.rotation.z =
        a * (self.mood === 'worry' ? Math.sin(t * 1.3) * 0.08 : Math.sin(t * 0.9) * 0.04);

      const wd = t - self.waveAt;
      const waving = wd >= 0 && wd < 2.2;
      const bd = wd - 0.1;
      const blink =
        t % 4.3 < 0.13 || (bd > 0 && bd < 0.14) || (bd > 0.35 && bd < 0.49) ? 0.15 : 1;
      eyes.forEach((e) => {
        e.scale.y = 0.17 * blink;
        e.position.x = Math.sign(e.position.x) * 0.3 + self.look * 0.1;
        e.position.y = 0.08 - self.lookY * 0.08;
      });
      arms.forEach((arm, i) => {
        if (i && waving) {
          arm.position.set(1.18, -0.05, 0.2);
          arm.rotation.z = a * Math.sin(wd * 15) * 0.7;
          return;
        }
        arm.position.set(i ? 1.0 : -1.0, -0.62, 0.15);
        arm.rotation.z =
          a *
          (self.mood === 'happy' && dt < 2.2
            ? (i ? -1 : 1) * Math.sin(t * 9) * 0.6
            : Math.sin(t * 1.8 + i) * 0.15);
      });
      tipMat.emissiveIntensity = 0.6 + 0.4 * Math.sin(t * 3.5);
      renderer.render(scene, camera);
    },
    dispose() {
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => m.dispose());
        }
      });
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
  return self;
}

/** Flat 2D fallback robot (same design language) used when WebGL is unavailable. */
export function RobotFallbackSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="64"
      height="72"
      viewBox="0 0 64 72"
      role="img"
      aria-label="Mascota robot a aplicației"
    >
      <defs>
        <radialGradient id="botBody2d" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#bfe0fb" />
          <stop offset=".55" stopColor="#7cc5f7" />
          <stop offset="1" stopColor="#3a85c4" />
        </radialGradient>
        <radialGradient id="botFace2d" cx="40%" cy="30%" r="80%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#d6e2f0" />
        </radialGradient>
        <radialGradient id="botTip2d" cx="40%" cy="35%" r="65%">
          <stop offset="0" stopColor="#fff6c2" />
          <stop offset="1" stopColor="#f5b400" />
        </radialGradient>
      </defs>
      <line x1="32" y1="6" x2="32" y2="15" stroke="#4a9bd9" strokeWidth="3" strokeLinecap="round" />
      <circle cx="32" cy="6" r="4.2" fill="url(#botTip2d)" />
      <rect x="8" y="26" width="5" height="14" rx="2.5" fill="#0f2440" />
      <rect x="51" y="26" width="5" height="14" rx="2.5" fill="#0f2440" />
      <rect x="10" y="14" width="44" height="40" rx="15" fill="url(#botBody2d)" />
      <rect x="15" y="21" width="34" height="25" rx="10" fill="url(#botFace2d)" />
      <ellipse cx="25" cy="32" rx="3.4" ry="4.2" fill="#0f2440" />
      <ellipse cx="39" cy="32" rx="3.4" ry="4.2" fill="#0f2440" />
      <path d="M27 39.5 q5 3.5 10 0" stroke="#0f2440" strokeWidth="2" fill="none" strokeLinecap="round" />
      <rect x="22" y="55" width="20" height="8" rx="4" fill="url(#botBody2d)" />
    </svg>
  );
}

export interface RobotMascotProps {
  size?: number;
  mood?: RobotMood;
  /**
   * When provided, the robot glances toward this element for ~2.8s (like
   * helper.js's lookQ) instead of the cursor. Pass `glanceKey` so a new
   * glance triggers whenever the target's content changes (e.g. a new
   * question appears); otherwise it only glances once, on mount. Outside a
   * glance, the robot always tracks the mouse — this is a temporary look,
   * never a permanent lock, so several robots on the same page keep
   * following the cursor together.
   */
  lookAtRef?: React.RefObject<HTMLElement>;
  glanceKey?: unknown;
  className?: string;
  /** Makes the mascot clickable (and focusable), e.g. to open the assistant. */
  onClick?: () => void;
  /** Pass a changing value (e.g. a counter) so repeating the same `mood` still re-triggers the hop/cheer animation. */
  moodKey?: unknown;
}

export function RobotMascot({
  size = 110,
  mood = 'ok',
  lookAtRef,
  glanceKey,
  className,
  onClick,
  moodKey,
}: RobotMascotProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const botRef = useRef<Bot | null>(null);
  const [supportsWebGL, setSupportsWebGL] = useState(true);
  const aimRef = useRef<(px: number, py: number) => void>(() => {});
  const clockRef = useRef<() => number>(() => 0);
  const lockUntilRef = useRef(0);
  const lastMouseRef = useRef({ x: window.innerWidth / 2, y: window.innerHeight / 2 });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const bot = makeBot(size, Math.round(size * 1.11));
    if (!bot) {
      setSupportsWebGL(false);
      return;
    }
    botRef.current = bot;
    container.replaceChildren(bot.el);

    let raf = 0;
    const t0 = performance.now();
    const clock = () => (performance.now() - t0) / 1000;
    clockRef.current = clock;
    bot.wave(clock());

    const aim = (px: number, py: number) => {
      const r = container.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      bot.look = Math.max(-1, Math.min(1, (px - cx) / 350));
      bot.lookY = Math.max(-1, Math.min(1, (py - cy) / 300));
    };
    aimRef.current = aim;

    const onMouseMove = (e: MouseEvent) => {
      lastMouseRef.current = { x: e.clientX, y: e.clientY };
      if (clock() < lockUntilRef.current) return;
      aim(e.clientX, e.clientY);
    };
    window.addEventListener('mousemove', onMouseMove);

    const loop = () => {
      if (container.isConnected && container.offsetWidth > 0) bot.tick(clock());
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMouseMove);
      bot.dispose();
    };
  }, [size]);

  useEffect(() => {
    botRef.current?.setMood(mood);
    if (mood === 'ok') return;
    botRef.current?.hop(clockRef.current());
    const revert = setTimeout(() => botRef.current?.setMood('ok'), 2600);
    return () => clearTimeout(revert);
  }, [mood, moodKey]);

  useEffect(() => {
    const el = lookAtRef?.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    aimRef.current(r.left + r.width / 2, r.top + r.height / 2);
    lockUntilRef.current = clockRef.current() + 2.8;
    const t = setTimeout(() => {
      aimRef.current(lastMouseRef.current.x, lastMouseRef.current.y);
    }, 2900);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [glanceKey]);

  const handleClick = () => {
    botRef.current?.wave(clockRef.current());
    onClick?.();
  };

  const interactiveProps = onClick
    ? {
        role: 'button' as const,
        tabIndex: 0,
        'aria-label': 'Întreabă-mă',
        onClick: handleClick,
        onKeyDown: (e: React.KeyboardEvent) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleClick();
          }
        },
      }
    : { 'aria-hidden': true as const };

  if (!supportsWebGL) {
    return (
      <span className={onClick ? 'focus-ring cursor-pointer rounded-full' : undefined} {...interactiveProps}>
        <RobotFallbackSvg className={className} />
      </span>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`${className ?? ''} ${onClick ? 'focus-ring cursor-pointer rounded-full' : ''}`}
      style={{ width: size, height: Math.round(size * 1.11) }}
      {...interactiveProps}
    />
  );
}
