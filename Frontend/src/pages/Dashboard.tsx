
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../contexts/AuthContext";
import { modifierPhotoProfil } from "../services/utilisateurs";

const API_URL = import.meta.env.VITE_API_URL;

export default function Dashboard() {
  const navigate = useNavigate();

  const { utilisateur, deconnecter, actualiserUtilisateur } = useAuth();

  const inputPhoto = useRef<HTMLInputElement>(null);

  const [photoIndisponible, setPhotoIndisponible] = useState(false);
  const [photoApercu, setPhotoApercu] = useState<string | null>(null);
  const [chargementPhoto, setChargementPhoto] = useState(false);
  const [erreurPhoto, setErreurPhoto] = useState("");
  const [messageSucces, setMessageSucces] = useState("");

  useEffect(() => {
    return () => {
      if (photoApercu) {
        URL.revokeObjectURL(photoApercu);
      }
    };
  }, [photoApercu]);

  function quitterSession() {
    deconnecter();
    navigate("/login", { replace: true });
  }

  async function changerPhoto(fichier?: File) {
    if (!fichier || !utilisateur) {
      return;
    }

    setErreurPhoto("");
    setMessageSucces("");

    // Vérifier le format de l'image.
    const formatsAutorises = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!formatsAutorises.includes(fichier.type)) {
      setErreurPhoto("Choisissez une image JPG, PNG ou WebP.");
      return;
    }

    // Vérifier la taille maximale de 2 Mo.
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

  return (
    <main className="flex min-h-screen items-center justify-center bg-mineral px-6">
      <div className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-sm">

        {/* Photo de profil */}
        <div className="flex items-center gap-4">
          <div className="relative h-20 w-20 shrink-0">

            <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-electric/10 text-xl font-semibold text-electric">

              {photoApercu || (photoUrl && !photoIndisponible) ? (
                <img
                  src={
                    photoApercu ||
                    photoUrl ||
                    ""
                  }
                  alt={`Photo de profil de ${utilisateur.prenom} ${utilisateur.nom}`}
                  className="h-full w-full object-cover"
                  onError={() => {
                    if (!photoApercu) {
                      setPhotoIndisponible(true);
                    }
                  }}
                />
              ) : (
                initiales || "U"
              )}

            </div>

            {/* Bouton de modification */}
            <button
              type="button"
              onClick={() => inputPhoto.current?.click()}
              disabled={chargementPhoto}
              title="Modifier ma photo"
              className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-electric text-white transition hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="text-sm">✎</span>
            </button>

            <input
              ref={inputPhoto}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(event) => {
                void changerPhoto(event.target.files?.[0]);
              }}
            />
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

        {/* État de l'envoi */}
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

        {/* Informations utilisateur */}
        <div className="mt-8 space-y-3 border-t border-gray-100 pt-6 text-sm text-muted">
          <p>
            <span className="font-semibold text-gray-800">E-mail :</span>{" "}
            {utilisateur.email}
          </p>

          <p>
            <span className="font-semibold text-gray-800">Identifiant :</span>{" "}
            {utilisateur.id}
          </p>
        </div>

        {/* Déconnexion */}
        <button
          onClick={quitterSession}
          className="mt-8 rounded-full bg-electric px-6 py-3 font-semibold text-white transition-opacity hover:opacity-80"
        >
          Se déconnecter
        </button>

      </div>
    </main>
  );
}
