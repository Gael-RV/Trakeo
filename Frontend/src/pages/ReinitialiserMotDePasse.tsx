
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import logo from "../assets/logo.png";
import { reinitialiserMotDePasse } from "../services/auth";

type Erreurs = {
  nouveau?: string;
  confirmation?: string;
};

const etapes = ["E-mail", "Lien reçu", "Nouveau mot de passe"];

const regles = [
  {
    texte: "12 caractères minimum",
    respectee: (m: string) => m.length >= 12,
  },
  {
    texte: "Une majuscule",
    respectee: (m: string) => /[A-Z]/.test(m),
  },
  {
    texte: "Un chiffre",
    respectee: (m: string) => /\d/.test(m),
  },
  {
    texte: "128 caractères maximum",
    respectee: (m: string) => m.length <= 128,
  },
];

// Les espaces verticaux suivent la hauteur de la fenêtre pour éviter le défilement
const espace = "mt-[clamp(1rem,3.2vh,2rem)]";

const champ = (erreur: boolean) =>
  `w-full rounded-xl border bg-white/80 px-5 py-4 text-lg outline-none transition placeholder:text-muted/60 focus:bg-white focus:ring-4 ${
    erreur
      ? "border-erreur/60 focus:ring-erreur/10"
      : "border-ink/10 focus:border-electric/50 focus:ring-pale"
  }`;

const boutonPrincipal =
  "block w-full rounded-full bg-electric px-4 py-4 text-center text-lg font-semibold text-white shadow-[0_10px_30px_-12px_rgba(66,99,235,0.7)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60";

const boutonSecondaire =
  "block w-full rounded-full border border-ink/15 bg-white/80 px-4 py-4 text-center text-lg font-semibold text-ink transition-colors hover:bg-pale hover:text-electric";

const titre =
  "text-[clamp(1.75rem,4.6vh,2.5rem)] font-semibold leading-tight tracking-[-0.02em]";

function Logo() {
  return (
    <img
      src={logo}
      alt="Logo Trakeo"
      className="h-17 w-17 object-contain"
    />
  );
}

function IconeOeil({ barre }: { barre: boolean }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle
        cx="12"
        cy="12"
        r="3"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      {barre && (
        <path
          d="M4 4l16 16"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

type ChampProps = {
  id: string;
  label: string;
  valeur: string;
  onChange: (valeur: string) => void;
  placeholder: string;
  erreur?: string;
  autoFocus?: boolean;
};

function ChampMotDePasse({
  id,
  label,
  valeur,
  onChange,
  placeholder,
  erreur,
  autoFocus,
}: ChampProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-base font-semibold"
      >
        {label}
      </label>

      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          autoComplete="new-password"
          autoFocus={autoFocus}
          value={valeur}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-invalid={Boolean(erreur)}
          aria-describedby={erreur ? `erreur-${id}` : undefined}
          className={`${champ(Boolean(erreur))} pr-14`}
        />

        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={
            visible
              ? "Masquer le mot de passe"
              : "Afficher le mot de passe"
          }
          className="absolute right-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-lg text-muted transition-colors hover:bg-pale hover:text-ink"
        >
          <IconeOeil barre={visible} />
        </button>
      </div>

      {erreur && (
        <p
          id={`erreur-${id}`}
          className="mt-2 text-sm text-erreur"
        >
          {erreur}
        </p>
      )}
    </div>
  );
}

function Coche({ taille = 12 }: { taille?: number }) {
  return (
    <svg
      width={taille}
      height={taille}
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="m2.5 6.2 2.4 2.3 4.6-4.8"
        stroke="white"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function ReinitialiserMotDePasse() {
  const [parametres] = useSearchParams();

  // Le backend envoie le jeton dans le paramètre "jeton"
  const jeton = parametres.get("jeton");

  const [nouveau, setNouveau] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const [erreurServeur, setErreurServeur] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [termine, setTermine] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  async function soumettre(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const resultat: Erreurs = {
      nouveau: regles.every((r) => r.respectee(nouveau))
        ? undefined
        : "Ce mot de passe ne respecte pas toutes les conditions.",

      confirmation:
        confirmation === nouveau && confirmation !== ""
          ? undefined
          : "Les deux mots de passe ne sont pas identiques.",
    };

    setErreurs(resultat);
    setErreurServeur("");

    if (resultat.nouveau || resultat.confirmation) {
      return;
    }

    if (!jeton) {
      setErreurServeur(
        "Lien de réinitialisation invalide ou expiré."
      );
      return;
    }

    setEnvoi(true);

    try {
      await reinitialiserMotDePasse({
        jeton: jeton,
        nouveau_mot_de_passe: nouveau,
      });

      // On affiche la réussite uniquement après la réponse du backend.
      setTermine(true);
    } catch (erreur) {
      setErreurServeur(
        erreur instanceof Error
          ? erreur.message
          : "Une erreur est survenue. Veuillez réessayer."
      );
    } finally {
      setEnvoi(false);
    }
  }

  const actuelle = termine ? 4 : 3;

  return (
    <div className="relative isolate flex min-h-dvh flex-col overflow-hidden bg-mineral">
      {/* Décor : grille, lueurs, courbe */}
      <div
        aria-hidden="true"
        className="grille-douce absolute inset-0 -z-10"
      />

      <div
        aria-hidden="true"
        className="absolute left-[12%] top-[12%] -z-10 h-96 w-96 rounded-full bg-electric/20 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="absolute bottom-[14%] right-[10%] -z-10 h-80 w-80 rounded-full bg-electric/15 blur-3xl"
      />

      <svg
        aria-hidden="true"
        className="absolute inset-0 -z-10 h-full w-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <g
          stroke="#4263eb"
          strokeWidth="1.5"
          strokeLinecap="round"
        >
          <circle
            cx="1240"
            cy="170"
            r="280"
            strokeOpacity="0.14"
            strokeDasharray="2 9"
          />

          <circle
            cx="160"
            cy="800"
            r="220"
            strokeOpacity="0.12"
            strokeDasharray="2 9"
          />

          <path
            className="trace"
            pathLength={1}
            d="M-40 700 C 280 700, 560 720, 820 560 S 1200 160, 1480 120"
            strokeOpacity="0.45"
          />
        </g>

        <g
          className="noeud"
          style={{ animationDelay: "1.4s" }}
        >
          <circle
            cx="820"
            cy="560"
            r="20"
            stroke="#4263eb"
            strokeOpacity="0.3"
            strokeWidth="1.5"
          />
          <circle
            cx="820"
            cy="560"
            r="11"
            fill="#4263eb"
          />
        </g>

        <circle
          cx="1480"
          cy="120"
          r="6"
          fill="#e8edff"
          stroke="#4263eb"
          strokeWidth="1.5"
        />
      </svg>

      {/* En-tête compact */}
      <header className="px-6 py-4 sm:px-10">
        <Link
          to="/"
          className="inline-flex items-center gap-1 text-2xl font-bold tracking-tight"
        >
          <Logo />
          Trakeo
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 pb-4">
        <div className="entree verre w-full max-w-2xl rounded-3xl px-6 py-[clamp(1.5rem,5vh,3rem)] text-center sm:px-12 lg:max-w-3xl lg:px-16">
          {!jeton ? (
            /* Lien sans jeton : invalide */
            <>
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-pale text-electric">
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle
                    cx="12"
                    cy="12"
                    r="9"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                  <path
                    d="M12 7.5v5.5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <circle
                    cx="12"
                    cy="16.3"
                    r="1.1"
                    fill="currentColor"
                  />
                </svg>
              </span>

              <h1 className={`mt-4 ${titre}`}>
                Lien invalide ou expiré
              </h1>

              <p className="mx-auto mt-3 max-w-lg text-lg leading-relaxed text-muted">
                Ce lien de réinitialisation n’est plus valable.
                Demandez-en un nouveau pour continuer.
              </p>

              <div className={`${espace} space-y-3`}>
                <Link
                  to="/mot-de-passe-oublie"
                  className={boutonPrincipal}
                >
                  Demander un nouveau lien
                </Link>

                <Link
                  to="/login"
                  className={boutonSecondaire}
                >
                  Retour à la connexion
                </Link>
              </div>
            </>
          ) : (
            <>
              {/* Progression */}
              <ol
                className="flex items-center justify-center gap-3 text-xs font-medium sm:text-sm"
                aria-label="Progression"
              >
                {etapes.map((texte, i) => {
                  const numero = i + 1;
                  const fait = numero < actuelle;
                  const courant = numero === actuelle;

                  return (
                    <li
                      key={texte}
                      className="flex items-center gap-3"
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className={`grid h-7 w-7 place-items-center rounded-full text-xs font-semibold ${
                            fait
                              ? "bg-electric text-white"
                              : courant
                                ? "border-2 border-electric bg-white text-electric"
                                : "border-2 border-ink/20 bg-white text-muted"
                          }`}
                        >
                          {fait ? <Coche /> : numero}
                        </span>

                        <span
                          className={
                            courant
                              ? "text-ink"
                              : "hidden text-muted sm:inline"
                          }
                        >
                          {texte}
                        </span>
                      </span>

                      {i < etapes.length - 1 && (
                        <span className="h-px w-6 bg-ink/20 sm:w-12" />
                      )}
                    </li>
                  );
                })}
              </ol>

              {termine ? (
                <>
                  <span
                    className={`${espace} mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-electric`}
                  >
                    <Coche taille={26} />
                  </span>

                  <h1 className={`mt-4 ${titre}`}>
                    Mot de passe modifié
                  </h1>

                  <p className="mx-auto mt-3 max-w-lg text-lg leading-relaxed text-muted">
                    Vous pouvez maintenant vous connecter avec
                    votre nouveau mot de passe.
                  </p>

                  <div className={espace}>
                    <Link
                      to="/login"
                      className={boutonPrincipal}
                    >
                      Se connecter
                    </Link>
                  </div>
                </>
              ) : (
                <>
                  <br />

                  <h1 className={`${espace} ${titre}`}>
                    Nouveau mot de passe
                  </h1>

                  <br />

                  <form
                    onSubmit={soumettre}
                    noValidate
                    className={`${espace} space-y-4 text-left`}
                  >
                    <div className="grid items-start gap-4 md:grid-cols-2">
                      <ChampMotDePasse
                        id="nouveau-mot-de-passe"
                        label="Nouveau mot de passe"
                        valeur={nouveau}
                        onChange={setNouveau}
                        placeholder="Votre nouveau mot de passe"
                        erreur={erreurs.nouveau}
                        autoFocus
                      />

                      <ChampMotDePasse
                        id="confirmation-mot-de-passe"
                        label="Confirmer le mot de passe"
                        valeur={confirmation}
                        onChange={setConfirmation}
                        placeholder="Répétez le mot de passe"
                        erreur={erreurs.confirmation}
                      />
                    </div>

                    <ul
                      className="flex flex-wrap justify-center gap-2"
                      aria-label="Conditions du mot de passe"
                    >
                      {regles.map((regle) => {
                        const ok = regle.respectee(nouveau);

                        return (
                          <li
                            key={regle.texte}
                            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                              ok
                                ? "border-electric bg-electric text-white"
                                : "border-ink/10 bg-white/80 text-muted"
                            }`}
                          >
                            {ok ? (
                              <Coche taille={12} />
                            ) : (
                              <span className="h-3 w-3 rounded-full border-2 border-ink/25" />
                            )}

                            {regle.texte}
                          </li>
                        );
                      })}
                    </ul>

                    {erreurServeur && (
                      <p
                        role="alert"
                        className="rounded-xl border border-erreur/30 bg-erreur/5 px-4 py-3 text-sm text-erreur"
                      >
                        {erreurServeur}
                      </p>
                    )}

                    <div className="grid gap-3 pt-1 md:grid-cols-[1.2fr_1fr]">
                      <button
                        type="submit"
                        disabled={envoi}
                        className={`${boutonPrincipal} md:order-2`}
                      >
                        {envoi
                          ? "Enregistrement…"
                          : "Enregistrer le mot de passe"}
                      </button>

                      <Link
                        to="/login"
                        className={`${boutonSecondaire} md:order-1`}
                      >
                        Retour à la connexion
                      </Link>
                    </div>
                  </form>

                  {/* Message d'aide, bien visible */}
                  <div
                    className={`${espace} flex items-start gap-3 rounded-2xl border border-electric/15 bg-pale/80 p-4 text-left`}
                  >
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                      className="mt-0.5 shrink-0 text-electric"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="9"
                        stroke="currentColor"
                        strokeWidth="1.6"
                      />
                      <path
                        d="M12 11v5"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                      <circle
                        cx="12"
                        cy="7.8"
                        r="1.1"
                        fill="currentColor"
                      />
                    </svg>

                    <p className="text-base font-medium leading-snug text-ink">
                      Ce lien est personnel et valable un temps limité.
                      Il a expiré ?{" "}
                      <Link
                        to="/mot-de-passe-oublie"
                        className="font-semibold text-electric hover:underline"
                      >
                        Demandez-en un nouveau
                      </Link>
                      .
                    </p>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
