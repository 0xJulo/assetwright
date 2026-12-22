import { useId, type InputHTMLAttributes, type ReactNode } from "react";

interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  label?: string;
  hint?: string;
  error?: string;
  mono?: boolean;
  leadingIcon?: ReactNode;
  trailing?: ReactNode;
  containerClassName?: string;
}

export function Input({
  id,
  label,
  hint,
  error,
  mono = false,
  leadingIcon,
  trailing,
  containerClassName = "",
  className = "",
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <div className={["flex flex-col gap-1.5", containerClassName].filter(Boolean).join(" ")}>
      {label ? (
        <label
          htmlFor={inputId}
          className="text-[12px] font-medium leading-4 text-secondary"
        >
          {label}
        </label>
      ) : null}

      <div
        className={[
          "flex items-center gap-2 rounded-[8px] border bg-surface px-3 py-[8.5px] transition-colors focus-within:border-strong",
          error ? "border-status-danger-border" : "border-default",
          props.disabled ? "opacity-60" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {leadingIcon ? (
          <span className="shrink-0 text-muted">{leadingIcon}</span>
        ) : null}

        <input
          id={inputId}
          autoComplete={props.autoComplete ?? "off"}
          data-1p-ignore="true"
          data-lpignore="true"
          data-protonpass-ignore="true"
          className={[
            "min-w-0 flex-1 bg-transparent text-primary placeholder:text-muted focus:outline-none disabled:cursor-not-allowed",
            mono
              ? "font-mono text-[12.5px] leading-[18px]"
              : "font-sans text-[13px] leading-[18px]",
            className,
          ]
            .filter(Boolean)
            .join(" ")}
          {...props}
        />

        {trailing ? <span className="shrink-0">{trailing}</span> : null}
      </div>

      {error ? (
        <p className="text-[11.5px] leading-4 text-status-danger">{error}</p>
      ) : hint ? (
        <p className="text-[11.5px] leading-4 text-muted">{hint}</p>
      ) : null}
    </div>
  );
}
