"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
} from "react";

type Face = { key: string; symbol: string; color: string };

export default function Home() {
  /* --------------------------------------------------------------------- */
  /*  1️⃣  Definición de las caras del cubo (memoizada)                     */
  /* --------------------------------------------------------------------- */
  const faces = useMemo<Face[]>(
    () => [
      {
        key: "Nun",
        symbol: "נ",
        color: "bg-gradient-to-br from-teal-300 to-emerald-500",
      },
      {
        key: "Gimel",
        symbol: "ג",
        color: "bg-gradient-to-br from-rose-300 to-pink-500",
      },
      {
        key: "Hei",
        symbol: "ה",
        color: "bg-gradient-to-br from-amber-300 to-orange-500",
      },
      {
        key: "Shin",
        symbol: "ש",
        color: "bg-gradient-to-br from-indigo-300 to-violet-500",
      },
    ],
    []
  );

  /* --------------------------------------------------------------------- */
  /*  2️⃣  Estado del cubo y tema                                         */
  /* --------------------------------------------------------------------- */
  const [rotation, setRotation] = useState(0); // grados en Y
  const [tilt, setTilt] = useState(-10); // grados en X
  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    if (typeof window === "undefined") return "light";
    const stored = localStorage.getItem("theme");
    if (stored === "light" || stored === "dark") return stored;
    const prefersDark =
      window.matchMedia?.("(prefers-color-scheme: dark)").matches;
    return prefersDark ? "dark" : "light";
  });
  const [hydrated] = useState<boolean>(() => typeof window !== "undefined");

  // Aplicar el tema al <html>
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  // Cara aleatoria al iniciar (solo cliente, sin mismatch de SSR)
  useEffect(() => {
    if (!hydrated) return;
    const baseAngles = [0, 90, 180, 270];
    const idx = Math.floor(Math.random() * baseAngles.length);
    const angle = baseAngles[idx];
    try {
      localStorage.setItem("initialAngle", String(angle));
    } catch {}
    setTimeout(() => {
      setRotation(angle);
      const quadrant = Math.round((angle % 360) / 90) % 4;
      const mapping = [0, 3, 2, 1];
      setActiveIndex(mapping[quadrant]);
    }, 0);
  }, [hydrated]);

  /* --------------------------------------------------------------------- */
  /*  3️⃣  Lógica de giro (funciones memoizadas)                           */
  /* --------------------------------------------------------------------- */
  const spin = useCallback(() => {
    if (isSpinning) return;
    setIsSpinning(true);
    setResult(null);

    const targetIdx = Math.floor(Math.random() * faces.length);
    const fullTurns = Math.floor(Math.random() * 4) + 7; // 7‑10 vueltas
    const baseAngles = [0, 90, 180, 270];
    const targetAngle = fullTurns * 360 + baseAngles[targetIdx];

    setTilt(-18);
    setRotation(targetAngle); // parte de 0 → targetAngle
    setTimeout(() => setTilt(-10), 300);
  }, [faces.length, isSpinning]);

  const spinWithDirection = useCallback(
    (dir: number) => {
      if (isSpinning) return;
      setIsSpinning(true);
      setResult(null);

      const targetIdx = Math.floor(Math.random() * faces.length);
      const fullTurns = Math.floor(Math.random() * 4) + 7;
      const baseAngles = [0, 90, 180, 270];
      const targetAngle = fullTurns * 360 + baseAngles[targetIdx];

      setTilt(-18);
      setRotation((prev) => prev + dir * targetAngle);
      setTimeout(() => setTilt(-10), 300);
    },
    [faces.length, isSpinning]
  );

  /* --------------------------------------------------------------------- */
  /*  4️⃣  Detección de final de transición                               */
  /* --------------------------------------------------------------------- */
  const onTransitionEnd = useCallback(() => {
    const angle = ((rotation % 360) + 360) % 360; // 0‑359
    const quadrant = Math.round(angle / 90) % 4; // 0‑3

    // La correspondencia depende de la forma en que están giradas las caras.
    // 0 → front, 1 → right, 2 → back, 3 → left.
    const mapping = [0, 3, 2, 1];
    const index = mapping[quadrant];

    const key = faces[index].key;

    setResult(key);
    setActiveIndex(index);
    setIsSpinning(false);
    setTilt(-4);
  }, [faces, rotation]);

  /* --------------------------------------------------------------------- */
  /*  5️⃣  Gestión del gesto de arrastre                                   */
  /* --------------------------------------------------------------------- */
  const drag = useRef<{
    active: boolean;
    lastX: number;
    lastTime: number;
    velocity: number;
    moved: number;
  }>({
    active: false,
    lastX: 0,
    lastTime: 0,
    velocity: 0,
    moved: 0,
  });

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (isSpinning) return;
    drag.current = {
      active: true,
      lastX: e.clientX,
      lastTime: performance.now(),
      velocity: 0,
      moved: 0,
    };
    setTilt(-12);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current.active || isSpinning) return;

    const now = performance.now();
    const dx = e.clientX - drag.current.lastX;
    const dt = Math.max(1, now - drag.current.lastTime);

    drag.current.velocity = dx / dt; // px / ms
    drag.current.lastX = e.clientX;
    drag.current.lastTime = now;
    drag.current.moved += Math.abs(dx);

    setRotation((prev) => prev + dx * 0.8);
  };

  const finishDrag = () => {
    if (!drag.current.active) return;

    const dir = drag.current.velocity >= 0 ? 1 : -1;
    drag.current.active = false;
    setTilt(-10);

    if (drag.current.moved > 30) {
      // Si se arrastró lo suficiente, lanzamos un giro “natural”.
      spinWithDirection(dir);
    }
  };

  /* --------------------------------------------------------------------- */
  /*  6️⃣  Renderizado                                                    */
  /* --------------------------------------------------------------------- */
  return (
    <div className="min-h-screen w-full bg-background text-foreground">
      <main className="mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center px-6 py-12">
        {/* -------------------------------------------------
            Botón de cambio de tema (accesibilidad)
            ------------------------------------------------- */}
        <button
          aria-label="Cambiar tema"
          aria-pressed={hydrated ? (theme === "dark" ? "true" : "false") : "false"}
          suppressHydrationWarning={true}
          onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
          className="fixed right-6 top-6 h-10 w-20 rounded-full shadow-md backdrop-blur transition hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          style={{
            background: "var(--switch-track)",
            borderColor: "var(--switch-border)",
            borderWidth: 1,
          }}
        >
          <div className="relative h-full w-full">
            <span
              className="absolute left-1 top-1 h-8 w-8 rounded-full transition-transform duration-300 ease-out"
              style={{
                transform: "translateX(var(--switch-offset))",
                backgroundColor: "var(--switch-knob)",
              }}
            />
          </div>
        </button>

        <div className="flex w-full flex-col items-center gap-10">
          {/* ----------------------- CUBO ----------------------- */}
          <div className="scene" style={{ perspective: 900 }}>
            <div
              className="cube relative h-[180px] w-[180px] sm:h-[220px] sm:w-[220px] md:h-[260px] md:w-[260px]"
              style={{
                transformStyle: "preserve-3d",
                transform: `rotateX(${tilt}deg) rotateY(${rotation}deg)`,
                transition: isSpinning
                  ? "transform 2.4s cubic-bezier(0.2,0.8,0.2,1)"
                  : "transform 0.3s ease",
                touchAction: "none",
              }}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={finishDrag}
              onPointerLeave={finishDrag}
              onTransitionEnd={onTransitionEnd}
            >
              {/* ---------- Cada cara del cubo ---------- */}
              {faces.map((face, i) => {
                const mapping = [0, 3, 2, 1];
                const angle = ((rotation % 360) + 360) % 360;
                const quadrant = Math.round(angle / 90) % 4;
                const currentIndex = mapping[quadrant];
                const visible = isSpinning || (activeIndex ?? currentIndex) === i;
                const transform = [
                  "translateZ(120px) scaleY(0.99) scaleX(0.99)",
                  "rotateY(90deg) translateZ(120px) scaleY(0.99) scaleX(0.99)",
                  "rotateY(180deg) translateZ(120px) scaleY(0.99) scaleX(0.99)",
                  "rotateY(270deg) translateZ(120px) scaleY(0.99) scaleX(0.99)",
                ][i];

                return (
                  <div
                    key={face.key}
                    className={`face ${face.color} absolute left-0 top-0 flex h-full w-full items-center justify-center rounded-[28px] shadow-[0_12px_40px_rgba(0,0,0,0.12)]`}
                    style={{
                      transform,
                      backfaceVisibility: "hidden",
                      opacity: visible ? 1 : 0,
                      transition: "opacity 150ms ease",
                    }}
                  >
                    <span className="text-8xl font-semibold text-white drop-shadow-md">
                      {face.symbol}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ----------------------- CONTROLES ----------------------- */}
          <div className="mt-6 flex flex-col items-center gap-4 sm:flex-row sm:gap-8">
            <button
              onClick={spin}
              disabled={isSpinning}
              className="rounded-full bg-sky-600 px-6 py-3 text-white transition-colors hover:bg-sky-500 disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Girar
            </button>

            <div
              className="rounded-full px-5 py-2 text-sm"
              style={{
                background: "var(--surface)",
                borderColor: "var(--surface-border)",
                borderWidth: 1,
              }}
            >
              {result ? `Resultado: ${result}` : "Resultado: —"}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
