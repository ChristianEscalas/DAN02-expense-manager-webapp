import { addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, updateDoc } from "firebase/firestore";
import { db } from "../firebase/Firebase";

const nowIso = () => new Date().toISOString();

export const listenExpenses = (projectId, callback, onError) => {
  const col = collection(db, "projects", projectId, "expenses");
  const q = query(col, orderBy("createdAt", "desc"));

  return onSnapshot(
    q,
    (snapshot) => {
      const expenses = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      callback(expenses);
    },
    (err) => {
      if (onError) onError(err);
    }
  );
};

export const addExpense = async ({ projectId, concept, amount, paidByParticipantId, splitBetweenParticipantIds }) => {
  const cleanConcept = (concept || "").trim();
  if (!cleanConcept) throw new Error("El concepto es obligatorio");

  const numAmount = Number(amount);
  if (Number.isNaN(numAmount) || numAmount <= 0) {
    throw new Error("La cantidad debe ser un número mayor que 0");
  }

  if (!paidByParticipantId) throw new Error("Selecciona quién ha pagado");
  if (!splitBetweenParticipantIds || splitBetweenParticipantIds.length === 0) {
    throw new Error("Selecciona al menos un participante para dividir");
  }

  const col = collection(db, "projects", projectId, "expenses");
  await addDoc(col, {
    concept: cleanConcept,
    amount: numAmount,
    paidByParticipantId,
    splitBetweenParticipantIds,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  });
};

export const updateExpense = async ({ projectId, expenseId, concept, amount, paidByParticipantId, splitBetweenParticipantIds }) => {
  const cleanConcept = (concept || "").trim();
  if (!cleanConcept) throw new Error("El concepto es obligatorio");

  const numAmount = Number(amount);
  if (Number.isNaN(numAmount) || numAmount <= 0) {
    throw new Error("La cantidad debe ser un número mayor que 0");
  }

  if (!paidByParticipantId) throw new Error("Selecciona quién ha pagado");
  if (!splitBetweenParticipantIds || splitBetweenParticipantIds.length === 0) {
    throw new Error("Selecciona al menos un participante para dividir");
  }

  const ref = doc(db, "projects", projectId, "expenses", expenseId);
  await updateDoc(ref, {
    concept: cleanConcept,
    amount: numAmount,
    paidByParticipantId,
    splitBetweenParticipantIds,
    updatedAt: nowIso(),
  });
};

export const deleteExpense = async (projectId, expenseId) => {
  const ref = doc(db, "projects", projectId, "expenses", expenseId);
  await deleteDoc(ref);
};
