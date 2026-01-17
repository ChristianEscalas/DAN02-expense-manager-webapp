import { addDoc, collection, deleteDoc, doc, getDocs, onSnapshot, orderBy, query, updateDoc, where } from "firebase/firestore";
import { db } from "../firebase/firebase";

const nowIso = () => new Date().toISOString();

export const listenParticipants = (projectId, callback, onError) => {
  const col = collection(db, "projects", projectId, "participants");
  const q = query(col, orderBy("createdAt", "asc"));

  return onSnapshot(
    q,
    (snapshot) => {
      const participants = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      callback(participants);
    },
    (err) => {
      if (onError) onError(err);
    }
  );
};

export const addParticipant = async (projectId, name) => {
  const clean = (name || "").trim();
  if (!clean) throw new Error("El nombre es obligatorio");

  const col = collection(db, "projects", projectId, "participants");
  await addDoc(col, {
    name: clean,
    createdAt: nowIso(),
  });
};

export const updateParticipantName = async (projectId, participantId, name) => {
  const clean = (name || "").trim();
  if (!clean) throw new Error("El nombre es obligatorio");

  const ref = doc(db, "projects", projectId, "participants", participantId);
  await updateDoc(ref, { name: clean });
};

export const deleteParticipantSafe = async (projectId, participantId) => {
  const expensesCol = collection(db, "projects", projectId, "expenses");

  const qPaidBy = query(expensesCol, where("paidByParticipantId", "==", participantId));
  const paidBySnap = await getDocs(qPaidBy);

  const qSplit = query(expensesCol, where("splitBetweenParticipantIds", "array-contains", participantId));
  const splitSnap = await getDocs(qSplit);

  if (!paidBySnap.empty || !splitSnap.empty) {
    throw new Error("No se puede borrar: ese participante está usado en algún gasto");
  }

  const ref = doc(db, "projects", projectId, "participants", participantId);
  await deleteDoc(ref);
};
