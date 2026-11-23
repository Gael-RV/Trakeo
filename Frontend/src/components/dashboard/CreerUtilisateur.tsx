
import { useEffect, useRef, useState, type FormEvent } from "react";

import Avatar from "./Avatar";

export type Formulaire = {
  nom: string;
  prenom: string;
  email: string;
  role: string;
  equipe: string;
};

type RoleOption = {
  nom: string;
  description: string;
};

type Props = {
  ouvert: boolean;
  onFermer: () => void;
  onCreer: (valeurs: Formulaire) => void | Promise<void>;
  emailsExistants: string[];
  roles: RoleOption[];
  equipes: string[];
  creationEnCours?: boolean;
  erreurCreation?: string;
};

const formulaireVide: Formulaire = {
  nom: "",
  prenom: "",
  email: "",
  role: "",
  equipe: "",
};

const formatEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const classesChamp =
  "w-full rounded-xl border border-transparent bg-mineral py-3 pl-11 text-sm text-gray-800 outline-none transition placeholder:text-muted hover:bg-gray-100 focus:border-electric focus:bg-white focus:ring-4 focus:ring-electric/10";

const classesEtiquette = "mb-1.5 block text-xs font-medium text-muted";

const proprietesIcone = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

function IconeCheck({ className }: { className: string }) {
  return (
    <svg {...proprietesIcone} strokeWidth={2.5} className={className}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

function IconeUtilisateur({ className }: { className: string }) {
  return (
    <svg {...proprietesIcone} className={className}>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20c0-3.9 3.1-7 7-7s7 3.1 7 7" />
    </svg>
  );
}

function IconeMail({ className }: { className: string }) {
  return (
    <svg {...proprietesIcone} className={className}>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m4 7.5 8 5.5 8-5.5" />
    </svg>
  );
}

function IconeAjoutUtilisateur({ className }: { className: string }) {
  return (
    <svg {...proprietesIcone} className={className}>
      <circle cx="10" cy="8" r="3.5" />
      <path d="M3.5 20c0-3.6 2.9-6.5 6.5-6.5 1.2 0 2.3.3 3.2.9" />
      <path d="M18 14v6M15 17h6" />
    </svg>
  );
}

function EnteteSection({
  numero,
  titre,
  complet,
  facultatif,
}: {
  numero: number;
  titre: string;
  complet: boolean;
  facultatif?: boolean;
}) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <span
        className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
          complet ? "bg-electric text-white" : "bg-electric/10 text-electric"
        }`}
      >
        {complet ? <IconeCheck className="h-3.5 w-3.5" /> : numero}
      </span>

      <h3 className="text-sm font-semibold text-gray-900">{titre}</h3>

      {facultatif && (
        <span className="rounded-full bg-mineral px-2.5 py-0.5 text-xs text-muted">
          facultatif
        </span>
      )}
    </div>
  );
}

export default function CreerUtilisateur({
  ouvert,
  onFermer,
  onCreer,
  emailsExistants,
  roles,
  equipes,
  creationEnCours = false,
  erreurCreation = "",
}: Props) {
  const [formulaire, setFormulaire] = useState<Formulaire>(formulaireVide);
  const [emailTouche, setEmailTouche] = useState(false);

  const champPrenom = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (ouvert) {
      setFormulaire(formulaireVide);
      setEmailTouche(false);
      champPrenom.current?.focus({ preventScroll: true });
    }
  }, [ouvert]);

  useEffect(() => {
    if (!ouvert) {
      return;
    }

    function surTouche(evenement: KeyboardEvent) {
      if (evenement.key === "Escape" && !creationEnCours) {
        onFermer();
      }
    }

    document.addEventListener("keydown", surTouche);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", surTouche);
      document.body.style.overflow = "";
    };
  }, [ouvert, onFermer, creationEnCours]);

  const prenom = formulaire.prenom.trim();
  const nom = formulaire.nom.trim();
  const emailSaisi = formulaire.email.trim();

  const emailValide = formatEmail.test(emailSaisi);

  const emailDejaPris =
    emailValide &&
    emailsExistants.some(
      (email) => email.toLowerCase() === emailSaisi.toLowerCase()
    );

  const erreurEmail = emailDejaPris
    ? "Cette adresse e-mail est déjà utilisée."
    : emailTouche && emailSaisi !== "" && !emailValide
      ? "Adresse e-mail invalide."
      : "";

  const identiteComplete =
    prenom !== "" && nom !== "" && emailValide && !emailDejaPris;

  const formulaireValide = identiteComplete && formulaire.role !== "";

  const nomComplet = `${prenom} ${nom}`.trim();
  const initiales = `${prenom.charAt(0)}${nom.charAt(0)}`.toUpperCase();

  function modifier(champ: keyof Formulaire, valeur: string) {
    setFormulaire((precedent) => ({ ...precedent, [champ]: valeur }));
  }

  async function envoyer(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();

    if (!formulaireValide || creationEnCours) {
      return;
    }

    await onCreer({
      prenom,
      nom,
      email: emailSaisi,
      role: formulaire.role,
      equipe: formulaire.equipe,
    });
  }

  return (
    <div
      aria-hidden={!ouvert}
      className={`fixed inset-0 z-50 transition-[visibility] duration-300 motion-reduce:transition-none ${
        ouvert ? "visible" : "invisible"
      }`}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Fermer le panneau"
        disabled={creationEnCours}
        onClick={onFermer}
        className={`absolute inset-0 cursor-default bg-gray-900/40 backdrop-blur-sm transition-opacity duration-300 motion-reduce:transition-none ${
          ouvert ? "opacity-100" : "opacity-0"
        }`}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="titre-creation-utilisateur"
        className={`absolute inset-y-0 right-0 flex w-full flex-col bg-white shadow-xl transition-transform duration-300 ease-out motion-reduce:transition-none sm:max-w-md ${
          ouvert ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-start gap-4 border-b border-gray-100 px-6 py-5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-electric/10 text-electric">
            <IconeAjoutUtilisateur className="h-6 w-6" />
          </span>

          <div className="min-w-0 flex-1">
            <h2
              id="titre-creation-utilisateur"
              className="text-xl font-semibold text-gray-900"
            >
              Nouvel utilisateur
            </h2>
            <p className="mt-0.5 text-sm text-muted">
              Invitez un collègue à rejoindre Trakeo.
            </p>
          </div>

          <button
            type="button"
            onClick={onFermer}
            disabled={creationEnCours}
            aria-label="Fermer"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted transition hover:bg-gray-100 hover:text-gray-900 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
          >
            ✕
          </button>
        </div>

        <form
          onSubmit={envoyer}
          noValidate
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex-1 space-y-8 overflow-y-auto px-6 py-6">
            <div className="flex items-center gap-4 rounded-2xl bg-mineral p-4">
              <Avatar
                source={null}
                initiales={initiales}
                alt=""
                taille="h-14 w-14"
                texte="text-lg"
              />

              <div className="min-w-0 flex-1">
                <p
                  className={`truncate text-sm font-semibold ${
                    nomComplet ? "text-gray-900" : "text-muted"
                  }`}
                >
                  {nomComplet || "Nouvel utilisateur"}
                </p>
                <p className="truncate text-xs text-muted">
                  {emailSaisi || "adresse e-mail à renseigner"}
                </p>
              </div>

              {formulaire.role && (
                <span className="shrink-0 rounded-full bg-electric/10 px-3 py-1 text-xs font-medium text-electric">
                  {formulaire.role}
                </span>
              )}
            </div>

            <section>
              <EnteteSection
                numero={1}
                titre="Identité"
                complet={identiteComplete}
              />

              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="creation-prenom" className={classesEtiquette}>
                      Prénom
                    </label>
                    <div className="relative">
                      <IconeUtilisateur className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                      <input
                        ref={champPrenom}
                        id="creation-prenom"
                        type="text"
                        value={formulaire.prenom}
                        onChange={(event) =>
                          modifier("prenom", event.target.value)
                        }
                        placeholder="Ex. : Jean"
                        autoComplete="off"
                        disabled={creationEnCours}
                        className={`${classesChamp} pr-4`}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="creation-nom" className={classesEtiquette}>
                      Nom
                    </label>
                    <div className="relative">
                      <IconeUtilisateur className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                      <input
                        id="creation-nom"
                        type="text"
                        value={formulaire.nom}
                        onChange={(event) => modifier("nom", event.target.value)}
                        placeholder="Ex. : Rakoto"
                        autoComplete="off"
                        disabled={creationEnCours}
                        className={`${classesChamp} pr-4`}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="creation-email" className={classesEtiquette}>
                    Adresse e-mail
                  </label>
                  <div className="relative">
                    <IconeMail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                    <input
                      id="creation-email"
                      type="email"
                      value={formulaire.email}
                      onChange={(event) => modifier("email", event.target.value)}
                      onBlur={() => setEmailTouche(true)}
                      placeholder="jean@entreprise.mg"
                      autoComplete="off"
                      disabled={creationEnCours}
                      aria-invalid={erreurEmail !== ""}
                      aria-describedby={
                        erreurEmail ? "creation-email-erreur" : undefined
                      }
                      className={`${classesChamp} pr-11 ${
                        erreurEmail
                          ? "border-red-400 bg-red-50/50 focus:border-red-500 focus:ring-red-100"
                          : ""
                      }`}
                    />
                    {emailValide && !emailDejaPris && (
                      <IconeCheck className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-green-600" />
                    )}
                  </div>

                  {erreurEmail && (
                    <p
                      id="creation-email-erreur"
                      className="mt-2 text-xs text-red-600"
                    >
                      {erreurEmail}
                    </p>
                  )}
                </div>
              </div>
            </section>

            <section>
              <EnteteSection
                numero={2}
                titre="Rôle"
                complet={formulaire.role !== ""}
              />

              <div role="radiogroup" aria-label="Rôle" className="space-y-2">
                {roles.map((role) => {
                  const choisi = formulaire.role === role.nom;

                  return (
                    <button
                      key={role.nom}
                      type="button"
                      role="radio"
                      aria-checked={choisi}
                      disabled={creationEnCours}
                      onClick={() => modifier("role", role.nom)}
                      className={`group flex w-full items-center gap-4 rounded-xl border-2 px-4 py-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/40 disabled:cursor-not-allowed disabled:opacity-60 ${
                        choisi
                          ? "border-electric bg-electric/5"
                          : "border-transparent bg-mineral hover:border-electric/30 hover:bg-electric/5"
                      }`}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-gray-900">
                          {role.nom}
                        </span>
                        <span className="block text-xs text-muted">
                          {role.description}
                        </span>
                      </span>

                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition ${
                          choisi
                            ? "border-electric bg-electric text-white"
                            : "border-gray-300 group-hover:border-electric/60"
                        }`}
                      >
                        {choisi && <IconeCheck className="h-3 w-3" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section>
              <EnteteSection
                numero={3}
                titre="Équipe"
                complet={formulaire.equipe !== ""}
                facultatif
              />

              <div className="flex flex-wrap gap-2">
                {equipes.map((equipe) => {
                  const choisie = formulaire.equipe === equipe;

                  return (
                    <button
                      key={equipe}
                      type="button"
                      aria-pressed={choisie}
                      disabled={creationEnCours}
                      onClick={() =>
                        modifier("equipe", choisie ? "" : equipe)
                      }
                      className={`rounded-full px-4 py-2 text-sm transition active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/40 disabled:cursor-not-allowed disabled:opacity-60 ${
                        choisie
                          ? "bg-electric font-medium text-white shadow-sm"
                          : "bg-mineral text-gray-700 hover:bg-electric/10 hover:text-electric"
                      }`}
                    >
                      {equipe}
                    </button>
                  );
                })}
              </div>

              <p className="mt-3 text-xs text-muted">
                Cliquez de nouveau sur une équipe pour la retirer.
              </p>
            </section>

            {erreurCreation && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {erreurCreation}
              </div>
            )}
          </div>

          <div className="border-t border-gray-100 px-6 py-4">
            <p className="mb-3 text-center text-xs text-muted">
              Un e-mail d’invitation sera envoyé à cette adresse.
            </p>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={onFermer}
                disabled={creationEnCours}
                className="cursor-pointer rounded-full px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-mineral active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/40 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Annuler
              </button>

              <button
                type="submit"
                disabled={!formulaireValide || creationEnCours}
                className={`flex-1 rounded-full px-6 py-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/40 ${
                  formulaireValide && !creationEnCours
                    ? "cursor-pointer bg-electric text-white shadow-sm hover:-translate-y-px hover:shadow-lg hover:shadow-electric/30 active:translate-y-0 active:scale-[0.98]"
                    : "cursor-not-allowed bg-gray-100 text-gray-400"
                }`}
              >
                {creationEnCours
                  ? "Envoi de l’invitation..."
                  : "Envoyer l’invitation"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
