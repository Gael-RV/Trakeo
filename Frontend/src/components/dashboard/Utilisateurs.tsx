import { useCallback, useEffect, useState } from "react";

import Avatar from "./Avatar";
import CreerUtilisateur, { type Formulaire } from "./CreerUtilisateur";

type Statut = "Actif" | "Inactif" | "Invité";

type Personne = {
  id: number;
  prenom: string;
  nom: string;
  email: string;
  role: string;
  equipe: string;
  statut: Statut;
};

const SANS_EQUIPE = "Aucune équipe attribuée";

// Listes fictives : elles viendront du backend plus tard.
const ROLES = [
  { nom: "Administrateur", description: "Gère les comptes et la configuration." },
  { nom: "Responsable", description: "Suit et valide les demandes de son équipe." },
  { nom: "Employé", description: "Crée et suit ses propres demandes." },
];

const EQUIPES = [
  "Direction",
  "Ressources humaines",
  "Informatique",
  "Logistique",
  "Finance",
];

const personnesInitiales: Personne[] = [
  { id: 1, prenom: "Andry", nom: "Rakoto", email: "andry.rakoto@trakeo.mg", role: "Administrateur", equipe: "Direction", statut: "Actif" },
  { id: 2, prenom: "Mialy", nom: "Rasoa", email: "mialy.rasoa@trakeo.mg", role: "Responsable", equipe: "Ressources humaines", statut: "Actif" },
  { id: 3, prenom: "Tiana", nom: "Randria", email: "tiana.randria@trakeo.mg", role: "Employé", equipe: "Logistique", statut: "Actif" },
  { id: 4, prenom: "Hery", nom: "Razafy", email: "hery.razafy@trakeo.mg", role: "Responsable", equipe: "Informatique", statut: "Actif" },
  { id: 5, prenom: "Nirina", nom: "Ravelo", email: "nirina.ravelo@trakeo.mg", role: "Employé", equipe: "Finance", statut: "Inactif" },
  { id: 6, prenom: "Fanja", nom: "Rabe", email: "fanja.rabe@trakeo.mg", role: "Employé", equipe: "Informatique", statut: "Actif" },
  { id: 7, prenom: "Lova", nom: "Andriamanana", email: "lova.andriamanana@trakeo.mg", role: "Employé", equipe: "Logistique", statut: "Actif" },
  { id: 8, prenom: "Soa", nom: "Rakotomalala", email: "soa.rakotomalala@trakeo.mg", role: "Employé", equipe: "Finance", statut: "Inactif" },
];

function initialesDe(personne: Personne) {
  return `${personne.prenom.charAt(0)}${personne.nom.charAt(0)}`.toUpperCase();
}

function BadgeStatut({ statut }: { statut: Statut }) {
  const styles: Record<Statut, string> = {
    Actif: "bg-green-50 text-green-700",
    Inactif: "bg-gray-100 text-gray-600",
    Invité: "bg-amber-50 text-amber-700",
  };

  return (
    <span
      className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${styles[statut]}`}
    >
      {statut}
    </span>
  );
}

export default function Utilisateurs() {
  const [personnes, setPersonnes] = useState<Personne[]>(personnesInitiales);

  const [recherche, setRecherche] = useState("");
  const [filtreRole, setFiltreRole] = useState("tous");
  const [messageSucces, setMessageSucces] = useState("");

  // On garde la personne sélectionnée même après fermeture, pour que le fondu se termine
  const [selection, setSelection] = useState<Personne | null>(null);
  const [detailOuvert, setDetailOuvert] = useState(false);

  const [creationOuverte, setCreationOuverte] = useState(false);

  // Fenêtre de détail : Échap pour fermer, et blocage du défilement derrière
  useEffect(() => {
    if (!detailOuvert) {
      return;
    }

    function surTouche(evenement: KeyboardEvent) {
      if (evenement.key === "Escape") {
        setDetailOuvert(false);
      }
    }

    document.addEventListener("keydown", surTouche);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", surTouche);
      document.body.style.overflow = "";
    };
  }, [detailOuvert]);

  const terme = recherche.trim().toLowerCase();

  const resultats = personnes.filter((personne) => {
    const correspondRole = filtreRole === "tous" || personne.role === filtreRole;

    const correspondTexte =
      terme === "" ||
      `${personne.prenom} ${personne.nom} ${personne.email} ${personne.equipe}`
        .toLowerCase()
        .includes(terme);

    return correspondRole && correspondTexte;
  });

  function ouvrirDetail(personne: Personne) {
    setSelection(personne);
    setDetailOuvert(true);
  }

  const fermerCreation = useCallback(() => setCreationOuverte(false), []);

  function ouvrirCreation() {
    setMessageSucces("");
    setCreationOuverte(true);
  }

  function creerUtilisateur(valeurs: Formulaire) {
    // À remplacer plus tard par l'appel au backend (envoi de l'invitation par e-mail)
    const nouvelle: Personne = {
      id: Math.max(0, ...personnes.map((personne) => personne.id)) + 1,
      prenom: valeurs.prenom,
      nom: valeurs.nom,
      email: valeurs.email,
      role: valeurs.role,
      equipe: valeurs.equipe || SANS_EQUIPE,
      statut: "Invité",
    };

    setPersonnes((liste) => [nouvelle, ...liste]);

    // On vide la recherche et le filtre pour que le nouvel utilisateur soit visible
    setRecherche("");
    setFiltreRole("tous");

    setMessageSucces(`Invitation envoyée à ${nouvelle.email}.`);
    setCreationOuverte(false);
  }

  return (
    <>
      <div className="rounded-2xl bg-white p-8 shadow-sm">

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-semibold text-gray-900">
              Utilisateurs
            </h1>
            <p className="text-muted">
              Consultez les comptes de votre organisation.
            </p>
          </div>

          <button
            type="button"
            onClick={ouvrirCreation}
            className="flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-electric px-6 py-3 font-semibold text-white shadow-sm transition hover:-translate-y-px hover:shadow-lg hover:shadow-electric/30 active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/40"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
            Créer un utilisateur
          </button>
        </div>

        {messageSucces && (
          <p
            role="status"
            className="mt-6 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700"
          >
            {messageSucces}
          </p>
        )}

        {/* Recherche et filtre */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <label className="flex-1">
            <span className="sr-only">Rechercher dans les utilisateurs</span>
            <input
              type="search"
              value={recherche}
              onChange={(event) => setRecherche(event.target.value)}
              placeholder="Nom, e-mail ou équipe..."
              autoComplete="off"
              className="w-full rounded-full bg-mineral px-5 py-2.5 text-sm text-gray-800 outline-none transition placeholder:text-muted focus:ring-2 focus:ring-electric/30"
            />
          </label>

          <label>
            <span className="sr-only">Filtrer par rôle</span>
            <select
              value={filtreRole}
              onChange={(event) => setFiltreRole(event.target.value)}
              className="w-full rounded-full bg-mineral px-5 py-2.5 text-sm text-gray-800 outline-none transition focus:ring-2 focus:ring-electric/30 sm:w-auto"
            >
              <option value="tous">Tous les rôles</option>
              {ROLES.map((role) => (
                <option key={role.nom} value={role.nom}>
                  {role.nom}
                </option>
              ))}
            </select>
          </label>
        </div>

        <p className="mt-4 text-xs text-muted">
          {resultats.length} utilisateur{resultats.length > 1 ? "s" : ""}
        </p>

        {/* Liste */}
        <div className="mt-2">

          {/* En-têtes de colonnes (grand écran) */}
          <div className="hidden grid-cols-[2fr_1fr_1fr_auto] gap-4 border-b border-gray-100 px-4 pb-3 text-xs font-medium text-muted md:grid">
            <span>Utilisateur</span>
            <span>Rôle</span>
            <span>Équipe</span>
            <span className="w-16 text-center">Statut</span>
          </div>

          {resultats.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted">
              Aucun utilisateur trouvé.
            </p>
          ) : (
            <ul>
              {resultats.map((personne) => (
                <li key={personne.id}>
                  <button
                    type="button"
                    onClick={() => ouvrirDetail(personne)}
                    title="Voir le détail"
                    className="group grid w-full cursor-pointer items-center gap-3 rounded-xl px-4 py-3 text-left transition hover:bg-electric/5 active:bg-electric/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/40 md:grid-cols-[2fr_1fr_1fr_auto] md:gap-4"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <Avatar
                        source={null}
                        initiales={initialesDe(personne)}
                        alt=""
                        taille="h-10 w-10"
                        texte="text-sm"
                      />

                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium text-gray-900 transition-colors group-hover:text-electric">
                          {personne.prenom} {personne.nom}
                        </span>
                        <span className="block truncate text-xs text-muted">
                          {personne.email}
                        </span>
                      </span>
                    </span>

                    <span>
                      <span className="inline-block rounded-full bg-electric/10 px-3 py-1 text-xs font-medium text-electric">
                        {personne.role}
                      </span>
                    </span>

                    <span className="truncate text-sm text-gray-800">
                      {personne.equipe}
                    </span>

                    <span className="md:w-16 md:text-center">
                      <BadgeStatut statut={personne.statut} />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Fenêtre de détail d'un utilisateur */}
      <div
        aria-hidden={!detailOuvert}
        className={`fixed inset-0 z-50 flex items-center justify-center p-6 transition-[opacity,visibility] duration-200 motion-reduce:transition-none ${
          detailOuvert ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <button
          type="button"
          tabIndex={-1}
          aria-label="Fermer la fenêtre"
          onClick={() => setDetailOuvert(false)}
          className="absolute inset-0 cursor-default bg-gray-900/40 backdrop-blur-sm"
        />

        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="titre-detail-utilisateur"
          className={`relative max-h-full w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-8 shadow-xl transition-[transform,opacity] duration-200 motion-reduce:transition-none ${
            detailOuvert
              ? "translate-y-0 scale-100 opacity-100"
              : "translate-y-3 scale-95 opacity-0"
          }`}
        >
          <button
            type="button"
            onClick={() => setDetailOuvert(false)}
            aria-label="Fermer"
            className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-muted transition hover:bg-gray-100 hover:text-gray-900 active:scale-95"
          >
            ✕
          </button>

          {selection && (
            <>
              <div className="flex items-center gap-4">
                <Avatar
                  source={null}
                  initiales={initialesDe(selection)}
                  alt=""
                  taille="h-20 w-20"
                  texte="text-xl"
                />

                <div className="min-w-0">
                  <h2
                    id="titre-detail-utilisateur"
                    className="text-2xl font-semibold text-gray-900"
                  >
                    {selection.prenom} {selection.nom}
                  </h2>

                  <p className="mt-1 truncate text-muted">{selection.email}</p>
                </div>
              </div>

              <div className="mt-8 border-t border-gray-100 pt-6">
                <h3 className="mb-4 text-sm font-semibold text-gray-900">
                  Informations du compte
                </h3>

                <div className="space-y-4 text-sm">

                  <div className="flex items-center justify-between gap-4">
                    <span className="text-muted">Identifiant</span>
                    <span className="font-medium text-gray-800">
                      {selection.id}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <span className="text-muted">E-mail</span>
                    <span className="text-right font-medium text-gray-800">
                      {selection.email}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <span className="text-muted">Rôle</span>
                    <span className="rounded-full bg-electric/10 px-3 py-1 font-medium text-electric">
                      {selection.role}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <span className="text-muted">Équipe</span>
                    <span className="text-right font-medium text-gray-800">
                      {selection.equipe}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <span className="text-muted">Statut</span>
                    <BadgeStatut statut={selection.statut} />
                  </div>

                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Tiroir de création d'un utilisateur */}
      <CreerUtilisateur
        ouvert={creationOuverte}
        onFermer={fermerCreation}
        onCreer={creerUtilisateur}
        emailsExistants={personnes.map((personne) => personne.email)}
        roles={ROLES}
        equipes={EQUIPES}
      />
    </>
  );
}