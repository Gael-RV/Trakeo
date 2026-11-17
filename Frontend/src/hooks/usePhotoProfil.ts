import { useEffect, useRef, useState, type ChangeEvent } from "react";

import { useAuth } from "../contexts/AuthContext";
import { modifierPhotoProfil } from "../services/utilisateurs";

const API_URL = import.meta.env.VITE_API_URL;

export function usePhotoProfil() {
  const { utilisateur, actualiserUtilisateur } = useAuth();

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

  function choisirPhoto() {
    inputPhoto.current?.click();
  }

  function surSelectionPhoto(evenement: ChangeEvent<HTMLInputElement>) {
    void changerPhoto(evenement.target.files?.[0]);
  }

  function surErreurPhoto() {
    if (!photoApercu) {
      setPhotoIndisponible(true);
    }
  }

  const initiales =
    `${utilisateur?.prenom?.charAt(0) ?? ""}${utilisateur?.nom?.charAt(0) ?? ""}`.toUpperCase();

  const photoUrl = utilisateur?.photo_profil
    ? utilisateur.photo_profil.startsWith("http")
      ? utilisateur.photo_profil
      : `${API_URL.replace(/\/$/, "")}${utilisateur.photo_profil}`
    : null;

  const sourcePhoto =
    photoApercu || (photoUrl && !photoIndisponible ? photoUrl : null);

  const altPhoto = utilisateur
    ? `Photo de profil de ${utilisateur.prenom} ${utilisateur.nom}`
    : "Photo de profil";

  return {
    inputPhoto,
    sourcePhoto,
    initiales,
    altPhoto,
    chargementPhoto,
    erreurPhoto,
    messageSucces,
    choisirPhoto,
    surSelectionPhoto,
    surErreurPhoto,
  };
}

export type PhotoProfil = ReturnType<typeof usePhotoProfil>;