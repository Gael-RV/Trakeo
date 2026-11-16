import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../contexts/AuthContext";
import { modifierPhotoProfil } from "../../services/utilisateurs";
import logo from "../../assets/logo.png";

const API_URL = import.meta.env.VITE_API_URL;

type Panneau = "profil" | "notifications" | null;


function LogoMark() {
    return (
     
      <img
      src={logo}
      alt="Logo Trakeo"
      className="w-17 h-17 object-contain"
    />
      
    );
  }
// Données fictives : elles seront remplacées par le backend plus tard.
const notificationsInitiales = [
  {
    id: 1,
    titre: "Demande validée",
    detail: "Votre demande de matériel a été acceptée.",
    heure: "Il y a 10 min",
    lue: false,
  },
  {
    id: 2,
    titre: "Nouveau commentaire",
    detail: "Un responsable a répondu à votre demande d’accès.",
    heure: "Il y a 1 h",
    lue: false,
  },
  {
    id: 3,
    titre: "Demande clôturée",
    detail: "Votre demande de maintenance est terminée.",
    heure: "Hier",
    lue: true,
  },
];

// Utilisateurs fictifs pour la recherche (à remplacer par le backend plus tard).
const utilisateursFictifs = [
  { id: 1, nom: "Rakoto Andry", role: "Employé", equipe: "Informatique" },
  { id: 2, nom: "Rasoa Mialy", role: "Responsable", equipe: "Ressources humaines" },
  { id: 3, nom: "Randria Tiana", role: "Employé", equipe: "Logistique" },
  { id: 4, nom: "Razafy Hery", role: "Administrateur", equipe: "Direction" },
  { id: 5, nom: "Ravelo Nirina", role: "Employé", equipe: "Finance" },
];

type AvatarProps = {
  source: string | null;
  initiales: string;
  alt: string;
  classes: string;
  onError?: () => void;
};

function Avatar({ source, initiales, alt, classes, onError }: AvatarProps) {
  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-electric/10 font-semibold text-electric ${classes}`}
    >
      {source ? (
        <img
          src={source}
          alt={alt}
          className="h-full w-full object-cover"
          onError={onError}
        />
      ) : (
        initiales || "U"
      )}
    </div>
  );
}

export default function EnTeteDashboard() {
  const navigate = useNavigate();

  const { utilisateur, deconnecter, actualiserUtilisateur } = useAuth();

  const inputPhoto = useRef<HTMLInputElement>(null);
  const zoneNotifications = useRef<HTMLDivElement>(null);
  const boutonFermerProfil = useRef<HTMLButtonElement>(null);

  const [panneau, setPanneau] = useState<Panneau>(null);
  const [notifications, setNotifications] = useState(notificationsInitiales);

  const zoneRecherche = useRef<HTMLDivElement>(null);
  const [recherche, setRecherche] = useState("");
  const [rechercheOuverte, setRechercheOuverte] = useState(false);

  const [photoIndisponible, setPhotoIndisponible] = useState(false);
  const [photoApercu, setPhotoApercu] = useState<string | null>(null);
  const [chargementPhoto, setChargementPhoto] = useState(false);
  const [erreurPhoto, setErreurPhoto] = useState("");
  const [messageSucces, setMessageSucces] = useState("");

  // Libère l'aperçu local quand il change ou quand le composant disparaît
  useEffect(() => {
    return () => {
      if (photoApercu) {
        URL.revokeObjectURL(photoApercu);
      }
    };
  }, [photoApercu]);

  // Échap ferme le panneau ouvert ; un clic à côté ferme les notifications
  useEffect(() => {
    if (!panneau) {
      return;
    }

    function surTouche(evenement: KeyboardEvent) {
      if (evenement.key === "Escape") {
        setPanneau(null);
      }
    }

    function surClic(evenement: MouseEvent) {
      if (
        panneau === "notifications" &&
        zoneNotifications.current &&
        !zoneNotifications.current.contains(evenement.target as Node)
      ) {
        setPanneau(null);
      }
    }

    document.addEventListener("keydown", surTouche);
    document.addEventListener("mousedown", surClic);

    return () => {
      document.removeEventListener("keydown", surTouche);
      document.removeEventListener("mousedown", surClic);
    };
  }, [panneau]);

  // Ferme les résultats de recherche (clic à côté ou Échap)
  useEffect(() => {
    if (!rechercheOuverte) {
      return;
    }

    function surClic(evenement: MouseEvent) {
      if (
        zoneRecherche.current &&
        !zoneRecherche.current.contains(evenement.target as Node)
      ) {
        setRechercheOuverte(false);
      }
    }

    function surTouche(evenement: KeyboardEvent) {
      if (evenement.key === "Escape") {
        setRechercheOuverte(false);
      }
    }

    document.addEventListener("mousedown", surClic);
    document.addEventListener("keydown", surTouche);

    return () => {
      document.removeEventListener("mousedown", surClic);
      document.removeEventListener("keydown", surTouche);
    };
  }, [rechercheOuverte]);

  // Bloque le défilement de la page derrière la fenêtre de profil
  useEffect(() => {
    document.body.style.overflow = panneau === "profil" ? "hidden" : "";

    if (panneau === "profil") {
      boutonFermerProfil.current?.focus();
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [panneau]);

  function quitterSession() {
    deconnecter();
    navigate("/login", { replace: true });
  }

  function toutMarquerCommeLu() {
    setNotifications((liste) =>
      liste.map((notification) => ({ ...notification, lue: true }))
    );
  }

  async function changerPhoto(fichier?: File) {
    if (!fichier || !utilisateur) {
      return;
    }

    setErreurPhoto("");
    setMessageSucces("");

    const formatsAutorises = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!formatsAutorises.includes(fichier.type)) {
      setErreurPhoto("Choisissez une image JPG, PNG ou WebP.");
      return;
    }

    if (fichier.size > 2 * 1024 * 1024) {
      setErreurPhoto("La photo ne doit pas dépasser 2 Mo.");
      return;
    }

    const jeton = sessionStorage.getItem("access_token");

    if (!jeton) {
      setErreurPhoto("Votre session a expiré. Reconnectez-vous.");
      return;
    }

    const apercu = URL.createObjectURL(fichier);

    setPhotoApercu(apercu);
    setPhotoIndisponible(false);
    setChargementPhoto(true);

    try {
      await modifierPhotoProfil(utilisateur.id, fichier, jeton);

      const utilisateurActualise = await actualiserUtilisateur();

      if (!utilisateurActualise) {
        throw new Error(
          "Photo envoyée, mais impossible d'actualiser votre profil."
        );
      }

      setMessageSucces("Votre photo de profil a été mise à jour.");
    } catch (erreur) {
      setPhotoApercu(null);

      setErreurPhoto(
        erreur instanceof Error
          ? erreur.message
          : "Une erreur est survenue pendant l'envoi."
      );
    } finally {
      setChargementPhoto(false);

      if (inputPhoto.current) {
        inputPhoto.current.value = "";
      }
    }
  }

  if (!utilisateur) {
    return null;
  }

  const initiales =
    `${utilisateur.prenom?.charAt(0) ?? ""}${utilisateur.nom?.charAt(0) ?? ""}`.toUpperCase();

  const photoUrl = utilisateur.photo_profil
    ? utilisateur.photo_profil.startsWith("http")
      ? utilisateur.photo_profil
      : `${API_URL.replace(/\/$/, "")}${utilisateur.photo_profil}`
    : null;

  const sourcePhoto = photoApercu || (photoUrl && !photoIndisponible ? photoUrl : null);
  const altPhoto = `Photo de profil de ${utilisateur.prenom} ${utilisateur.nom}`;

  function surErreurPhoto() {
    if (!photoApercu) {
      setPhotoIndisponible(true);
    }
  }

  const termeRecherche = recherche.trim().toLowerCase();

  const resultats = termeRecherche
    ? utilisateursFictifs.filter((personne) =>
        `${personne.nom} ${personne.role} ${personne.equipe}`
          .toLowerCase()
          .includes(termeRecherche)
      )
    : [];

  const profilOuvert = panneau === "profil";
  const notificationsOuvertes = panneau === "notifications";
  const nonLues = notifications.filter((notification) => !notification.lue).length;

  // État de l'envoi de la photo (affiché dans la page et dans la fenêtre de profil)
  const etatEnvoi = (
    <>
      {chargementPhoto && (
        <p className="mt-4 text-sm text-muted">
          Envoi de votre photo en cours...
        </p>
      )}

      {erreurPhoto && (
        <p className="mt-4 text-sm text-red-600">
          {erreurPhoto}
        </p>
      )}

      {messageSucces && (
        <p className="mt-4 text-sm text-green-600">
          {messageSucces}
        </p>
      )}
    </>
  );

  const boutonModifierPhoto = (
    <button
      type="button"
      onClick={() => inputPhoto.current?.click()}
      disabled={chargementPhoto}
      title="Modifier ma photo"
      className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-electric text-white transition hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <span className="text-sm">✎</span>
    </button>
  );

  return (
    <>
      {/* Champ fichier partagé par tous les boutons « modifier la photo » */}
      <input
        ref={inputPhoto}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(event) => {
          void changerPhoto(event.target.files?.[0]);
        }}
      />

      {/* Barre du haut */}
      <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-3 px-6 py-3 md:flex-nowrap">

          <div className="flex items-center gap-1">
          <LogoMark />
            <span className="hidden text-2xl font-semibold text-gray-900 sm:block">
              Trakeo
            </span>
          </div>

          {/* Recherche d'utilisateur : 2e ligne sur petit écran, au centre dès md */}
          <div
            ref={zoneRecherche}
            className="relative order-last w-full md:order-none md:max-w-md md:flex-1"
          >
            <label>
              <span className="sr-only">Rechercher un utilisateur</span>
              <input
                type="search"
                value={recherche}
                onChange={(event) => {
                  setRecherche(event.target.value);
                  setRechercheOuverte(true);
                }}
                onFocus={() => setRechercheOuverte(true)}
                placeholder="Rechercher un utilisateur..."
                autoComplete="off"
                className="w-full rounded-full bg-mineral px-5 py-2.5 text-sm text-gray-800 outline-none transition placeholder:text-muted focus:ring-2 focus:ring-electric/30"
              />
            </label>

            <div
              aria-hidden={!(rechercheOuverte && termeRecherche)}
              className={`absolute left-0 right-0 top-full mt-3 origin-top rounded-2xl bg-white p-2 shadow-xl transition-[opacity,transform,visibility] duration-200 motion-reduce:transition-none ${
                rechercheOuverte && termeRecherche
                  ? "visible translate-y-0 scale-100 opacity-100"
                  : "invisible -translate-y-2 scale-95 opacity-0"
              }`}
            >
              {resultats.length === 0 ? (
                <p className="px-3 py-3 text-sm text-muted">
                  Aucun utilisateur trouvé.
                </p>
              ) : (
                <ul>
                  {resultats.map((personne) => (
                    <li key={personne.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setRecherche("");
                          setRechercheOuverte(false);
                        }}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-mineral"
                      >
                        <Avatar
                          source={null}
                          initiales={personne.nom
                            .split(" ")
                            .map((mot) => mot.charAt(0))
                            .join("")
                            .toUpperCase()}
                          alt=""
                          classes="h-9 w-9 text-xs"
                        />

                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium text-gray-900">
                            {personne.nom}
                          </span>
                          <span className="block truncate text-xs text-muted">
                            {personne.role} · {personne.equipe}
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">

            <button
              type="button"
              className="hidden rounded-full bg-electric px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-80 lg:block"
            >
              Nouvelle demande
            </button>

            {/* Notifications */}
            <div ref={zoneNotifications} className="relative">
              <button
                type="button"
                onClick={() =>
                  setPanneau(notificationsOuvertes ? null : "notifications")
                }
                aria-haspopup="true"
                aria-expanded={notificationsOuvertes}
                aria-label={`Notifications, ${nonLues} non lue${nonLues > 1 ? "s" : ""}`}
                className="relative flex h-10 w-10 items-center justify-center rounded-full text-gray-700 transition hover:bg-mineral"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8" />
                  <path d="M10.3 20a1.9 1.9 0 0 0 3.4 0" />
                </svg>

                {nonLues > 0 && (
                  <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-electric px-1 text-[10px] font-semibold text-white">
                    {nonLues}
                  </span>
                )}
              </button>

              <div
                aria-hidden={!notificationsOuvertes}
                className={`absolute right-0 top-full mt-3 w-80 origin-top-right rounded-2xl bg-white p-4 shadow-xl transition-[opacity,transform,visibility] duration-200 motion-reduce:transition-none ${
                  notificationsOuvertes
                    ? "visible translate-y-0 scale-100 opacity-100"
                    : "invisible -translate-y-2 scale-95 opacity-0"
                }`}
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-gray-900">
                    Notifications
                  </h2>

                  <button
                    type="button"
                    onClick={toutMarquerCommeLu}
                    disabled={nonLues === 0}
                    className="text-xs font-medium text-electric transition hover:opacity-70 disabled:cursor-not-allowed disabled:text-muted disabled:opacity-60"
                  >
                    Tout marquer comme lu
                  </button>
                </div>

                <ul className="mt-3 space-y-1">
                  {notifications.map((notification) => (
                    <li
                      key={notification.id}
                      className="flex gap-3 rounded-xl px-3 py-2.5 transition hover:bg-mineral"
                    >
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                          notification.lue ? "bg-gray-200" : "bg-electric"
                        }`}
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-900">
                          {notification.titre}
                        </p>
                        <p className="text-xs text-muted">
                          {notification.detail}
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          {notification.heure}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Bouton utilisateur : ouvre la fenêtre de détail */}
            <button
              type="button"
              onClick={() => setPanneau("profil")}
              aria-haspopup="dialog"
              className="flex items-center gap-3 rounded-full py-1 pl-1 pr-3 transition hover:bg-mineral"
            >
              <Avatar
                source={sourcePhoto}
                initiales={initiales}
                alt={altPhoto}
                classes="h-9 w-9 text-sm"
                onError={surErreurPhoto}
              />

              <span className="hidden text-left sm:block">
                <span className="block text-sm font-medium leading-tight text-gray-900">
                  {utilisateur.prenom} {utilisateur.nom}
                </span>
                <span className="block text-xs leading-tight text-muted">
                  {utilisateur.role.nom}
                </span>
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Bienvenue et résumé du compte */}
      <section className="mx-auto w-full max-w-6xl px-6 py-8">
        <div className="rounded-2xl bg-white p-8 shadow-sm">

          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">

            <div className="flex items-center gap-4">
              <div className="relative h-20 w-20 shrink-0">
                <Avatar
                  source={sourcePhoto}
                  initiales={initiales}
                  alt={altPhoto}
                  classes="h-full w-full text-xl"
                  onError={surErreurPhoto}
                />

                {boutonModifierPhoto}
              </div>

              <div>
                <h1 className="text-2xl font-semibold text-gray-900">
                  Bienvenue sur Trakeo !
                </h1>

                <p className="mt-1 text-muted">
                  {utilisateur.prenom} {utilisateur.nom}
                </p>

                <p className="mt-1 text-xs text-muted">
                  Cliquez sur la photo pour la modifier.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setPanneau("profil")}
              className="rounded-full bg-electric px-6 py-3 font-semibold text-white transition-opacity hover:opacity-80"
            >
              Voir mon profil
            </button>
          </div>

          {etatEnvoi}

          {/* Résumé : chaque bloc ouvre la fenêtre de détail */}
          <div className="mt-8 grid gap-3 border-t border-gray-100 pt-6 sm:grid-cols-3">
            {[
              { libelle: "E-mail", valeur: utilisateur.email },
              { libelle: "Rôle", valeur: utilisateur.role.nom },
              {
                libelle: "Équipe",
                valeur: utilisateur.equipe?.nom ?? "Aucune équipe attribuée",
              },
            ].map((information) => (
              <button
                key={information.libelle}
                type="button"
                onClick={() => setPanneau("profil")}
                title="Voir le détail"
                className="min-w-0 rounded-xl bg-mineral px-4 py-3 text-left transition hover:bg-electric/10"
              >
                <span className="block text-xs text-muted">
                  {information.libelle}
                </span>
                <span className="mt-0.5 block truncate text-sm font-medium text-gray-800">
                  {information.valeur}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Fenêtre de détail du profil */}
      <div
        aria-hidden={!profilOuvert}
        className={`fixed inset-0 z-50 flex items-center justify-center p-6 transition-[opacity,visibility] duration-200 motion-reduce:transition-none ${
          profilOuvert ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <button
          type="button"
          tabIndex={-1}
          aria-label="Fermer la fenêtre"
          onClick={() => setPanneau(null)}
          className="absolute inset-0 cursor-default bg-gray-900/40 backdrop-blur-sm"
        />

        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="titre-profil"
          className={`relative max-h-full w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-8 shadow-xl transition-[transform,opacity] duration-200 motion-reduce:transition-none ${
            profilOuvert
              ? "translate-y-0 scale-100 opacity-100"
              : "translate-y-3 scale-95 opacity-0"
          }`}
        >
          <button
            ref={boutonFermerProfil}
            type="button"
            onClick={() => setPanneau(null)}
            aria-label="Fermer"
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-muted transition hover:bg-mineral"
          >
            ✕
          </button>

          {/* Photo et identité */}
          <div className="flex items-center gap-4">
            <div className="relative h-20 w-20 shrink-0">
              <Avatar
                source={sourcePhoto}
                initiales={initiales}
                alt={altPhoto}
                classes="h-full w-full text-xl"
                onError={surErreurPhoto}
              />

              {boutonModifierPhoto}
            </div>

            <div>
              <h2
                id="titre-profil"
                className="text-2xl font-semibold text-gray-900"
              >
                {utilisateur.prenom} {utilisateur.nom}
              </h2>

              <p className="mt-1 text-muted">{utilisateur.email}</p>

              <p className="mt-1 text-xs text-muted">
                Cliquez sur la photo pour la modifier.
              </p>
            </div>
          </div>

          {etatEnvoi}

          {/* Informations utilisateur */}
          <div className="mt-8 border-t border-gray-100 pt-6">
            <h3 className="mb-4 text-sm font-semibold text-gray-900">
              Informations de mon compte
            </h3>

            <div className="space-y-4 text-sm">

              <div className="flex items-center justify-between gap-4">
                <span className="text-muted">E-mail</span>
                <span className="text-right font-medium text-gray-800">
                  {utilisateur.email}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-muted">Identifiant</span>
                <span className="font-medium text-gray-800">
                  {utilisateur.id}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-muted">Rôle</span>
                <span className="rounded-full bg-electric/10 px-3 py-1 font-medium text-electric">
                  {utilisateur.role.nom}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-muted">Équipe</span>
                <span className="text-right font-medium text-gray-800">
                  {utilisateur.equipe?.nom ?? "Aucune équipe attribuée"}
                </span>
              </div>

            </div>
          </div>

          {/* Déconnexion */}
          <button
            type="button"
            onClick={quitterSession}
            className="mt-8 w-full rounded-full bg-electric px-6 py-3 font-semibold text-white transition-opacity hover:opacity-80"
          >
            Se déconnecter
          </button>
        </div>
      </div>
    </>
  );
}