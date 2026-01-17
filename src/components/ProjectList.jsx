const formatDate = (iso) => {
  if (!iso) return "-";
  return new Date(iso).toLocaleDateString("es-ES");
};

export default function ProjectList({ projects, onView, onEdit, onDelete }) {
  if (projects.length === 0) {
    return <p>No tienes proyectos todavía.</p>;
  }

  return (
    <div style={{ display: "grid", gap: 8 }}>
      {projects.map((p) => (
        <div key={p.id} style={{ border: "1px solid #ddd", padding: 12, borderRadius: 8 }}>
          <h3 style={{ margin: 0 }}>{p.title}</h3>

          <p style={{ margin: "6px 0", fontSize: 12, opacity: 0.7 }}>
            Creado: {formatDate(p.createdAt)} | Actualizado: {formatDate(p.updatedAt)}
          </p>

          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => onView(p.id)}>Ver</button>
            <button onClick={() => onEdit(p)}>Editar</button>
            <button onClick={() => onDelete(p)}>Eliminar</button>
          </div>
        </div>
      ))}
    </div>
  );
}
