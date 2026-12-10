const STYLES = {
  primary: {
    primary: "bg-primary text-white hover:bg-primary-deep",
    secondary: "bg-text text-white dark:bg-primary border-transparent hover:bg-dark-deep/70",
  },
  outline: {
    primary: "bg-white text-primary border-primary hover:bg-primary/10",
    secondary: "bg-bg2 text-text border-current hover:bg-primary/10 hover:text-primary",
  },
};

// Shared button. Every other prop (disabled, aria-*, form, name, title, ...)
// is passed to the <button>. Empty layout props print no class.
function Button({
  type = "button",
  color = "primary",
  variant = "primary",
  radius = "rounded-xl",
  display = "",
  margin = "",
  font_size = "",
  className = "",
  children,
  ...rest
}) {
  const buttonStyle = STYLES[variant]?.[color] || STYLES.primary.primary;

  const classes = [
    "border py-2 px-5 cursor-pointer transition-all duration-200",
    buttonStyle,
    radius,
    display,
    margin,
    font_size,
    "disabled:cursor-not-allowed disabled:opacity-55 disabled:saturate-50 disabled:hover:translate-y-0",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button type={type} className={classes} {...rest}>
      {children}
    </button>
  );
}

export default Button;
