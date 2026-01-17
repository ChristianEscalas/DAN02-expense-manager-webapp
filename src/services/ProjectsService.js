import { addDoc, collection, doc, getDocs, onSnapshot, query, updateDoc, where, writeBatch } from "firebase/firestore";
import { db } from "../firebase/Firebase";

const nowIso = () => new Date().toISOString();

const normalizeNames = (names) => {
  const clean = names.map((n) => (n || "").trim()).filter((n) => n.length > 0);

  const seen = new Set();
  const result = [];
  for (const n of clean) {
    const key = n.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(n);
    }
  }
  return result;
};

export const createProject = async ({ title, ownerUid, ownerName, participantNames }) => {
  const cleanTitle = (title || "").trim();
  if (!cleanTitle) {
    throw new Error("El título es obligatorio");
  }

  const finalNames = normalizeNames([ownerName, ...(participantNames || [])]);

  const projectDoc = {
    title: cleanTitle,
    ownerUid,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };

  const projectRef = await addDoc(collection(db, "projects"), projectDoc);

  const participantsCol = collection(db, "projects", projectRef.id, "participants");
  const batch = writeBatch(db);

  const ownerParticipantRef = doc(participantsCol);
  batch.set(ownerParticipantRef, {
    name: finalNames[0],
    uid: ownerUid,
    createdAt: nowIso(),
  });

  for (let i = 1; i < finalNames.length; i++) {
    const pRef = doc(participantsCol);
    batch.set(pRef, {
      name: finalNames[i],
      createdAt: nowIso(),
    });
  }

  await batch.commit();

  return projectRef.id;
};

export const listenProjectsByOwner = (ownerUid, callback, onError) => {
  const q = query(collection(db, "projects"), where("ownerUid", "==", ownerUid));

  return onSnapshot(
    q,
    (snapshot) => {
      const projects = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      projects.sort((a, b) => (a.createdAt > b.createdAt ? -1 : 1));
      callback(projects);
    },
    (err) => {
      if (onError) onError(err);
    }
  );
};

export const updateProjectTitle = async (projectId, newTitle) => {
  const cleanTitle = (newTitle || "").trim();
  if (!cleanTitle) throw new Error("El título es obligatorio");

  await updateDoc(doc(db, "projects", projectId), {
    title: cleanTitle,
    updatedAt: nowIso(),
  });
};

export const listenProjectById = (projectId, callback, onError) => {
  const ref = doc(db, "projects", projectId);

  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        callback(null);
        return;
      }
      callback({ id: snap.id, ...snap.data() });
    },
    (err) => {
      if (onError) onError(err);
    }
  );
};

export const deleteProjectDeep = async (projectId) => {
  const projectRef = doc(db, "projects", projectId);

  const participantsCol = collection(db, "projects", projectId, "participants");
  const expensesCol = collection(db, "projects", projectId, "expenses");

  const participantsSnap = await getDocs(participantsCol);
  const expensesSnap = await getDocs(expensesCol);

  const batch = writeBatch(db);

  participantsSnap.forEach((d) => batch.delete(d.ref));
  expensesSnap.forEach((d) => batch.delete(d.ref));

  batch.delete(projectRef);

  await batch.commit();
};
