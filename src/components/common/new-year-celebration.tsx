"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { PartyPopper, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ParticleShape = "ribbon" | "dot";

type ConfettiParticle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  shape: ParticleShape;
  tiltAngle: number;
  tiltSpeed: number;
  rotation: number;
  rotationSpeed: number;
  wobblePhase: number;
  life: number;
  maxLife: number;
};

type BurstOptions = {
  x: number;
  y: number;
  count: number;
  angleDeg: number;
  spreadDeg: number;
  minSpeed: number;
  maxSpeed: number;
  accentColor?: string;
};

type BalloonSpec = {
  id: string;
  label: string;
  color: string;
  widthClass: string;
  duration: string;
  delay?: string;
  className: string;
};

const CONFETTI_COLORS = [
  "#F59E0B",
  "#FBBF24",
  "#FB7185",
  "#38BDF8",
  "#34D399",
  "#A78BFA",
];

const MARGIN_BALLOONS: BalloonSpec[] = [
  {
    id: "top-right-gold",
    label: "Pop gold balloon for confetti",
    color: "#F59E0B",
    widthClass: "w-8",
    duration: "6.4s",
    className: "absolute top-8 right-5 xl:right-12",
  },
  {
    id: "top-right-rose",
    label: "Pop rose balloon for confetti",
    color: "#FB7185",
    widthClass: "w-7",
    duration: "7.6s",
    delay: "-2.2s",
    className: "absolute top-24 right-14 xl:right-24",
  },
  {
    id: "top-left-sky",
    label: "Pop sky blue balloon for confetti",
    color: "#38BDF8",
    widthClass: "w-8",
    duration: "7.1s",
    delay: "-1.1s",
    className: "absolute top-12 left-5 xl:left-12",
  },
  {
    id: "mid-left-mint",
    label: "Pop mint balloon for confetti",
    color: "#34D399",
    widthClass: "w-7",
    duration: "8.2s",
    delay: "-3.4s",
    className: "absolute top-[44vh] left-6 xl:left-14",
  },
  {
    id: "mid-right-violet",
    label: "Pop violet balloon for confetti",
    color: "#A78BFA",
    widthClass: "w-7",
    duration: "7.4s",
    delay: "-4.1s",
    className: "absolute top-[48vh] right-6 xl:right-14 hidden xl:block",
  },
];

const CARD_BALLOONS: BalloonSpec[] = [
  {
    id: "card-gold",
    label: "Pop gold balloon for confetti",
    color: "#F59E0B",
    widthClass: "w-5",
    duration: "5.8s",
    className: "-rotate-12",
  },
  {
    id: "card-rose",
    label: "Pop rose balloon for confetti",
    color: "#FB7185",
    widthClass: "w-4",
    duration: "6.6s",
    delay: "-1.5s",
    className: "translate-y-1 rotate-12",
  },
];

const emptySubscribe = () => () => {};
const wishListeners = new Set<() => void>();

/** Returns at least 2027, advancing to the upcoming New Year in December. */
function getCelebrationYear(date = new Date()): number {
  const target =
    date.getMonth() === 11 ? date.getFullYear() + 1 : date.getFullYear();
  return Math.max(2027, target);
}

function getDismissKey(year: number): string {
  return `new-year-wish-dismissed-${year}`;
}

function subscribeWishDismissed(listener: () => void) {
  wishListeners.add(listener);
  return () => {
    wishListeners.delete(listener);
  };
}

function getWishDismissedSnapshot(): boolean {
  try {
    return sessionStorage.getItem(getDismissKey(getCelebrationYear())) === "1";
  } catch {
    return false;
  }
}

function dismissWishForSession() {
  try {
    sessionStorage.setItem(getDismissKey(getCelebrationYear()), "1");
  } catch {
    // Ignore storage errors in restricted browsing contexts.
  }
  wishListeners.forEach((listener) => listener());
}

function useIsMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

/** Lightweight SVG balloon with subtle specular highlight and string. */
function BalloonSvg({
  color,
  className,
}: {
  color: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 36 74"
      fill="none"
      aria-hidden="true"
      className={cn("h-auto drop-shadow-xs", className)}
    >
      <path
        d="M 18 42 C 13 51, 23 59, 17 72"
        stroke="currentColor"
        strokeOpacity="0.32"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      <path
        d="M 15.6 40.5 L 20.4 40.5 L 18 37.5 Z"
        fill={color}
        fillOpacity="0.85"
      />
      <ellipse
        cx="18"
        cy="20"
        rx="13"
        ry="16.5"
        fill={color}
        fillOpacity="0.82"
        stroke="currentColor"
        strokeOpacity="0.14"
        strokeWidth="0.9"
      />
      <path
        d="M 11.5 11.5 C 9.5 14.5, 9.5 18.5, 11 21.5"
        stroke="white"
        strokeOpacity="0.55"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Interactive floating balloon that pops with a confetti burst when clicked. */
function BalloonButton({
  spec,
  isPopped,
  baseOpacityClass,
  onPop,
}: {
  spec: BalloonSpec;
  isPopped: boolean;
  baseOpacityClass: string;
  onPop: (
    balloonId: string,
    color: string,
    event: React.MouseEvent<HTMLButtonElement>,
  ) => void;
}) {
  return (
    <button
      type="button"
      onClick={(event) => onPop(spec.id, spec.color, event)}
      aria-label={spec.label}
      style={{
        animationDuration: spec.duration,
        animationDelay: spec.delay,
      }}
      className={cn(
        "balloon-float rounded-full text-foreground transition-all duration-200 hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none",
        spec.className,
        isPopped
          ? "pointer-events-none scale-150 opacity-0"
          : cn("pointer-events-auto", baseOpacityClass),
      )}
    >
      <BalloonSvg color={spec.color} className={spec.widthClass} />
    </button>
  );
}

/** Renders the New Year greeting card, clickable small balloons, and canvas confetti. */
export function NewYearCelebration() {
  const mounted = useIsMounted();
  const isDismissed = useSyncExternalStore(
    subscribeWishDismissed,
    getWishDismissedSnapshot,
    () => true,
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<ConfettiParticle[]>([]);
  const rafRef = useRef<number | null>(null);
  const respawnTimersRef = useRef<Map<string, number>>(new Map());
  const hasFiredWelcomeRef = useRef(false);

  const [poppedIds, setPoppedIds] = useState<Set<string>>(() => new Set());
  const [celebrateCount, setCelebrateCount] = useState(0);

  const syncCanvasSize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }, []);

  const ensureLoopRunning = useCallback(() => {
    if (rafRef.current !== null) return;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) {
        rafRef.current = null;
        return;
      }

      const step = Math.min((now - lastTime) / 16.67, 2.5);
      lastTime = now;

      const width = window.innerWidth;
      const height = window.innerHeight;
      ctx.clearRect(0, 0, width, height);

      const nextParticles: ConfettiParticle[] = [];

      for (const p of particlesRef.current) {
        const drag = Math.pow(0.985, step);
        p.vx *= drag;
        p.vy = p.vy * drag + 0.16 * step;
        p.wobblePhase += 0.08 * step;
        p.x += (p.vx + Math.sin(p.wobblePhase) * 0.45) * step;
        p.y += p.vy * step;
        p.tiltAngle += p.tiltSpeed * step;
        p.rotation += p.rotationSpeed * step;
        p.life += step;

        if (p.life >= p.maxLife || p.y > height + 40) continue;

        const fadeStart = p.maxLife * 0.72;
        const alpha =
          p.life > fadeStart
            ? Math.max(0, 1 - (p.life - fadeStart) / (p.maxLife - fadeStart))
            : 1;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;

        if (p.shape === "ribbon") {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.scale(1, Math.cos(p.tiltAngle));
          ctx.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.6);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.35, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
        nextParticles.push(p);
      }

      particlesRef.current = nextParticles;

      if (nextParticles.length > 0) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const spawnBurst = useCallback(
    ({
      x,
      y,
      count,
      angleDeg,
      spreadDeg,
      minSpeed,
      maxSpeed,
      accentColor,
    }: BurstOptions) => {
      if (prefersReducedMotion()) return;
      syncCanvasSize();

      const palette = accentColor
        ? [accentColor, accentColor, ...CONFETTI_COLORS]
        : CONFETTI_COLORS;

      for (let i = 0; i < count; i++) {
        const angleRad =
          ((angleDeg + randomBetween(-spreadDeg / 2, spreadDeg / 2)) *
            Math.PI) /
          180;
        const speed = randomBetween(minSpeed, maxSpeed);

        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(angleRad) * speed,
          vy: Math.sin(angleRad) * speed,
          size: randomBetween(5.5, 9.5),
          color: palette[Math.floor(Math.random() * palette.length)],
          shape: Math.random() < 0.78 ? "ribbon" : "dot",
          tiltAngle: randomBetween(0, Math.PI * 2),
          tiltSpeed: randomBetween(0.06, 0.16),
          rotation: randomBetween(0, Math.PI * 2),
          rotationSpeed: randomBetween(-0.08, 0.08),
          wobblePhase: randomBetween(0, Math.PI * 2),
          life: 0,
          maxLife: randomBetween(110, 175),
        });
      }

      ensureLoopRunning();
    },
    [ensureLoopRunning, syncCanvasSize],
  );

  const fireCelebrateShow = useCallback(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    spawnBurst({
      x: w * 0.14,
      y: h * 0.88,
      count: 42,
      angleDeg: -60,
      spreadDeg: 48,
      minSpeed: 9,
      maxSpeed: 16,
    });
    spawnBurst({
      x: w * 0.86,
      y: h * 0.88,
      count: 42,
      angleDeg: -120,
      spreadDeg: 48,
      minSpeed: 9,
      maxSpeed: 16,
    });
    spawnBurst({
      x: w * 0.5,
      y: h * 0.12,
      count: 24,
      angleDeg: 90,
      spreadDeg: 120,
      minSpeed: 2,
      maxSpeed: 6,
    });
  }, [spawnBurst]);

  // Fire a welcome burst once on initial visit mount when the greeting has not been dismissed.
  useEffect(() => {
    if (!mounted || hasFiredWelcomeRef.current || getWishDismissedSnapshot()) {
      return;
    }
    hasFiredWelcomeRef.current = true;
    const w = window.innerWidth;
    const h = window.innerHeight;

    const timer = window.setTimeout(() => {
      spawnBurst({
        x: w * 0.16,
        y: h * 0.18,
        count: 28,
        angleDeg: 55,
        spreadDeg: 55,
        minSpeed: 4,
        maxSpeed: 10,
      });
      spawnBurst({
        x: w * 0.84,
        y: h * 0.18,
        count: 28,
        angleDeg: 125,
        spreadDeg: 55,
        minSpeed: 4,
        maxSpeed: 10,
      });
    }, 280);

    return () => window.clearTimeout(timer);
  }, [mounted, spawnBurst]);

  useEffect(() => {
    if (!mounted) return;
    syncCanvasSize();
    window.addEventListener("resize", syncCanvasSize);
    const timers = respawnTimersRef.current;

    return () => {
      window.removeEventListener("resize", syncCanvasSize);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      timers.forEach((id) => window.clearTimeout(id));
      timers.clear();
    };
  }, [mounted, syncCanvasSize]);

  const handleBalloonPop = (
    balloonId: string,
    color: string,
    event: React.MouseEvent<HTMLButtonElement>,
  ) => {
    if (prefersReducedMotion()) return;
    const rect = event.currentTarget.getBoundingClientRect();
    spawnBurst({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height * 0.35,
      count: 28,
      angleDeg: -90,
      spreadDeg: 150,
      minSpeed: 3.5,
      maxSpeed: 8.5,
      accentColor: color,
    });

    setPoppedIds((prev) => {
      const next = new Set(prev);
      next.add(balloonId);
      return next;
    });

    const existingTimer = respawnTimersRef.current.get(balloonId);
    if (existingTimer) window.clearTimeout(existingTimer);

    const timerId = window.setTimeout(() => {
      setPoppedIds((prev) => {
        const next = new Set(prev);
        next.delete(balloonId);
        return next;
      });
      respawnTimersRef.current.delete(balloonId);
    }, 2400);

    respawnTimersRef.current.set(balloonId, timerId);
  };

  const handleCelebrateClick = () => {
    fireCelebrateShow();
    setCelebrateCount((count) => count + 1);
  };

  if (!mounted) return null;

  const year = getCelebrationYear();

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[60] h-full w-full"
      />

      {/* Small ambient balloons in outer desktop gutters */}
      <div className="pointer-events-none fixed inset-0 z-10 hidden overflow-hidden select-none lg:block">
        {MARGIN_BALLOONS.map((spec) => (
          <BalloonButton
            key={spec.id}
            spec={spec}
            isPopped={poppedIds.has(spec.id)}
            baseOpacityClass="opacity-85 hover:opacity-100"
            onPop={handleBalloonPop}
          />
        ))}
      </div>

      {/* New Year wish card for new site visits */}
      {!isDismissed && (
        <aside
          aria-label={`Happy New Year ${year} greeting`}
          className="animate-in fade-in-0 slide-in-from-bottom-3 fixed bottom-5 left-4 z-30 w-[calc(100vw-5.75rem)] max-w-[300px] duration-300 sm:bottom-6 sm:left-6"
        >
          {/* Pair of small balloons tucked onto the greeting card (visible on all viewports) */}
          <div className="pointer-events-none absolute -top-7 left-3 flex items-end gap-0.5 select-none">
            {CARD_BALLOONS.map((spec) => (
              <BalloonButton
                key={spec.id}
                spec={spec}
                isPopped={poppedIds.has(spec.id)}
                baseOpacityClass="opacity-95"
                onPop={handleBalloonPop}
              />
            ))}
          </div>

          <div className="relative rounded-2xl border border-dashed border-muted-foreground/30 bg-background/95 px-4 py-3.5 text-foreground shadow-lg backdrop-blur-md">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
                <Sparkles
                  className="size-3 text-amber-500"
                  aria-hidden="true"
                />
                Welcome {year}
              </span>
              <button
                type="button"
                onClick={dismissWishForSession}
                aria-label="Dismiss New Year wish"
                className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            </div>

            <h2 className="mt-1.5 font-serif text-base font-medium tracking-tight text-foreground">
              Happy New Year {year}!
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Welcome to my site — wishing you joy, good health, and a wonderful{" "}
              {year} ahead.
            </p>

            <div className="mt-3 flex items-center gap-2.5">
              <Button
                type="button"
                size="sm"
                onClick={handleCelebrateClick}
                className="gap-1.5 rounded-full px-3 text-xs"
              >
                <PartyPopper className="size-3.5" aria-hidden="true" />
                Celebrate
              </Button>
              {celebrateCount > 0 && (
                <span className="font-mono text-[11px] text-muted-foreground">
                  Cheers{celebrateCount > 1 ? ` ×${celebrateCount}` : "!"}
                </span>
              )}
            </div>
          </div>
        </aside>
      )}
    </>
  );
}
