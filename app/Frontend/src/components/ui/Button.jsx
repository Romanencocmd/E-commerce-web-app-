export default function Button({
  as: Component = "button",
  children,
  className = "",
  icon: Icon,
  variant = "primary",
  ...props
}) {
  return (
    <Component className={`button button-${variant} ${className}`.trim()} {...props}>
      {Icon ? <Icon aria-hidden="true" /> : null}
      <span>{children}</span>
    </Component>
  );
}
