import type { ComponentPropsWithoutRef } from "react";

interface LabelledAction {
  label: string;
  variant?: "primary" | "secondary";
  className?: string;
}

type ButtonAction = LabelledAction &
  Omit<ComponentPropsWithoutRef<"button">, "children" | "aria-label"> & {
    href?: never;
    pendingLabel?: string;
    pending?: boolean;
  };

type LinkAction = LabelledAction &
  Omit<ComponentPropsWithoutRef<"a">, "children" | "aria-label" | "href"> & {
    href: string;
  };

export type TouchActionProps = ButtonAction | LinkAction;

/** A visible text label is required for every action, including its pending state. */
export function TouchAction(props: TouchActionProps) {
  const { label, variant = "primary", className = "" } = props;
  const classes = `calendar-action calendar-action--${variant} ${className}`.trim();
  if (props.href !== undefined) {
    const { label: _label, variant: _variant, className: _className, ...link } = props;
    return (
      <a
        {...link}
        className={classes}
        rel={link.target === "_blank" ? "noopener noreferrer" : link.rel}
      >
        {label}
      </a>
    );
  }
  const {
    label: _label,
    variant: _variant,
    className: _className,
    pending = false,
    pendingLabel = "Please wait…",
    disabled,
    type = "button",
    ...button
  } = props;
  return (
    <button
      {...button}
      type={type}
      className={classes}
      disabled={disabled || pending}
      aria-busy={pending || undefined}
    >
      {pending ? pendingLabel : label}
    </button>
  );
}
