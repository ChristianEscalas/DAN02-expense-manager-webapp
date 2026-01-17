import { useEffect, useMemo, useState } from "react";

export default function ExpenseForm({ participants, defaultPaidById, onSubmit, submitting, initialExpense, onCancelEdit }) {
  const isEdit = !!initialExpense;

  const [concept, setConcept] = useState("");
  const [amount, setAmount] = useState("");
  const [paidByParticipantId, setPaidByParticipantId] = useState("");
  const [splitBetweenIds, setSplitBetweenIds] = useState([]);

  const participantIds = useMemo(() => participants.map((p) => p.id), [participants]);

  useEffect(() => {
    if (isEdit) {
      setConcept(initialExpense.concept || "");
      setAmount(String(initialExpense.amount ?? ""));
      setPaidByParticipantId(initialExpense.paidByParticipantId || "");
      setSplitBetweenIds(initialExpense.splitBetweenParticipantIds || []);
    } else {
      setConcept("");
      setAmount("");
      setPaidByParticipantId(defaultPaidById || participants[0]?.id || "");
      setSplitBetweenIds(participantIds);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEdit, initialExpense, defaultPaidById, participants.length]);

  const toggleSplit = (id) => {
    setSplitBetweenIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      return [...prev, id];
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSubmit({
      concept,
      amount,
      paidByParticipantId,
      splitBetweenParticipantIds: splitBetweenIds,
    });

    if (!isEdit) {
      setConcept("");
      setAmount("");
      setPaidByParticipantId(defaultPaidById || participants[0]?.id || "");
      setSplitBetweenIds(participantIds);
    }
  };

  return (
    <div style={{ border: "1px solid #ddd", padding: 12, borderRadius: 8 }}>
      <h2 style={{ marginTop: 0 }}>{isEdit ? "Editar gasto" : "Nuevo gasto"}</h2>

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 8 }}>
        <label>
          Concepto:
          <input type="text" value={concept} onChange={(e) => setConcept(e.target.value)} placeholder="Ej: Cena" />
        </label>

        <label>
          Cantidad (€):
          <input type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Ej: 12.50" />
        </label>

        <label>
          Pagado por:
          <select value={paidByParticipantId} onChange={(e) => setPaidByParticipantId(e.target.value)}>
            {participants.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>

        <div>
          <p style={{ margin: 0 }}>Dividir entre:</p>
          <div style={{ display: "grid", gap: 6, marginTop: 6 }}>
            {participants.map((p) => (
              <label key={p.id} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <input type="checkbox" checked={splitBetweenIds.includes(p.id)} onChange={() => toggleSplit(p.id)} />
                {p.name}
              </label>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button type="submit" disabled={submitting}>
            {submitting ? "Guardando..." : isEdit ? "Guardar cambios" : "Añadir gasto"}
          </button>

          {isEdit && onCancelEdit && (
            <button type="button" onClick={onCancelEdit} disabled={submitting}>
              Cancelar
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
