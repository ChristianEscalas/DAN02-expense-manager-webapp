import { Link, useParams } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "../contexts/authContext";
import { listenProjectById } from "../services/ProjectsService";
import { addParticipant, deleteParticipantSafe, listenParticipants, updateParticipantName } from "../services/ParticipantsServive";
import ParticipantForm from "../components/ParticipantForm";
import ParticipantsList from "../components/ParticipantList";
import { addExpense, deleteExpense, listenExpenses, updateExpense } from "../services/ExpensesService";
import ExpenseForm from "../components/ExpenseForm";
import ExpensesList from "../components/ExpenseList";
import SummaryPanel from "../components/SummaryPanel";

const formatDate = (iso) => {
  if (!iso) return "-";
  return new Date(iso).toLocaleDateString("es-ES");
};

export default function ProjectDetailPage() {
  const { projectId } = useParams();
  const { user } = useAuth();

  const [project, setProject] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [loadingProject, setLoadingProject] = useState(true);
  const [loadingParticipants, setLoadingParticipants] = useState(true);
  const [adding, setAdding] = useState(false);

  const [expenses, setExpenses] = useState([]);
  const [loadingExpenses, setLoadingExpenses] = useState(true);
  const [savingExpense, setSavingExpense] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);

  const currentUid = user?.uid || null;

  const participantsById = useMemo(() => {
    const map = {};
    for (const p of participants) map[p.id] = p;
    return map;
  }, [participants]);

  const participantNamesLower = useMemo(() => {
    return new Set(participants.map((p) => (p.name || "").trim().toLowerCase()));
  }, [participants]);

  const defaultPaidById = useMemo(() => {
    if (!user) return participants[0]?.id || "";
    const me = participants.find((p) => p.uid === user.uid);
    return me?.id || participants[0]?.id || "";
  }, [participants, user]);

  useEffect(() => {
    setLoadingProject(true);

    const unsub = listenProjectById(
      projectId,
      (data) => {
        setProject(data);
        setLoadingProject(false);
      },
      (err) => {
        console.error(err);
        toast.error("Error cargando el proyecto");
        setLoadingProject(false);
      }
    );

    return () => unsub();
  }, [projectId, user]);

  useEffect(() => {
    setLoadingParticipants(true);

    const unsub = listenParticipants(
      projectId,
      (data) => {
        setParticipants(data);
        setLoadingParticipants(false);
      },
      (err) => {
        console.error(err);
        toast.error("Error cargando participantes");
        setLoadingParticipants(false);
      }
    );

    return () => unsub();
  }, [projectId]);

  useEffect(() => {
    setLoadingExpenses(true);

    const unsub = listenExpenses(
      projectId,
      (data) => {
        setExpenses(data);
        setLoadingExpenses(false);
      },
      (err) => {
        console.error(err);
        toast.error("Error cargando gastos");
        setLoadingExpenses(false);
      }
    );

    return () => unsub();
  }, [projectId]);

  const handleAddParticipant = async (name) => {
    const clean = (name || "").trim();
    if (!clean) {
      toast.error("El nombre es obligatorio");
      return;
    }

    if (participantNamesLower.has(clean.toLowerCase())) {
      toast.error("Ese participante ya existe");
      return;
    }

    setAdding(true);
    try {
      await addParticipant(projectId, clean);
      toast.success("Participante añadido");
    } catch (err) {
      toast.error(err?.message || "Error añadiendo participante");
    } finally {
      setAdding(false);
    }
  };

  const handleEditParticipant = async (participant) => {
    const newName = window.prompt("Nuevo nombre:", participant.name);
    if (newName === null) return;

    const clean = (newName || "").trim();
    if (!clean) {
      toast.error("El nombre es obligatorio");
      return;
    }

    const isSameName = clean.toLowerCase() === (participant.name || "").trim().toLowerCase();

    if (!isSameName && participantNamesLower.has(clean.toLowerCase())) {
      toast.error("Ese nombre ya existe");
      return;
    }

    try {
      await updateParticipantName(projectId, participant.id, clean);
      toast.success("Participante actualizado");
    } catch (err) {
      toast.error(err?.message || "Error actualizando participante");
    }
  };

  const handleDeleteParticipant = async (participant) => {
    const ok = window.confirm(`¿Eliminar a "${participant.name}"?`);
    if (!ok) return;

    try {
      await deleteParticipantSafe(projectId, participant.id);
      toast.success("Participante eliminado");
    } catch (err) {
      toast.error(err?.message || "Error eliminando participante");
    }
  };

  const handleCreateExpense = async ({ concept, amount, paidByParticipantId, splitBetweenParticipantIds }) => {
    if (participants.length === 0) {
      toast.error("Primero añade participantes");
      return;
    }

    if (!participantsById[paidByParticipantId]) {
      toast.error("El pagador no es un participante del proyecto");
      return;
    }
    for (const id of splitBetweenParticipantIds) {
      if (!participantsById[id]) {
        toast.error("Hay un participante inválido en 'Dividir entre'");
        return;
      }
    }

    setSavingExpense(true);
    try {
      await addExpense({
        projectId,
        concept,
        amount,
        paidByParticipantId,
        splitBetweenParticipantIds,
      });
      toast.success("Gasto añadido");
    } catch (err) {
      toast.error(err?.message || "Error añadiendo gasto");
    } finally {
      setSavingExpense(false);
    }
  };

  const handleStartEditExpense = (expense) => {
    setEditingExpense(expense);
  };

  const handleCancelEditExpense = () => {
    setEditingExpense(null);
  };

  const handleUpdateExpense = async ({ concept, amount, paidByParticipantId, splitBetweenParticipantIds }) => {
    if (!editingExpense) return;

    if (!participantsById[paidByParticipantId]) {
      toast.error("El pagador no es un participante del proyecto");
      return;
    }
    for (const id of splitBetweenParticipantIds) {
      if (!participantsById[id]) {
        toast.error("Hay un participante inválido en 'Dividir entre'");
        return;
      }
    }

    setSavingExpense(true);
    try {
      await updateExpense({
        projectId,
        expenseId: editingExpense.id,
        concept,
        amount,
        paidByParticipantId,
        splitBetweenParticipantIds,
      });
      toast.success("Gasto actualizado");
      setEditingExpense(null);
    } catch (err) {
      toast.error(err?.message || "Error actualizando gasto");
    } finally {
      setSavingExpense(false);
    }
  };

  const handleDeleteExpense = async (expense) => {
    const ok = window.confirm(`¿Eliminar el gasto "${expense.concept}"?`);
    if (!ok) return;

    try {
      await deleteExpense(projectId, expense.id);
      toast.success("Gasto eliminado");
    } catch (err) {
      toast.error("Error eliminando gasto: " + err);
    }
  };

  return (
    <div style={{ padding: 16, display: "grid", gap: 16, maxWidth: 700 }}>
      <Link to="/projects">← Volver</Link>

      {loadingProject && <p>Cargando proyecto...</p>}
      {!loadingProject && !project && <p>Proyecto no encontrado.</p>}

      {!loadingProject && project && (
        <>
          <h1 style={{ margin: 0 }}>{project.title}</h1>

          <p style={{ margin: "6px 0", fontSize: 12, opacity: 0.7 }}>Creado: {formatDate(project.createdAt)}</p>

          <div style={{ border: "1px solid #ddd", padding: 12, borderRadius: 8 }}>
            <h2 style={{ marginTop: 0 }}>Participantes</h2>

            <ParticipantForm onAdd={handleAddParticipant} disabled={adding} />

            {loadingParticipants ? <p>Cargando participantes...</p> : <ParticipantsList participants={participants} currentUid={currentUid} onEdit={handleEditParticipant} onDelete={handleDeleteParticipant} />}
          </div>

          <div style={{ border: "1px solid #ddd", padding: 12, borderRadius: 8 }}>
            <h2 style={{ marginTop: 0 }}>Gastos</h2>

            <ExpenseForm
              participants={participants}
              defaultPaidById={defaultPaidById}
              onSubmit={editingExpense ? handleUpdateExpense : handleCreateExpense}
              submitting={savingExpense}
              initialExpense={editingExpense}
              onCancelEdit={handleCancelEditExpense}
            />

            <div style={{ marginTop: 12 }}>{loadingExpenses ? <p>Cargando gastos...</p> : <ExpensesList expenses={expenses} participantsById={participantsById} onEdit={handleStartEditExpense} onDelete={handleDeleteExpense} />}</div>
          </div>

          <SummaryPanel participants={participants} expenses={expenses} />
        </>
      )}
    </div>
  );
}
