import type { PhotoProfil } from "../../hooks/usePhotoProfil";

export default function EtatEnvoiPhoto({ photo }: { photo?: PhotoProfil }) {
  if (!photo) {
    return null;
  }

  return (
    <>
      {photo.chargementPhoto && (
        <p className="mt-4 text-sm text-muted">
          Envoi de votre photo en cours...
        </p>
      )}

      {photo.erreurPhoto && (
        <p className="mt-4 text-sm text-red-600">
          {photo.erreurPhoto}
        </p>
      )}

      {photo.messageSucces && (
        <p className="mt-4 text-sm text-green-600">
          {photo.messageSucces}
        </p>
      )}
    </>
  );
}