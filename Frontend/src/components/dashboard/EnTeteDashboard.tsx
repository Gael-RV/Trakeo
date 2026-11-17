import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../contexts/AuthContext";
import type { PhotoProfil } from "../../hooks/usePhotoProfil";
import Avatar from "./Avatar";
import EtatEnvoiPhoto from "./EtatEnvoiPhoto";

import logo from "../../assets/logo.png";


function LogoMark() {
  return (
   
    <img
    src={logo}
    alt="Logo Trakeo"
    className="w-17 h-17 object-contain"
  />
    
  );
}
type Props = {
  photo: PhotoProfil;
  profilOuvert: boolean;
  onOuvrirProfil: () => void;
  onFermerProfil: () => void;
  onOuvrirMenu: () => void;
};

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

const utilisateursFictifs = [
  { id: 1, nom: "Rakoto Andry", role: "Employé", equipe: "Informatique" },
  { id: 2, nom: "Rasoa Mialy", role: "Responsable", equipe: "Ressources humaines" },
  { id: 3, nom: "Randria Tiana", role: "Employé", equipe: "Logistique" },
  { id: 4, nom: "Razafy Hery", role: "Administrateur", equipe: "Direction" },
  { id: 5, nom: "Ravelo Nirina", role: "Employé", equipe: "Finance" },
];

export default function EnTeteDashboard({
  photo,
  profilOuvert,
  onOuvrirProfil,
  onFermerProfil,
  onOuvrirMenu,
}: Props) {
  const navigate = useNavigate();
  const { utilisateur, deconnecter } = useAuth();

  const zoneNotifications = useRef<HTMLDivElement>(null);
  const zoneRecherche = useRef<HTMLDivElement>(null);
  const boutonFermerProfil = useRef<HTMLButtonElement>(null);

  const [notifications, setNotifications] = useState(notificationsInitiales);
  const [notificationsOuvertes, setNotificationsOuvertes] = useState(false);

  const [recherche, setRecherche] = useState("");
  const [rechercheOuverte, setRechercheOuverte] = useState(false);

  // Notifications : clic à côté ou Échap pour fermer
  useEffect(() => {
    if (!notificationsOuvertes) {
      return;
    }

    function surClic(evenement: MouseEvent) {
      if (
        zoneNotifications.current &&
        !zoneNotifications.current.contains(evenement.target as Node)
      ) {
        setNotificationsOuvertes(false);
      }
    }

    function surTouche(evenement: KeyboardEvent) {
      if (evenement.key === "Escape") {
        setNotificationsOuvertes(false);
      }
    }

    document.addEventListener("mousedown", surClic);
    document.addEventListener("keydown", surTouche);

    return () => {
      document.removeEventListener("mousedown", surClic);
      document.removeEventListener("keydown", surTouche);
    };
  }, [notificationsOuvertes]);

  // Recherche : clic à côté ou Échap pour fermer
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

  // Fenêtre de profil : Échap, focus et blocage du défilement
  useEffect(() => {
    if (!profilOuvert) {
      return;
    }

    function surTouche(evenement: KeyboardEvent) {
      if (evenement.key === "Escape") {
        onFermerProfil();
      }
    }

    document.addEventListener("keydown", surTouche);
    document.body.style.overflow = "hidden";
    boutonFermerProfil.current?.focus();

    return () => {
      document.removeEventListener("keydown", surTouche);
      document.body.style.overflow = "";
    };
  }, [profilOuvert, onFermerProfil]);

  function quitterSession() {
    deconnecter();
    navigate("/login", { replace: true });
  }

  function toutMarquerCommeLu() {
    setNotifications((liste) =>
      liste.map((notification) => ({ ...notification, lue: true }))
    );
  }

  if (!utilisateur || !photo) {
    return null;
  }

  const nonLues = notifications.filter((notification) => !notification.lue).length;

  const termeRecherche = recherche.trim().toLowerCase();

  const resultats = termeRecherche
    ? utilisateursFictifs.filter((personne) =>
        `${personne.nom} ${personne.role} ${personne.equipe}`
          .toLowerCase()
          .includes(termeRecherche)
      )
    : [];

  const resultatsVisibles = rechercheOuverte && termeRecherche !== "";

  return (
    <>
      {/* Barre du haut : la même dans toutes les pages du dashboard */}
      <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-3 px-6 py-3 md:flex-nowrap">

          <div className="flex items-center gap-3">
            {/* Burger : ouvre le menu sur petit écran */}
            <button
              type="button"
              onClick={onOuvrirMenu}
              aria-label="Ouvrir le menu"
              aria-haspopup="dialog"
              className="-ml-2 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-gray-700 transition hover:bg-mineral hover:text-electric active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/40 md:hidden"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                className="h-6 w-6"
                aria-hidden="true"
              >
                <path d="M4 7h16M4 12h16M4 17h10" />
              </svg>
            </button>

            <div className="flex gap-0.5">
            <LogoMark />
            </div>
            <span className="hidden text-2xl font-bold text-gray-800 sm:block">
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
              aria-hidden={!resultatsVisibles}
              className={`absolute left-0 right-0 top-full mt-3 origin-top rounded-2xl bg-white p-2 shadow-xl transition-[opacity,transform,visibility] duration-200 motion-reduce:transition-none ${
                resultatsVisibles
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
                        className="group flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-electric/5 active:bg-electric/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/40"
                      >
                        <Avatar
                          source={null}
                          initiales={personne.nom
                            .split(" ")
                            .map((mot) => mot.charAt(0))
                            .join("")
                            .toUpperCase()}
                          alt=""
                          taille="h-9 w-9"
                          texte="text-xs"
                        />

                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium text-gray-900 transition-colors group-hover:text-electric">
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
              className="hidden cursor-pointer rounded-full bg-electric px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-px hover:shadow-lg hover:shadow-electric/30 active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/40 lg:block"
            >
              Nouvelle demande
            </button>

            {/* Notifications */}
            <div ref={zoneNotifications} className="relative">
              <button
                type="button"
                onClick={() => setNotificationsOuvertes(!notificationsOuvertes)}
                aria-haspopup="true"
                aria-expanded={notificationsOuvertes}
                aria-label={`Notifications, ${nonLues} non lue${nonLues > 1 ? "s" : ""}`}
                className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-gray-700 transition hover:bg-mineral hover:text-electric active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/40"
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
                className={`absolute right-0 top-full mt-3 w-80 max-w-[calc(100vw-3rem)] origin-top-right rounded-2xl bg-white p-4 shadow-xl transition-[opacity,transform,visibility] duration-200 motion-reduce:transition-none ${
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
                      className="flex gap-3 rounded-xl px-3 py-2.5"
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
              onClick={onOuvrirProfil}
              aria-haspopup="dialog"
              className="group flex cursor-pointer items-center gap-3 rounded-full py-1 pl-1 pr-3 transition hover:bg-mineral active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/40"
            >
              <Avatar
                source={photo.sourcePhoto}
                initiales={photo.initiales}
                alt={photo.altPhoto}
                taille="h-9 w-9"
                texte="text-sm"
                onError={photo.surErreurPhoto}
              />

              <span className="hidden text-left sm:block">
                <span className="block text-sm font-medium leading-tight text-gray-900 transition-colors group-hover:text-electric">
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
          onClick={onFermerProfil}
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
            onClick={onFermerProfil}
            aria-label="Fermer"
            className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-muted transition hover:bg-gray-100 hover:text-gray-900 active:scale-95"
          >
            ✕
          </button>

          {/* Photo et identité */}
          <div className="flex items-center gap-4">
            <Avatar
              source={photo.sourcePhoto}
              initiales={photo.initiales}
              alt={photo.altPhoto}
              taille="h-20 w-20"
              texte="text-xl"
              onError={photo.surErreurPhoto}
              onModifier={photo.choisirPhoto}
              desactive={photo.chargementPhoto}
            />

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

          <EtatEnvoiPhoto photo={photo} />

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
            className="mt-8 w-full cursor-pointer rounded-full bg-electric px-6 py-3 font-semibold text-white shadow-sm transition hover:-translate-y-px hover:shadow-lg hover:shadow-electric/30 active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/40"
          >
            Se déconnecter
          </button>
        </div>
      </div>
    </>
  );
}