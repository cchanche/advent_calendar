import { useEffect, type RefObject } from "react";

/** Native scrolling drives transforms only; no scroll interception or render loop. */
export function useRecordMotion(root: RefObject<HTMLOListElement | null>, paused: boolean) {
  useEffect(() => {
    const list = root.current;
    if (!list || paused) return;
    const preference = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!preference) return;
    let frame = 0;
    let visible = new Set<HTMLElement>();
    const rows = [...list.querySelectorAll<HTMLElement>(".calendar-door")];
    const observer =
      typeof IntersectionObserver === "undefined"
        ? undefined
        : new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (!(entry.target instanceof HTMLElement)) continue;
                if (entry.isIntersecting) visible.add(entry.target);
                else visible.delete(entry.target);
              }
              schedule();
            },
            { rootMargin: "160px" },
          );
    if (observer) rows.forEach((row) => observer.observe(row));
    else visible = new Set(rows);
    function update() {
      frame = 0;
      const height = window.innerHeight;
      const positions = [...visible].map((row) => ({ row, top: row.getBoundingClientRect().top }));
      for (const { row, top } of positions) {
        const distance = Math.max(-1, Math.min(1, (top - height * 0.42) / (height * 0.6)));
        row.style.setProperty(
          "--record-tilt",
          preference?.matches ? "0deg" : `${distance * -22}deg`,
        );
        row.style.setProperty("--record-drift", preference?.matches ? "0px" : `${distance * 9}px`);
      }
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    preference?.addEventListener("change", schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      preference?.removeEventListener("change", schedule);
    };
  }, [root, paused]);
}
