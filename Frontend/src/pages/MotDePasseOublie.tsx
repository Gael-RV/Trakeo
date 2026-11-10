
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/logo.png";
import { demanderReinitialisation } from "../services/auth";

const formatEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const etapes = ["E-mail", "Lien reçu", "Nouveau mot de passe"];

// Les espaces verticaux suivent la hauteur de la fenêtre pour éviter le défilement
const espace = "mt-[clamp(1rem,3.2vh,2rem)]";

const champ = (erreur: boolean) =>
  `w-full rounded-xl border bg-white/80 px-5 py-4 text-lg outline-none transition placeholder:text-muted/60 focus:bg-white focus:ring-4 ${
    erreur
      ? "border-erreur/60 focus:ring-erreur/10"
      : "border-ink/10 focus:border-electric/50 focus:ring-pale"
  }`;

const boutonPrincipal =
  "block w-full rounded-full bg-electric px-8 py-4 text-center text-lg font-semibold text-white shadow-[0_10px_30px_-12px_rgba(66,99,235,0.7)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60";

const boutonSecondaire =
  "block w-full rounded-full border border-ink/15 bg-white/80 px-8 py-4 text-center text-lg font-semibold text-ink transition-colors hover:bg-pale hover:text-electric";

function Logo() {
  return (
    <img
      src={logo}
      alt="Logo Trakeo"
      className="h-17 w-17 object-contain"
    />
  );
}

export default function MotDePasseOublie() {
  const [email, setEmail] = useState("");
  const [erreur, setErreur] = useState<string>();
  const [erreurServeur, setErreurServeur] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [envoye, setEnvoye] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  async function soumettre(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const adresse = email.trim();

    let probleme: string | undefined;

    if (!adresse) {
      probleme = "Entrez votre adresse e-mail.";
    } else if (!formatEmail.test(adresse)) {
      probleme = "Cette adresse e-mail n’est pas valide.";
    }

    setErreur(probleme);
    setErreurServeur("");

    if (probleme) return;

    setEnvoi(true);

    try {
      await demanderReinitialisation({
        email: adresse,
      });

      setEnvoye(true);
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

  const actuelle = envoye ? 2 : 1;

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
        <div className="entree verre w-full max-w-2xl rounded-3xl px-6 py-[clamp(1.5rem,5vh,3rem)] text-center sm:px-12">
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
                      {fait ? (
                        <svg
                          width="12"
                          height="12"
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
                      ) : (
                        numero
                      )}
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

          {envoye ? (
            <>
              <span
                className={`${espace} mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-pale text-electric`}
              >
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <rect
                    x="3"
                    y="5"
                    width="18"
                    height="14"
                    rx="2.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />

                  <path
                    d="m4 7.5 8 6 8-6"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>

              <h1 className="mt-4 text-[clamp(1.75rem,4.6vh,2.5rem)] font-semibold leading-tight tracking-[-0.02em]">
                Vérifiez votre boîte mail
              </h1>

              <p className="mx-auto mt-3 max-w-lg text-lg leading-relaxed text-muted">
                Si l’adresse{" "}
                <strong className="font-semibold text-ink">
                  {email.trim()}
                </strong>{" "}
                correspond à un compte Trakeo, vous allez recevoir un lien pour choisir
                un nouveau mot de passe.
              </p>

              <div className={`${espace} space-y-3`}>
                <Link
                  to="/login"
                  className={boutonPrincipal}
                >
                  Retour à la connexion
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    setEnvoye(false);
                    setErreurServeur("");
                  }}
                  className="text-base font-semibold text-electric hover:underline"
                >
                  Utiliser une autre adresse
                </button>
              </div>
            </>
          ) : (
            <>
              <br />

              <h1
                className={`${espace} text-[clamp(1.75rem,4.6vh,2.5rem)] font-semibold leading-tight tracking-[-0.02em]`}
              >
                Mot de passe oublié ?
              </h1>

              <br />

              <form
                onSubmit={soumettre}
                noValidate
                className={`${espace} space-y-3 text-left`}
              >
                <div className="pb-1">
                  <label
                    htmlFor="email"
                    className="mb-2 block text-base font-semibold"
                  >
                    Adresse e-mail
                  </label>

                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    autoFocus
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setErreur(undefined);
                      setErreurServeur("");
                    }}
                    placeholder="Votre adresse e-mail ici"
                    aria-invalid={Boolean(erreur)}
                    aria-describedby={
                      erreur ? "erreur-email" : undefined
                    }
                    className={champ(Boolean(erreur))}
                  />

                  {erreur && (
                    <p
                      id="erreur-email"
                      className="mt-2 text-sm text-erreur"
                    >
                      {erreur}
                    </p>
                  )}
                </div>

                {erreurServeur && (
                  <p
                    role="alert"
                    className="rounded-xl border border-erreur/30 bg-erreur/5 px-4 py-3 text-sm text-erreur"
                  >
                    {erreurServeur}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={envoi}
                  className={boutonPrincipal}
                >
                  {envoi ? "Envoi…" : "Réinitialiser le mot de passe"}
                </button>

                <Link
                  to="/login"
                  className={boutonSecondaire}
                >
                  Retour à la connexion
                </Link>
              </form>
            </>
          )}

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
              Pas d’e-mail reçu ? Regardez dans vos courriers indésirables ou contactez
              l’administrateur de votre entreprise.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
