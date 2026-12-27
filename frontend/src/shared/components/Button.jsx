import { forwardRef } from "react";

const Button = forwardRef(function Button(
  {
    variant = "primary",
    size = "md",
    loading = false,
    block = false,
    iconOnly = false,
    className = "",
    children,
    disabled,
    type = "button",
    ...rest
  },
  ref,
) {
  const classes = [
    "btn",
`btn--${variant}`,
    size !== "md" ?`btn--${size}` : "",
    block ? "btn--block" : "",
    iconOnly ? "btn--icon" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      ref={ref}
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <span className="btn__spinner" aria-hidden="true" /> : null}
      {children}
    </button>
  );
});

export default Button;
