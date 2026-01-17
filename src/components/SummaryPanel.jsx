import { calcBalances, calcProjectTotal } from "../utils/CalcBalance";

const formatMoney = (n) => {
  const num = Number(n);
  if (Number.isNaN(num)) return "-";
  return num.toLocaleString("es-ES", { style: "currency", currency: "EUR" });
};

export default function SummaryPanel({ participants, expenses }) {
  const total = calcProjectTotal(expenses);
  const balances = calcBalances(participants, expenses);

  if (!participants || participants.length === 0) {
    return (
      <div style={{ border: "1px solid #ddd", padding: 12, borderRadius: 8 }}>
        <h2 style={{ marginTop: 0 }}>Resumen</h2>
        <p>No hay participantes.</p>
      </div>
    );
  }

  return (
    <div style={{ border: "1px solid #ddd", padding: 12, borderRadius: 8 }}>
      <h2 style={{ marginTop: 0 }}>Resumen</h2>

      <p>
        <b>Total del proyecto:</b> {formatMoney(total)}
      </p>

      <h3>Saldos</h3>

      <div style={{ display: "grid", gap: 8 }}>
        {participants.map((p) => {
          const bal = balances[p.id] || 0;
          const rounded = Math.round(bal * 100) / 100;

          let label = "Saldo 0";
          if (rounded > 0) label = "Recibe";
          if (rounded < 0) label = "Debe";

          return (
            <div
              key={p.id}
              style={{
                border: "1px solid #eee",
                padding: 10,
                borderRadius: 8,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span>{p.name}</span>
              <span>
                <b>{label}:</b> {formatMoney(rounded)}
              </span>
            </div>
          );
        })}
      </div>

      <p style={{ fontSize: 12, opacity: 0.7, marginTop: 10 }}>Si “Debe” sale en negativo, significa que esa persona tiene que pagar. Si “Recibe” sale positivo, significa que le tienen que pagar a él/ella.</p>
    </div>
  );
}
