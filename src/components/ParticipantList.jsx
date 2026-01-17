export default function ParticipantsList({ participants, currentUid, onEdit, onDelete }) {
  if (participants.length === 0) return <p>No hay participantes.</p>;

  return (
    <div style={{ display: "grid", gap: 8, marginTop: 10 }}>
      {participants.map((p) => {
        const isMe = p.uid && currentUid && p.uid === currentUid;

        return (
          <div key={p.id} style={{ border: "1px solid #ddd", padding: 10, borderRadius: 8 }}>
            <b>{p.name}</b> {isMe && <span style={{ fontSize: 12, opacity: 0.7 }}>(tú)</span>}
            <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
              <button onClick={() => onEdit(p)}>Editar</button>
              <button onClick={() => onDelete(p)}>Eliminar</button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
