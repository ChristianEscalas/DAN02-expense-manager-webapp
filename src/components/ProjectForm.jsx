import { useState } from "react";

export default function ProjectForm({ ownerName, onCreate, creating }) {
  const [title, setTitle] = useState("");
  const [participants, setParticipants] = useState([""]);
  const [error, setError] = useState("");

  const addParticipantInput = () => {
    setParticipants((prev) => [...prev, ""]);
  };

  const removeParticipantInput = (index) => {
    setParticipants((prev) => prev.filter((_, i) => i !== index));
  };

  const changeParticipant = (index, value) => {
    setParticipants((prev) => prev.map((p, i) => (i === index ? value : p)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("El título es obligatorio");
      return;
    }

    try {
      await onCreate({
        title: title.trim(),
        participantNames: participants,
      });
      setTitle("");
      setParticipants([""]);
    } catch (err) {
      setError(err?.message || "Error creando proyecto");
    }
  };

  return (
    <div style={{ border: "1px solid #ddd", padding: 12, borderRadius: 8 }}>
      <h2>Crear proyecto</h2>

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 8 }}>
        <label>
          Título:
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ej: Viaje Ibiza" />
        </label>

        <div>
          <p style={{ margin: 0 }}>Participantes:</p>

          <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
            <input type="text" value={ownerName} disabled />
            <span style={{ fontSize: 12, opacity: 0.7 }}>(tú)</span>
          </div>

          {participants.map((p, index) => (
            <div key={index} style={{ display: "flex", gap: 8, marginTop: 6 }}>
              <input type="text" value={p} onChange={(e) => changeParticipant(index, e.target.value)} placeholder="Nombre del participante" />
              {participants.length > 1 && (
                <button type="button" onClick={() => removeParticipantInput(index)}>
                  Quitar
                </button>
              )}
            </div>
          ))}

          <button type="button" onClick={addParticipantInput} style={{ marginTop: 8 }}>
            + Añadir participante
          </button>
        </div>

        {error && <p style={{ color: "crimson" }}>{error}</p>}

        <button type="submit" disabled={creating}>
          {creating ? "Creando..." : "Crear"}
        </button>
      </form>
    </div>
  );
}
