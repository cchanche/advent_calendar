import { useLayoutEffect, useRef, type ReactNode } from "react";

/** A collection utility sheet; a containing scene may own the page scroll lock. */
export function CalendarModal({
  children,
  label,
  onClose,
  className = "",
  manageScroll = true,
}: {
  children: ReactNode;
  label: string;
  onClose: () => void;
  className?: string;
  manageScroll?: boolean;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useLayoutEffect(() => {
    close.current = onClose;
  }, [onClose]);
  useLayoutEffect(() => {
    const body = document.body;
    const previous = {
      position: body.style.position,
      top: body.style.top,
      width: body.style.width,
      overflow: body.style.overflow,
    };
    const y = window.scrollY;
    const source = document.activeElement;
    if (manageScroll) {
      body.style.position = "fixed";
      body.style.top = `-${y}px`;
      body.style.width = "100%";
      body.style.overflow = "hidden";
    }
    panel.current?.focus({ preventScroll: true });
    function keydown(event: KeyboardEvent) {
      if (event.key === "Escape") close.current();
      if (event.key !== "Tab" || !panel.current) return;
      const controls = [
        ...panel.current.querySelectorAll<HTMLElement>(
          'a[href], button:not(:disabled), [tabindex="0"]',
        ),
      ];
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (!first || !last) {
        event.preventDefault();
        return;
      }
      if (
        event.shiftKey &&
        (document.activeElement === first || document.activeElement === panel.current)
      ) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", keydown);
    return () => {
      document.removeEventListener("keydown", keydown);
      if (manageScroll) {
        Object.assign(body.style, previous);
        window.scrollTo(0, y);
      }
      if (source instanceof HTMLElement && source.isConnected)
        source.focus({ preventScroll: true });
    };
  }, [manageScroll]);
  return (
    <div
      className={`calendar-overlay ${className}`}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panel}
        className="calendar-modal"
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
      >
        {children}
      </div>
    </div>
  );
}
