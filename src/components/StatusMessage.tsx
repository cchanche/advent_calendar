import type { ReactNode } from "react";

export interface StatusMessageProps {
  message: string;
  state?: "loading" | "unavailable" | "success" | "info";
  actions?: ReactNode;
}

/** Experience-focused wording and any recovery controls are supplied by the view. */
export function StatusMessage({ message, state = "info", actions }: StatusMessageProps) {
  return (
    <section className={`calendar-status calendar-status--${state}`}>
      <p className="calendar-text" role="status">
        {message}
      </p>
      {actions ? <div className="calendar-actions">{actions}</div> : null}
    </section>
  );
}
