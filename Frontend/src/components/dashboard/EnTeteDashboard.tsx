
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../contexts/AuthContext";
import type { PhotoProfil } from "../../hooks/usePhotoProfil";
import {
  listerUtilisateurs,
  type Utilisateur,
} from "../../services/utilisateurs";

import Avatar from "./Avatar";
import EtatEnvoiPhoto from "./EtatEnvoiPhoto";

import logo from "../../assets/logo.png";

const API_URL = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";
const SANS_EQUIPE = "Aucune équipe attribuée";

type Props = {
  photo: PhotoProfil;
  profilOuvert: boolean;
  onOuvrirProfil: () => void;
  onFermerProfil: () => void;
  onOuvrirMenu: () => void;
  onNouvelleDemande: () => void;
};

type NotificationApi = {
  id: number;
  type: string;
  titre: string;
  message: string;
  canal: string;
  est_lue: boolean;
  date_creation: string;
  statut_envoi: string;
  utilisateur_id: number;
  demande_id: number;
};

type RoleOption = {
  id: number;
  nom: string;
  description: string | null;
};

type EquipeOption = {
  id: number;
  nom: string;
};

type Personne = {
  id: number;
  prenom: string;
  nom: string;
  email: string;
  role: string;
  role_id: number;
  equipe: string;
  equipe_id: number | null;
  date_creation: string;
  photo_profil: string | null;
};

function LogoMark() {
  return (
    <img
      src={logo}
      alt="Logo Trakeo"
      className="h-17 w-17 object-contain"
    />
  );
}

function formaterDate(date: string) {
  const dateNotification = new Date(date);

  if (Number.isNaN(dateNotification.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(dateNotification);
}

function formaterDateCourte(date: string) {
  const dateUtilisateur = new Date(date);

  if (Number.isNaN(dateUtilisateur.getTime())) {
    return "Date indisponible";
  }

  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "long",
  }).format(dateUtilisateur);
}

function construireUrlPhoto(photo: string | null): string | null {
  if (!photo) {
    return null;
  }

  const chemin = photo.trim();

  if (!chemin) {
    return null;
  }

  if (/^(https?:\/\/|data:|blob:)/i.test(chemin)) {
    return chemin;
  }

  return `${API_URL.replace(/\/+$/, "")}/${chemin.replace(/^\/+/, "")}`;
}

function initialesDe(personne: Personne) {
  return `${personne.prenom.charAt(0)}${personne.nom.charAt(0)}`.toUpperCase();
}

export default function EnTeteDashboard({
  photo,
  profilOuvert,
  onOuvrirProfil,
  onFermerProfil,
  onOuvrirMenu,
  onNouvelleDemande,
}: Props) {
  const navigate = useNavigate();
  const { utilisateur, chargement, deconnecter } = useAuth();

  const zoneNotifications = useRef<HTMLDivElement>(null);
  const zoneRecherche = useRef<HTMLDivElement>(null);
  const boutonFermerProfil = useRef<HTMLButtonElement>(null);
  const boutonFermerDetail = useRef<HTMLButtonElement>(null);

  const [notifications, setNotifications] = useState<NotificationApi[]>([]);
  const [nombreNonLues, setNombreNonLues] = useState(0);
  const [notificationsOuvertes, setNotificationsOuvertes] = useState(false);
  const [chargementNotifications, setChargementNotifications] = useState(false);
  const [erreurNotifications, setErreurNotifications] = useState("");

  const [recherche, setRecherche] = useState("");
  const [rechercheOuverte, setRechercheOuverte] = useState(false);

  // Données réelles des utilisateurs
  const [personnes, setPersonnes] = useState<Personne[]>([]);
  const [chargementUtilisateurs, setChargementUtilisateurs] = useState(false);
  const [erreurUtilisateurs, setErreurUtilisateurs] = useState("");

  // Détail de l'utilisateur sélectionné
  const [selection, setSelection] = useState<Personne | null>(null);
  const [detailOuvert, setDetailOuvert] = useState(false);

  // Charger les notifications depuis le backend
  const chargerNotifications = useCallback(async () => {
    const jeton = sessionStorage.getItem("access_token");

    if (!jeton) {
      setNotifications([]);
      setNombreNonLues(0);
      return;
    }

    setChargementNotifications(true);
    setErreurNotifications("");

    try {
      const entetes = {
        Authorization: `Bearer ${jeton}`,
      };

      const [reponseNotifications, reponseNombre] = await Promise.all([
        fetch(`${API_URL}/notifications/?limite=20&decalage=0`, {
          method: "GET",
          headers: entetes,
        }),
        fetch(`${API_URL}/notifications/non-lues/count`, {
          method: "GET",
          headers: entetes,
        }),
      ]);

      if (!reponseNotifications.ok || !reponseNombre.ok) {
        throw new Error("Impossible de récupérer les notifications.");
      }

      const donneesNotifications: NotificationApi[] =
        await reponseNotifications.json();

      const donneesNombre: { nombre: number } =
        await reponseNombre.json();

      setNotifications(donneesNotifications);
      setNombreNonLues(donneesNombre.nombre);
    } catch (erreur) {
      console.error("Erreur de chargement des notifications :", erreur);
      setErreurNotifications("Impossible de charger les notifications.");
    } finally {
      setChargementNotifications(false);
    }
  }, []);

  // Charger les notifications lorsque l'utilisateur est connecté
  useEffect(() => {
    if (!chargement && utilisateur) {
      void chargerNotifications();
    }
  }, [chargement, utilisateur, chargerNotifications]);

  // Actualisation automatique des notifications toutes les 30 secondes
  useEffect(() => {
    if (chargement || !utilisateur) {
      return;
    }

    const intervalle = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void chargerNotifications();
      }
    }, 30000);

    // Actualiser également lorsque l'utilisateur revient sur l'application
    function actualiserAuRetour() {
      if (document.visibilityState === "visible") {
        void chargerNotifications();
      }
    }

    document.addEventListener("visibilitychange", actualiserAuRetour);

    return () => {
      window.clearInterval(intervalle);
      document.removeEventListener("visibilitychange", actualiserAuRetour);
    };
  }, [chargement, utilisateur, chargerNotifications]);

  // Charger les utilisateurs, leurs rôles et leurs équipes
  const chargerUtilisateurs = useCallback(async () => {
    const jeton = sessionStorage.getItem("access_token");

    if (!jeton) {
      setPersonnes([]);
      return;
    }

    setChargementUtilisateurs(true);
    setErreurUtilisateurs("");

    try {
      const entetes = {
        Authorization: `Bearer ${jeton}`,
      };

      const [donneesUtilisateurs, reponseRoles, reponseEquipes] =
        await Promise.all([
          listerUtilisateurs(jeton),
          fetch(`${API_URL}/roles/`, {
            method: "GET",
            headers: entetes,
          }),
          fetch(`${API_URL}/equipes/`, {
            method: "GET",
            headers: entetes,
          }),
        ]);

      if (!reponseRoles.ok || !reponseEquipes.ok) {
        throw new Error("Impossible de récupérer les rôles et les équipes.");
      }

      const donneesRoles: RoleOption[] = await reponseRoles.json();
      const donneesEquipes: EquipeOption[] = await reponseEquipes.json();

      const personnesFormatees: Personne[] = donneesUtilisateurs.map(
        (personne: Utilisateur) => {
          const role = donneesRoles.find(
            (element) => element.id === personne.role_id
          );

          const equipe = donneesEquipes.find(
            (element) => element.id === personne.equipe_id
          );

          return {
            id: personne.id,
            prenom: personne.prenom,
            nom: personne.nom,
            email: personne.email,
            role: role?.nom ?? "Rôle inconnu",
            role_id: personne.role_id,
            equipe: equipe?.nom ?? SANS_EQUIPE,
            equipe_id: personne.equipe_id,
            date_creation: personne.date_creation,
            photo_profil: construireUrlPhoto(personne.photo_profil),
          };
        }
      );

      setPersonnes(personnesFormatees);
    } catch (erreur) {
      console.error("Erreur de chargement des utilisateurs :", erreur);
      setErreurUtilisateurs(
        "Impossible de charger les utilisateurs."
      );
    } finally {
      setChargementUtilisateurs(false);
    }
  }, []);

  // Charger les utilisateurs lorsque l'utilisateur est connecté
  useEffect(() => {
    if (!chargement && utilisateur) {
      void chargerUtilisateurs();
    }
  }, [chargement, utilisateur, chargerUtilisateurs]);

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

  // Fenêtre de détail d'un autre utilisateur
  useEffect(() => {
    if (!detailOuvert) {
      return;
    }

    function surTouche(evenement: KeyboardEvent) {
      if (evenement.key === "Escape") {
        setDetailOuvert(false);
        setSelection(null);
      }
    }

    document.addEventListener("keydown", surTouche);
    document.body.style.overflow = "hidden";
    boutonFermerDetail.current?.focus();

    return () => {
      document.removeEventListener("keydown", surTouche);
      document.body.style.overflow = "";
    };
  }, [detailOuvert]);

  function quitterSession() {
    deconnecter();
    navigate("/login", { replace: true });
  }

  // Marquer toutes les notifications comme lues
  async function toutMarquerCommeLu() {
    if (nombreNonLues === 0) {
      return;
    }

    const jeton = sessionStorage.getItem("access_token");

    if (!jeton) {
      return;
    }

    try {
      const reponse = await fetch(`${API_URL}/notifications/lire-tout`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${jeton}`,
        },
      });

      if (!reponse.ok) {
        throw new Error("Impossible de modifier les notifications.");
      }

      setNotifications((liste) =>
        liste.map((notification) => ({
          ...notification,
          est_lue: true,
        }))
      );

      setNombreNonLues(0);
    } catch (erreur) {
      console.error("Erreur lors de la lecture des notifications :", erreur);
      setErreurNotifications(
        "Impossible de marquer les notifications comme lues."
      );
    }
  }

  function ouvrirDetailUtilisateur(personne: Personne) {
    setSelection(personne);
    setRecherche("");
    setRechercheOuverte(false);
    setDetailOuvert(true);
  }

  function fermerDetailUtilisateur() {
    setDetailOuvert(false);
    setSelection(null);
  }

  if (chargement || !utilisateur || !photo) {
    return null;
  }

  const termeRecherche = recherche.trim().toLowerCase();

  const resultats = termeRecherche
    ? personnes.filter((personne) =>
        [
          personne.prenom,
          personne.nom,
          personne.email,
          personne.role,
          personne.equipe,
        ]
          .join(" ")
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

          {/* Recherche réelle d'utilisateur */}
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
              {chargementUtilisateurs ? (
                <p className="px-3 py-3 text-sm text-muted">
                  Chargement des utilisateurs...
                </p>
              ) : erreurUtilisateurs ? (
                <p className="px-3 py-3 text-sm text-red-500">
                  {erreurUtilisateurs}
                </p>
              ) : resultats.length === 0 ? (
                <p className="px-3 py-3 text-sm text-muted">
                  Aucun utilisateur trouvé.
                </p>
              ) : (
                <ul className="max-h-80 overflow-y-auto">
                  {resultats.map((personne) => (
                    <li key={personne.id}>
                      <button
                        type="button"
                        onClick={() => ouvrirDetailUtilisateur(personne)}
                        className="group flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-electric/5 active:bg-electric/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/40"
                      >
                        <Avatar
                          source={personne.photo_profil}
                          initiales={initialesDe(personne)}
                          alt={`${personne.prenom} ${personne.nom}`}
                          taille="h-9 w-9"
                          texte="text-xs"
                        />

                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium text-gray-900 transition-colors group-hover:text-electric">
                            {personne.prenom} {personne.nom}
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
            {/* Bouton Nouvelle demande */}
            <button
              type="button"
              onClick={onNouvelleDemande}
              className="hidden cursor-pointer rounded-full bg-electric px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-px hover:shadow-lg hover:shadow-electric/30 active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/40 lg:block"
            >
              Nouvelle demande
            </button>

            {/* Notifications */}
            <div ref={zoneNotifications} className="relative">
              <button
                type="button"
                onClick={() => {
                  const ouvrir = !notificationsOuvertes;
                  setNotificationsOuvertes(ouvrir);

                  if (ouvrir) {
                    void chargerNotifications();
                  }
                }}
                aria-haspopup="true"
                aria-expanded={notificationsOuvertes}
                aria-label={`Notifications, ${nombreNonLues} non lue${nombreNonLues > 1 ? "s" : ""}`}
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

                {nombreNonLues > 0 && (
                  <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
                    {nombreNonLues}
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
                    disabled={nombreNonLues === 0 || chargementNotifications}
                    className="text-xs font-medium text-electric transition hover:opacity-70 disabled:cursor-not-allowed disabled:text-muted disabled:opacity-60"
                  >
                    Tout marquer comme lu
                  </button>
                </div>

                {erreurNotifications && (
                  <p className="mt-3 text-xs text-red-500">
                    {erreurNotifications}
                  </p>
                )}

                {chargementNotifications && notifications.length === 0 ? (
                  <p className="mt-4 text-center text-sm text-muted">
                    Chargement des notifications...
                  </p>
                ) : notifications.length === 0 ? (
                  <p className="mt-4 text-center text-sm text-muted">
                    Aucune notification pour le moment.
                  </p>
                ) : (
                  <ul className="mt-3 max-h-80 space-y-1 overflow-y-auto">
                    {notifications.map((notification) => (
                      <li
                        key={notification.id}
                        className="flex gap-3 rounded-xl px-3 py-2.5"
                      >
                        <span
                          className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                            notification.est_lue
                              ? "bg-gray-200"
                              : "bg-electric"
                          }`}
                        />

                        <div className="min-w-0">
                          <p className="text-sm font-medium text-gray-900">
                            {notification.titre}
                          </p>

                          <p className="text-xs text-muted">
                            {notification.message}
                          </p>

                          <p className="mt-1 text-xs text-muted">
                            {formaterDate(notification.date_creation)}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Bouton utilisateur : ouvre la fenêtre de détail du profil personnel */}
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

      {/* Fenêtre de détail de l'utilisateur sélectionné dans la recherche */}
      {selection && (
        <div
          aria-hidden={!detailOuvert}
          className={`fixed inset-0 z-[60] flex items-center justify-center p-6 transition-[opacity,visibility] duration-200 motion-reduce:transition-none ${
            detailOuvert ? "visible opacity-100" : "invisible opacity-0"
          }`}
        >
          <button
            type="button"
            tabIndex={-1}
            aria-label="Fermer la fenêtre"
            onClick={fermerDetailUtilisateur}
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
              ref={boutonFermerDetail}
              type="button"
              onClick={fermerDetailUtilisateur}
              aria-label="Fermer"
              className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-muted transition hover:bg-gray-100 hover:text-gray-900 active:scale-95"
            >
              ✕
            </button>

            {/* Photo et identité */}
            <div className="flex items-center gap-4">
              <Avatar
                source={selection.photo_profil}
                initiales={initialesDe(selection)}
                alt={`${selection.prenom} ${selection.nom}`}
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

                <p className="mt-1 break-all text-sm text-muted">
                  {selection.email}
                </p>
              </div>
            </div>

            {/* Informations de l'utilisateur */}
            <div className="mt-8 border-t border-gray-100 pt-6">
              <h3 className="mb-4 text-sm font-semibold text-gray-900">
                Informations de l'utilisateur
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
                  <span className="break-all text-right font-medium text-gray-800">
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
                  <span className="text-muted">Date de création</span>
                  <span className="text-right font-medium text-gray-800">
                    {formaterDateCourte(selection.date_creation)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Fenêtre de détail du profil personnel */}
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
                  {utilisateur.equipe?.nom ?? SANS_EQUIPE}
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
