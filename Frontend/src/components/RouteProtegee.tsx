
import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

type RouteProtegeeProps = {
  children: React.ReactNode;
};

export default function RouteProtegee({
  children,
}: RouteProtegeeProps) {
  const { utilisateur, chargement } = useAuth();

  if (chargement) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-mineral">
        <p className="text-muted">Vérification de votre session...</p>
      </main>
    );
  }

  if (!utilisateur) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}
