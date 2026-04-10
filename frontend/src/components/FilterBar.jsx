export function FilterBar({ filter, onChange, counts }) {
  const filters = [
    { id: "all", label: "All", count: counts.all },
    { id: "active", label: "Active", count: counts.incomplete },
    { id: "completed", label: "Done", count: counts.completed },
  ];

  return (
    <div className="filter-bar">
      {filters.map((f) => (
        <button
          key={f.id}
          className={`filter-btn ${filter === f.id ? "active" : ""}`}
          onClick={() => onChange(f.id)}
        >
          {f.label}
          <span className="filter-count">{f.count}</span>
        </button>
      ))}
    </div>
  );
}
