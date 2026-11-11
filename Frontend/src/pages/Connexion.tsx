import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/logo.png";
import { useNavigate } from "react-router-dom";
import { connecter } from "../services/auth";
import { useAuth } from "../contexts/AuthContext";



type Erreurs = {
  email?: string;
  motDePasse?: string;
  general?: string;
};

const formatEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const champ = (erreur: boolean) =>
  `w-full rounded-xl border bg-white px-4 py-3.5 text-base outline-none transition placeholder:text-muted/60 focus:ring-4 ${
    erreur
      ? "border-erreur/60 focus:ring-erreur/10"
      : "border-ink/10 focus:border-electric/50 focus:ring-pale"
  }`;

function Logo() {
  return (
    <img
    src={logo}
    alt="Logo Trakeo"
    className="w-17 h-17 object-contain"
  />
  );
}

function IconeOeil({ barre }: { barre: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.6" />
      {barre && <path d="M4 4l16 16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />}
    </svg>
  );
}

const grille = {
  backgroundImage:
    "linear-gradient(to right, rgba(32,41,56,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(32,41,56,0.06) 1px, transparent 1px)",
  backgroundSize: "56px 56px",
  maskImage: "radial-gradient(ellipse at 50% 0%, black 10%, transparent 70%)",
  WebkitMaskImage: "radial-gradient(ellipse at 50% 0%, black 10%, transparent 70%)",
};

export default function Connexion() {

  const navigate = useNavigate();
  const { actualiserUtilisateur } = useAuth();
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [visible, setVisible] = useState(false);
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const [envoi, setEnvoi] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

 
async function soumettre(e: FormEvent<HTMLFormElement>) {
  e.preventDefault();

  const resultat: Erreurs = {};
  const adresse = email.trim();

  if (!adresse) {
    resultat.email = "Entrez votre adresse e-mail.";
  } else if (!formatEmail.test(adresse)) {
    resultat.email = "Cette adresse e-mail n’est pas valide.";
  }

  if (!motDePasse) {
    resultat.motDePasse = "Entrez votre mot de passe.";
  }

  setErreurs(resultat);

  if (resultat.email || resultat.motDePasse) return;

  setEnvoi(true);

  try {
    const reponse = await connecter({
      email: adresse,
      mot_de_passe: motDePasse,
    });
  
    // Conserver le jeton pendant la session du navigateur.
    sessionStorage.setItem("access_token", reponse.access_token);
  
    // Récupérer les informations de l'utilisateur connecté.
    const utilisateurCharge = await actualiserUtilisateur();
  
    if (!utilisateurCharge) {
      setErreurs({
        general: "Impossible de récupérer les informations de votre compte.",
      });
      return;
    }
  
    // Accéder au tableau de bord.
    navigate("/dashboard", { replace: true });
  } catch (erreur) {
    if (erreur instanceof TypeError) {
      setErreurs({
        general: "Impossible de contacter le serveur. Vérifiez que l'API est démarrée.",
      });
    } else {
      setErreurs({
        general:
          erreur instanceof Error
            ? erreur.message
            : "Une erreur est survenue lors de la connexion.",
      });
    }
  } finally {
    setEnvoi(false);
  }
}


  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Colonne du formulaire */}
      <div className="flex flex-col bg-mineral px-6 py-8 sm:px-12 lg:px-16 lg:py-10">
        <header className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-1 text-2xl font-bold tracking-tight">
            <Logo />
            Trakeo
          </Link>
          <Link
            to="/"
            className="rounded-full bg-electric px-6 py-2 text-sm font-semibold text-white shadow-[0_8px_20px_-10px_rgba(32,41,56,0.6)] transition-colors hover:opacity-80"
          >
            ←   Retour 
          </Link>
        </header>

        <main className="flex flex-1 items-center justify-center py-12">
          <div className="entree w-full max-w-md">
            <h1 className="text-5xl font-semibold tracking-[-0.02em]">Connexion</h1>
            <p className="mt-3 text-base text-muted">Accédez à votre espace Trakeo.</p>

            <form onSubmit={soumettre} noValidate className="mt-10 space-y-5">
              {erreurs.general && (
                <div
                  role="alert"
                  className="rounded-xl border border-erreur/30 bg-erreur/10 px-4 py-3 text-sm text-erreur"
                >
                  {erreurs.general}
                </div>
              )}

              <div>
                <label htmlFor="email" className="mb-2 block text-md font-semibold">
                  Adresse e-mail
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  autoFocus
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Votre adresse e-mail ici"
                  aria-invalid={Boolean(erreurs.email)}
                  aria-describedby={erreurs.email ? "erreur-email" : undefined}
                  className={champ(Boolean(erreurs.email))}
                />
                {erreurs.email && (
                  <p id="erreur-email" className="mt-2 text-sm text-erreur">
                    {erreurs.email}
                  </p>
                )}
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label htmlFor="mot-de-passe" className="text-md font-semibold">
                    Mot de passe
                  </label>
                  <Link
                    to="/mot-de-passe-oublie"
                    className="text-sm font-semibold text-electric hover:underline"
                  >
                    Mot de passe oublié ?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    id="mot-de-passe"
                    type={visible ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Votre mot de passe ici"
                    value={motDePasse}
                    onChange={(e) => setMotDePasse(e.target.value)}
                    aria-invalid={Boolean(erreurs.motDePasse)}
                    aria-describedby={erreurs.motDePasse ? "erreur-mdp" : undefined}
                    className={`${champ(Boolean(erreurs.motDePasse))} pr-14`}
                  />
                  <button
                    type="button"
                    onClick={() => setVisible(!visible)}
                    aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                    className="absolute right-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-lg text-muted transition-colors hover:bg-pale hover:text-ink"
                  >
                    <IconeOeil barre={visible} />
                  </button>
                </div>
                {erreurs.motDePasse && (
                  <p id="erreur-mdp" className="mt-2 text-sm text-erreur">
                    {erreurs.motDePasse}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={envoi}
                className="w-full rounded-full bg-electric px-8 py-4 text-base font-semibold text-white shadow-[0_10px_30px_-12px_rgba(66,99,235,0.7)] transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {envoi ? "Connexion…" : "Se connecter"}
              </button>
            </form>
          </div>
        </main>

        <footer>
          <p className="text-center text-sm text-muted">
            Les accès sont créés par l’administrateur de votre entreprise.
          </p>
        </footer>
      </div>

      {/* Panneau visuel (ordinateur uniquement) */}
      <aside
        aria-hidden="true"
        className="relative hidden overflow-hidden border-l border-ink/5 bg-pale lg:block"
      >
        {/* Lueur douce */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_-10%,rgba(66,99,235,0.2),transparent_62%)]" />

        {/* Grille très discrète */}
        <div className="absolute inset-0" style={grille} />

        {/* Courbe et points d'étape */}
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 600 800"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          <circle cx="560" cy="90" r="210" stroke="#4263eb" strokeOpacity="0.18" strokeWidth="1.5" strokeDasharray="2 9" />
          <path
            className="trace"
            pathLength={1}
            d="M-20 300 C 140 300, 220 190, 360 170 S 540 70, 640 30"
            stroke="#4263eb"
            strokeOpacity="0.55"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            className="trace"
            style={{ animationDelay: "0.8s" }}
            pathLength={1}
            d="M-20 360 C 160 360, 260 250, 400 230 S 560 130, 640 100"
            stroke="#202938"
            strokeOpacity="0.12"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <g className="noeud" style={{ animationDelay: "1.4s" }}>
            <circle cx="360" cy="170" r="16" stroke="#4263eb" strokeOpacity="0.3" strokeWidth="1.5" />
            <circle cx="360" cy="170" r="8" fill="#4263eb" />
          </g>
        </svg>

        {/* Contenu */}
        <div className="relative flex h-full flex-col justify-between p-10 xl:p-14 ">
          <p className="inline-flex items-center gap-2 self-start rounded-full border border-ink/10 bg-white/80 px-4 py-1.5 text-sm font-medium text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-electric" />
            Espace sécurisé
          </p>

          <div className="verre max-w-sm rounded-2xl p-6 ml-25">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold">Achat de deux écrans</p>
                <p className="mt-0.5 text-sm text-muted">Achat</p>
              </div>
              <span className="rounded-full bg-pale px-3 py-1 text-xs font-semibold text-electric">
                En cours
              </span>
            </div>

            <div className="mt-6 flex items-center">
              <span className="h-3 w-3 rounded-full bg-electric" />
              <span className="h-px flex-1 bg-electric" />
              <span className="h-3 w-3 rounded-full bg-electric" />
              <span className="h-px flex-1 bg-electric" />
              <span className="h-3 w-3 rounded-full border-2 border-electric bg-white" />
              <span className="h-px flex-1 bg-ink/15" />
              <span className="h-3 w-3 rounded-full border-2 border-ink/20 bg-white" />
            </div>

            <div className="mt-3 flex items-center justify-between text-sm text-muted">
              <span>Étape 3 sur 4 · Validation</span>
              <span className="text-xs">Aperçu illustratif</span>
            </div>
          </div>

          <h2 className="max-w-md text-balance text-3xl font-semibold leading-[1.15] tracking-[-0.02em] xl:text-4xl ml-25 italic">
            Chaque demande, de la soumission à la{" "}
            <em className="text-electric">décision</em>.
          </h2>
        </div>
      </aside>
    </div>
  );
}