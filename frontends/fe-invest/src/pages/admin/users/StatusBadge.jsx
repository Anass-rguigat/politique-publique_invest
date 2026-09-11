export function StatusBadge({ active }) {
  const s = active
    ? { label: "Actif", color: "#059669", bg: "#d1fae5" }
    : { label: "Inactif", color: "#64748b", bg: "#f1f5f9" };
  return (
    <span className="p1l-badge" style={{ color: s.color, background: s.bg }}>
      {s.label}
    </span>
  );
}
