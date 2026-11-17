import { useAuth } from "../../contexts/AuthContext";
import type { PhotoProfil } from "../../hooks/usePhotoProfil";
import Avatar from "./Avatar";
import EtatEnvoiPhoto from "./EtatEnvoiPhoto";

type Props = {
  photo: PhotoProfil;
  onOuvrirProfil: () => void;
};

export default function VueEnsemble({ photo, onOuvrirProfil }: Props) {
  const { utilisateur } = useAuth();

  if (!utilisateur || !photo) {
    return null;
  }

  return (
    <div className="rounded-2xl bg-white p-8 shadow-sm">

      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">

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
          onClick={onOuvrirProfil}
          className="cursor-pointer rounded-full bg-electric px-6 py-3 font-semibold text-white shadow-sm transition hover:-translate-y-px hover:shadow-lg hover:shadow-electric/30 active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/40"
        >
          Voir mon profil
        </button>
      </div>

      <EtatEnvoiPhoto photo={photo} />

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
            onClick={onOuvrirProfil}
            title="Voir le détail"
            className="group min-w-0 cursor-pointer rounded-xl bg-mineral px-4 py-3 text-left transition duration-150 hover:-translate-y-0.5 hover:bg-electric/10 hover:shadow-sm active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/40"
          >
            <span className="block text-xs text-muted">
              {information.libelle}
            </span>
            <span className="mt-0.5 block truncate text-sm font-medium text-gray-800 transition-colors group-hover:text-electric">
              {information.valeur}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}