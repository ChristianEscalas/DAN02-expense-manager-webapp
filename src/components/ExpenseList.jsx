const formatMoney = (n) => {
  const num = Number(n);
  if (Number.isNaN(num)) return "-";
  return num.toLocaleString("es-ES", { style: "currency", currency: "EUR" });
};

const formatDate = (iso) => {
  if (!iso) return "-";
  return new Date(iso).toLocaleDateString("es-ES");
};

export default function ExpensesList({ expenses, participantsById, onEdit, onDelete }) {
  if (expenses.length === 0) return <p>No hay gastos todavía.</p>;

  return (
    <div style={{ display: "grid", gap: 8 }}>
      {expenses.map((e) => {
        const paidBy = participantsById[e.paidByParticipantId]?.name || "¿?";
        const splitNames = (e.splitBetweenParticipantIds || [])
          .map((id) => participantsById[id]?.name)
          .filter(Boolean)
          .join(", ");

        return (
          <div key={e.id} style={{ border: "1px solid #ddd", padding: 12, borderRadius: 8 }}>
            <h3 style={{ margin: 0 }}>{e.concept}</h3>
            <p style={{ margin: "6px 0" }}>
              <b>{formatMoney(e.amount)}</b> — Pagado por <b>{paidBy}</b>
            </p>
            <p style={{ margin: "6px 0", fontSize: 12, opacity: 0.75 }}>Dividido entre: {splitNames || "-"}</p>
            <p style={{ margin: "6px 0", fontSize: 12, opacity: 0.75 }}>Fecha: {formatDate(e.createdAt)}</p>

            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => onEdit(e)}>Editar</button>
              <button onClick={() => onDelete(e)}>Eliminar</button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
