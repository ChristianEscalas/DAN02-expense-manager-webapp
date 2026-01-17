import { useState } from "react";

export default function ParticipantForm({ onAdd, disabled }) {
  const [name, setName] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onAdd(name);
    setName("");
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", gap: 8, marginTop: 8 }}>
      <input type="text" placeholder="Nombre del participante" value={name} onChange={(e) => setName(e.target.value)} />
      <button type="submit" disabled={disabled}>
        {disabled ? "Añadiendo..." : "Añadir"}
      </button>
    </form>
  );
}
