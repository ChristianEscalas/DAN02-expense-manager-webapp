import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import { useAuth } from "../contexts/authContext";
import { logout } from "../services/authService";
import { createProject, deleteProjectDeep, listenProjectsByOwner, updateProjectTitle } from "../services/projectsService";

import ProjectForm from "../components/ProjectForm";
import ProjectList from "../components/ProjectList";

export default function ProjectsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const ownerName = useMemo(() => {
    return user?.displayName || user?.email || "Usuario";
  }, [user]);

  useEffect(() => {
    if (!user) return;

    setLoading(true);

    const unsubscribe = listenProjectsByOwner(
      user.uid,
      (data) => {
        setProjects(data);
        setLoading(false);
      },
      (err) => {
        console.error(err);
        toast.error("Error cargando proyectos");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("Sesión cerrada");
      navigate("/login");
    } catch (err) {
      toast.error("Error al cerrar sesión: " + err);
    }
  };

  const handleCreate = async ({ title, participantNames }) => {
    if (!user) return;

    setCreating(true);
    try {
      const projectId = await createProject({
        title,
        ownerUid: user.uid,
        ownerName,
        participantNames,
      });

      toast.success("Proyecto creado");
      navigate(`/projects/${projectId}`);
    } catch (err) {
      toast.error(err?.message || "Error creando proyecto");
      throw err;
    } finally {
      setCreating(false);
    }
  };

  const handleView = (projectId) => {
    navigate(`/projects/${projectId}`);
  };

  const handleEdit = async (project) => {
    const newTitle = window.prompt("Nuevo título del proyecto:", project.title);
    if (newTitle === null) return;
    try {
      await updateProjectTitle(project.id, newTitle);
      toast.success("Proyecto actualizado");
    } catch (err) {
      toast.error(err?.message || "Error actualizando");
    }
  };

  const handleDelete = async (project) => {
    const ok = window.confirm(`¿Eliminar el proyecto "${project.title}"?`);
    if (!ok) return;

    try {
      await deleteProjectDeep(project.id);
      toast.success("Proyecto eliminado");
    } catch (err) {
      toast.error("Error eliminando proyecto: " + err);
    }
  };

  return (
    <div style={{ padding: 16, display: "grid", gap: 16, maxWidth: 700 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
        <div>
          <h1 style={{ margin: 0 }}>Mis proyectos</h1>
          <p style={{ margin: "6px 0" }}>
            Usuario: <b>{user?.email}</b>
          </p>
        </div>
        <button onClick={handleLogout}>Logout</button>
      </div>

      <ProjectForm ownerName={ownerName} onCreate={handleCreate} creating={creating} />

      <h2 style={{ marginBottom: 0 }}>Lista</h2>

      {loading && <p>Cargando proyectos...</p>}
      {!loading && <ProjectList projects={projects} onView={handleView} onEdit={handleEdit} onDelete={handleDelete} />}
    </div>
  );
}
