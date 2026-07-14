const badgeStyles = {
  default: {
    "--badge-bg": "rgba(216, 179, 90, 0.18)",
    "--badge-color": "#f0cf77",
  },
  warm: {
    "--badge-bg": "rgba(219, 119, 95, 0.18)",
    "--badge-color": "#f3a08f",
  },
  gold: {
    "--badge-bg": "rgba(216, 179, 90, 0.18)",
    "--badge-color": "#f0cf77",
  },
};

export default function Badge({ children, tone = "default" }) {
  return (
    <span className="badge" style={badgeStyles[tone] || badgeStyles.default}>
      {children}
    </span>
  );
}
