import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import { registerWithEmail } from "../services/authService";

export default function RegisterPage() {
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      toast.error("Email y contraseña obligatorios");
      return;
    }

    if (password.length < 6) {
      toast.error("La contraseña debe tener mínimo 6 caracteres");
      return;
    }

    setLoading(true);
    try {
      await registerWithEmail(displayName, email.trim(), password);
      toast.success("Usuario creado");
      navigate("/projects");
    } catch (err) {
      toast.error("Error al registrarse (email ya usado): " + err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 16, maxWidth: 360 }}>
      <h1>Registro</h1>

      <form onSubmit={handleRegister} style={{ display: "grid", gap: 8 }}>
        <input type="text" placeholder="Nombre (opcional)" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />

        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />

        <input type="password" placeholder="Contraseña (mínimo 6)" value={password} onChange={(e) => setPassword(e.target.value)} />

        <button type="submit" disabled={loading}>
          {loading ? "Creando..." : "Crear cuenta"}
        </button>
      </form>

      <p style={{ marginTop: 12 }}>
        ¿Ya tienes cuenta? <Link to="/login">Login</Link>
      </p>
    </div>
  );
}
