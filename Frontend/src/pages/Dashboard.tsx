
import { Navigate, useNavigate } from "react-router-dom";

export default function Dashboard() {
  const navigate = useNavigate();
  const jeton = sessionStorage.getItem("access_token");

  if (!jeton) {
    return <Navigate to="/login" replace />;
  }

  function deconnecter() {
    sessionStorage.removeItem("access_token");
    navigate("/login", { replace: true });
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-mineral px-6">
      <div className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-semibold">
          Bienvenue sur Trakeo !
        </h1>

        <p className="mt-3 text-muted">
          Votre connexion a été établie avec succès.
        </p>

        <button
          onClick={deconnecter}
          className="mt-8 rounded-full bg-electric px-6 py-3 font-semibold text-white transition-opacity hover:opacity-80"
        >
          Se déconnecter
        </button>
      </div>
    </main>
  );
}
