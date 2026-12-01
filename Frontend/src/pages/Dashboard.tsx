
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import logo from "../assets/logo.png";

import EnTeteDashboard from "../components/dashboard/EnTeteDashboard";
import MenuLateral, { type Menu } from "../components/dashboard/MenuLateral";
import Utilisateurs from "../components/dashboard/Utilisateurs";
import VueEnsemble from "../components/dashboard/VueEnsemble";
import RolesEquipes from "../components/dashboard/RolesEquipes";
import Workflows from "../components/dashboard/Workflows";
import Categories from "../components/dashboard/Categories";
import NouvelleDemande from "../components/dashboard/NouvelleDemande";
import MesDemandes from "../components/dashboard/MesDemandes";
import DemandesATraiter from "../components/dashboard/DemandesATraiter";

import { useAuth } from "../contexts/AuthContext";
import { usePhotoProfil } from "../hooks/usePhotoProfil";

export default function Dashboard() {
  const navigate = useNavigate();
  const { utilisateur, deconnecter } = useAuth();
  const photo = usePhotoProfil();

  const [menuActif, setMenuActif] = useState<Menu>("vue-ensemble");
  const [profilOuvert, setProfilOuvert] = useState(false);
  const [menuMobileOuvert, setMenuMobileOuvert] = useState(false);

  // Gestion du profil
  const ouvrirProfil = useCallback(() => {
    setProfilOuvert(true);
  }, []);

  const fermerProfil = useCallback(() => {
    setProfilOuvert(false);
  }, []);

  // Gestion du menu mobile
  const ouvrirMenuMobile = useCallback(() => {
    setMenuMobileOuvert(true);
  }, []);

  const fermerMenuMobile = useCallback(() => {
    setMenuMobileOuvert(false);
  }, []);

  // Déconnexion de l'utilisateur connecté
  const quitterSession = useCallback(() => {
    deconnecter();
    navigate("/login", { replace: true });
  }, [deconnecter, navigate]);

  // Identification du rôle
  const role = utilisateur?.role.nom.trim().toLowerCase();

  const estAdministrateur = role === "administrateur";
  const estResponsable = role === "responsable";

  // Vérification des autorisations selon le rôle
  const menuAutorise = useCallback(
    (menu: Menu): boolean => {
      if (menu === "demandes-a-traiter") {
        return estAdministrateur || estResponsable;
      }

      if (
        [
          "utilisateurs",
          "roles-equipes",
          "workflows",
          "categories",
        ].includes(menu)
      ) {
        return estAdministrateur;
      }

      return true;
    },
    [estAdministrateur, estResponsable],
  );

  // Évite de conserver une page qui n'est plus autorisée
  useEffect(() => {
    if (!menuAutorise(menuActif)) {
      setMenuActif("vue-ensemble");
    }
  }, [menuActif, menuAutorise]);

  // Gestion du menu mobile
  useEffect(() => {
    if (!menuMobileOuvert) {
      return;
    }

    const grandEcran = window.matchMedia("(min-width: 768px)");

    function surTouche(evenement: KeyboardEvent) {
      if (evenement.key === "Escape") {
        setMenuMobileOuvert(false);
      }
    }

    function surChangement(evenement: MediaQueryListEvent) {
      if (evenement.matches) {
        setMenuMobileOuvert(false);
      }
    }

    document.addEventListener("keydown", surTouche);
    grandEcran.addEventListener("change", surChangement);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", surTouche);
      grandEcran.removeEventListener("change", surChangement);
      document.body.style.overflow = "";
    };
  }, [menuMobileOuvert]);

  // Sélection d'un menu
  const choisirMenu = useCallback(
    (menu: Menu) => {
      if (!menuAutorise(menu)) {
        return;
      }

      setMenuActif(menu);
      setMenuMobileOuvert(false);
      window.scrollTo({ top: 0 });
    },
    [menuAutorise],
  );

  // Ouvrir directement le formulaire Nouvelle demande
  const ouvrirNouvelleDemande = useCallback(() => {
    choisirMenu("nouvelle-demande");
  }, [choisirMenu]);

  if (!utilisateur) {
    return null;
  }

  return (
    <main className="min-h-screen bg-mineral">
      {/* Champ fichier partagé pour la photo de profil */}
      <input
        ref={photo.inputPhoto}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={photo.surSelectionPhoto}
      />

      {/* En-tête */}
      <EnTeteDashboard
        photo={photo}
        profilOuvert={profilOuvert}
        onOuvrirProfil={ouvrirProfil}
        onFermerProfil={fermerProfil}
        onOuvrirMenu={ouvrirMenuMobile}
        onNouvelleDemande={ouvrirNouvelleDemande}
      />

      {/* Menu mobile */}
      <div className="md:hidden">
        {/* Arrière-plan du menu mobile */}
        <div
          aria-hidden="true"
          onClick={fermerMenuMobile}
          className={`fixed inset-0 z-50 bg-gray-900/40 backdrop-blur-sm transition-opacity duration-300 motion-reduce:transition-none ${
            menuMobileOuvert
              ? "opacity-100"
              : "pointer-events-none opacity-0"
          }`}
        />

        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Menu du dashboard"
          aria-hidden={!menuMobileOuvert}
          className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col bg-white p-4 shadow-xl transition-[transform,visibility] duration-300 ease-out motion-reduce:transition-none ${
            menuMobileOuvert
              ? "visible translate-x-0"
              : "invisible -translate-x-full"
          }`}
        >
          {/* En-tête du menu mobile */}
          <div className="mb-4 flex items-center justify-between px-2">
            <div className="flex items-center gap-1">
            <img
                src={logo}
                alt="Trakeo"
                className="h-15 w-15 object-contain"
              />

              <span className="text-2xl font-bold text-gray-900">
                Trakeo
              </span>
            </div>

            <button
              type="button"
              onClick={fermerMenuMobile}
              aria-label="Fermer le menu"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-muted transition hover:bg-gray-100 hover:text-gray-900 active:scale-95"
            >
              ✕
            </button>
          </div>

          {/* Navigation mobile */}
          <div className="min-h-0 flex-1 overflow-y-auto">
            <MenuLateral
              menuActif={menuActif}
              onChoisir={choisirMenu}
              utilisateur={utilisateur}
              onDeconnecter={quitterSession}
            />
          </div>
        </aside>
      </div>

      {/* Contenu principal */}
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 py-8 md:flex-row md:items-start">
        {/* Menu latéral desktop */}
        <aside className="hidden h-[calc(100vh-7rem)] flex-col rounded-2xl bg-white p-3 shadow-sm md:sticky md:top-24 md:flex md:w-60 md:shrink-0">
          <MenuLateral
            menuActif={menuActif}
            onChoisir={choisirMenu}
            utilisateur={utilisateur}
            onDeconnecter={quitterSession}
          />
        </aside>

        {/* Affichage du menu sélectionné */}
        <section className="min-w-0 flex-1 ">
          {menuActif === "vue-ensemble" && (
            <VueEnsemble
              photo={photo}
              onOuvrirProfil={ouvrirProfil}
            />
          )}

          {menuActif === "nouvelle-demande" && <NouvelleDemande />}

          {menuActif === "mes-demandes" && <MesDemandes />}

          {menuActif === "demandes-a-traiter" &&
            menuAutorise("demandes-a-traiter") && <DemandesATraiter />}

          {menuActif === "utilisateurs" &&
            menuAutorise("utilisateurs") && <Utilisateurs />}

          {menuActif === "roles-equipes" &&
            menuAutorise("roles-equipes") && <RolesEquipes />}

          {menuActif === "workflows" &&
            menuAutorise("workflows") && <Workflows />}

          {menuActif === "categories" &&
            menuAutorise("categories") && <Categories />}
        </section>
      </div>
    </main>
  );
}
