import { useEffect, useLayoutEffect, useRef, useState } from "react";
import player from "../../tools/record-pickup-study/assets/turntable/player-source.webp";
import hardware from "../../tools/record-pickup-study/assets/turntable/hardware-r2.png";
import rim from "../../tools/record-pickup-study/assets/turntable/platter-neutral-r2.png";
import record from "../../tools/record-pickup-study/assets/turntable/photo-1-r1.png";

// Photo 1's accepted registration, framing and gain from the pickup study.
const projection =
  "matrix3d(0.961931799151384,-0.014720723001242043,0,-0.000014067543940165792,-0.006670092206995087,0.9670904653733661,0,-0.000007046084786058498,0,0,1,0,185.85377409241357,349.4828382421704,0,1)";
const recordSize = (2204 * 575) / 1024;

export function TurntableBackground({
  paused,
  reducedMotion = false,
}: {
  paused: boolean;
  reducedMotion?: boolean;
}) {
  const assembly = useRef<HTMLDivElement>(null);
  const moving = useRef<HTMLDivElement>(null);
  const suspended = useRef(paused || reducedMotion);
  const rebase = useRef(() => {});
  const [ready, setReady] = useState(false);

  useLayoutEffect(() => {
    suspended.current = paused || reducedMotion;
    rebase.current();
  }, [paused, reducedMotion]);

  useEffect(() => {
    let alive = true;
    // Commit only the complete photograph; a missing layer leaves the dark fallback.
    void Promise.all(
      [player, rim, record, hardware].map(async (src) => {
        const image = new Image();
        image.src = src;
        await image.decode();
      }),
    ).then(
      () => {
        if (alive) setReady(true);
      },
      () => {},
    );
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const preference = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const viewport = window.visualViewport;
    const background = assembly.current?.parentElement;
    let angle = 0;
    let lastY = 0;
    let lastMax = 0;
    let pageHidden = false;
    let focused = document.hasFocus();
    const position = () => {
      const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      return { max, y: Math.max(0, Math.min(max, window.scrollY)) };
    };
    const reset = () => {
      const { max, y } = position();
      lastY = y;
      lastMax = max;
    };
    rebase.current = reset;
    const fit = () => {
      if (viewport && Math.abs(viewport.scale - 1) > 0.01) return;
      const width = document.documentElement.clientWidth;
      const height = background?.getBoundingClientRect().height ?? window.innerHeight;
      const landscape = width > height;
      const scale = (width * (landscape ? 0.625 : 0.9875)) / 644;
      const x = width * (landscape ? 0.79 : 0.8) - 818 * scale;
      const y = height * 0.52 - 982 * scale;
      if (assembly.current)
        assembly.current.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
      reset();
    };
    const scroll = () => {
      const { max, y } = position();
      if (
        ready &&
        !suspended.current &&
        !preference?.matches &&
        !document.hidden &&
        !pageHidden &&
        focused &&
        viewport &&
        Math.abs(viewport.scale - 1) < 0.01 &&
        max === lastMax
      ) {
        angle = (angle + (y - lastY) * 0.18) % 360;
        if (moving.current) moving.current.style.transform = `rotate(${angle}deg)`;
      }
      reset();
    };
    const hide = () => {
      pageHidden = true;
      reset();
    };
    const restore = () => {
      pageHidden = false;
      fit();
    };
    const focus = () => {
      focused = document.hasFocus();
      reset();
    };
    fit();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", fit);
    window.addEventListener("pagehide", hide);
    window.addEventListener("pageshow", restore);
    window.addEventListener("focus", focus);
    window.addEventListener("blur", focus);
    document.addEventListener("visibilitychange", reset);
    viewport?.addEventListener("resize", fit);
    preference?.addEventListener("change", reset);
    return () => {
      rebase.current = () => {};
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", fit);
      window.removeEventListener("pagehide", hide);
      window.removeEventListener("pageshow", restore);
      window.removeEventListener("focus", focus);
      window.removeEventListener("blur", focus);
      document.removeEventListener("visibilitychange", reset);
      viewport?.removeEventListener("resize", fit);
      preference?.removeEventListener("change", reset);
    };
  }, [ready]);

  return (
    <div className="turntable-background" aria-hidden="true">
      <div className="turntable-background__assembly" ref={assembly} hidden={!ready}>
        <div
          className="turntable-background__fixed"
          style={{ backgroundImage: `url(${player})` }}
        />
        <div className="turntable-background__projection" style={{ transform: projection }}>
          <div className="turntable-background__moving" ref={moving}>
            <div className="turntable-background__rim" style={{ backgroundImage: `url(${rim})` }} />
            <div
              className="turntable-background__record"
              style={{
                backgroundImage: `url(${record})`,
                width: recordSize,
                height: recordSize,
                left: 650 - recordSize / 2,
                top: 650 - recordSize / 2,
              }}
            />
          </div>
        </div>
        <div
          className="turntable-background__fixed"
          style={{ backgroundImage: `url(${hardware})` }}
        />
      </div>
    </div>
  );
}
