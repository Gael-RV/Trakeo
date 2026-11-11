
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
  } from "react";
  import type { ReactNode } from "react";
  
  import {
    obtenirUtilisateurConnecte,
    type UtilisateurConnecte,
  } from "../services/auth";
  
  type AuthContextType = {
    utilisateur: UtilisateurConnecte | null;
    chargement: boolean;
    actualiserUtilisateur: () => Promise<boolean>;
    deconnecter: () => void;
  };
  
  const AuthContext = createContext<AuthContextType | undefined>(undefined);
  
  type AuthProviderProps = {
    children: ReactNode;
  };
  
  export function AuthProvider({ children }: AuthProviderProps) {
    const [utilisateur, setUtilisateur] =
      useState<UtilisateurConnecte | null>(null);
  
    const [chargement, setChargement] = useState(true);
  
    const actualiserUtilisateur = useCallback(async (): Promise<boolean> => {
      const jeton = sessionStorage.getItem("access_token");
  
      if (!jeton) {
        setUtilisateur(null);
        setChargement(false);
        return false;
      }
  
      setChargement(true);
  
      try {
        const donnees = await obtenirUtilisateurConnecte(jeton);
        setUtilisateur(donnees);
        return true;
      } catch {
        sessionStorage.removeItem("access_token");
        setUtilisateur(null);
        return false;
      } finally {
        setChargement(false);
      }
    }, []);
  
    const deconnecter = useCallback(() => {
      sessionStorage.removeItem("access_token");
      setUtilisateur(null);
    }, []);
  
    useEffect(() => {
      void actualiserUtilisateur();
    }, [actualiserUtilisateur]);
  
    return (
      <AuthContext.Provider
        value={{
          utilisateur,
          chargement,
          actualiserUtilisateur,
          deconnecter,
        }}
      >
        {children}
      </AuthContext.Provider>
    );
  }
  
  export function useAuth() {
    const contexte = useContext(AuthContext);
  
    if (!contexte) {
      throw new Error(
        "useAuth doit être utilisé à l'intérieur de AuthProvider."
      );
    }
  
    return contexte;
  }
  