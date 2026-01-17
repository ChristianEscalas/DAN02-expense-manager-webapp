import { useState } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { loginWithEmail, loginWithGoogle } from "../services/authService";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loadingEmail, setLoadingEmail] = useState(false);
  const [loadingGoogle, setLoadingGoogle] = useState(false);
  const [searchParams] = useSearchParams();
  const msg = searchParams.get("msg");

  const navigate = useNavigate();

  const handleEmailLogin = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      toast.error("Email y contraseña obligatorios");
      return;
    }

    setLoadingEmail(true);
    try {
      await loginWithEmail(email.trim(), password);
      toast.success("Login correcto");
      navigate("/projects");
    } catch (err) {
      toast.error("Credenciales incorrectas: " + err);
    } finally {
      setLoadingEmail(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoadingGoogle(true);
    try {
      await loginWithGoogle();
      toast.success("Login con Google correcto");
      navigate("/projects");
    } catch (err) {
      toast.error("Error al hacer login con Google: " + err);
    } finally {
      setLoadingGoogle(false);
    }
  };

  return (
    <div style={{ padding: 16, maxWidth: 360 }}>
      {msg === "protected" && <p style={{ background: "#fff3cd", padding: 10, borderRadius: 8 }}>Necesitas iniciar sesión para acceder a esa página.</p>}

      <h1>Login</h1>

      <form onSubmit={handleEmailLogin} style={{ display: "grid", gap: 8 }}>
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />

        <input type="password" placeholder="Contraseña" value={password} onChange={(e) => setPassword(e.target.value)} />

        <button type="submit" disabled={loadingEmail}>
          {loadingEmail ? "Entrando..." : "Entrar"}
        </button>
      </form>

      <hr style={{ margin: "16px 0" }} />

      <button onClick={handleGoogleLogin} disabled={loadingGoogle}>
        {loadingGoogle ? "Conectando..." : "Entrar con Google"}
      </button>

      <p style={{ marginTop: 12 }}>
        ¿No tienes cuenta? <Link to="/register">Regístrate</Link>
      </p>
    </div>
  );
}
