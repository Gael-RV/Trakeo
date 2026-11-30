
import { useEffect, useState } from "react";

export type Notification = {
  type: "succes" | "erreur" | "avertissement";
  titre: string;
  message: string;
};

type Props = {
  notification: Notification;
  onFermer: () => void;
};

export default function NotificationCentrale({
  notification,
  onFermer,
}: Props) {
  const [sortie, setSortie] = useState(false);

  useEffect(() => {
    setSortie(false);

    const minuterie = window.setTimeout(() => {
      setSortie(true);
    }, 4500);

    const fermeture = window.setTimeout(() => {
      onFermer();
    }, 4800);

    return () => {
      window.clearTimeout(minuterie);
      window.clearTimeout(fermeture);
    };
  }, [notification, onFermer]);

  const styles = {
    succes: {
      icone: "✓",
      couleur: "text-green-600",
      fond: "bg-green-50",
      barre: "bg-green-500",
      libelle: "Opération réussie",
    },
    erreur: {
      icone: "!",
      couleur: "text-red-600",
      fond: "bg-red-50",
      barre: "bg-red-500",
      libelle: "Une erreur est survenue",
    },
    avertissement: {
      icone: "!",
      couleur: "text-amber-600",
      fond: "bg-amber-50",
      barre: "bg-amber-500",
      libelle: "Attention",
    },
  };

  const style = styles[notification.type];

  return (
    <>
      <style>
        {`
          @keyframes notification-entree {
            from {
              opacity: 0;
              transform: translateY(25px) scale(0.94);
            }
            to {
              opacity: 1;
              transform: translateY(0) scale(1);
            }
          }

          @keyframes notification-sortie {
            from {
              opacity: 1;
              transform: translateY(0) scale(1);
            }
            to {
              opacity: 0;
              transform: translateY(-15px) scale(0.97);
            }
          }

          @keyframes notification-progression {
            from { width: 100%; }
            to { width: 0%; }
          }
        `}
      </style>

      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-950/35 px-5 backdrop-blur-[3px]">
        <div
          role={notification.type === "erreur" ? "alert" : "status"}
          aria-live="assertive"
          className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
          style={{
            animation: sortie
              ? "notification-sortie 300ms ease-in forwards"
              : "notification-entree 350ms cubic-bezier(0.16, 1, 0.3, 1) both",
          }}
        >
          <div className="p-7 text-center sm:p-9">
            <div
              className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full text-3xl font-bold ${style.fond} ${style.couleur}`}
            >
              {style.icone}
            </div>

            <p
              className={`mt-5 text-xs font-semibold uppercase tracking-wider ${style.couleur}`}
            >
              {style.libelle}
            </p>

            <h2 className="mt-2 text-xl font-semibold text-gray-900">
              {notification.titre}
            </h2>

            <p className="mt-3 break-words text-sm leading-6 text-gray-600">
              {notification.message}
            </p>

            <button
              type="button"
              onClick={onFermer}
              className="mt-7 w-full rounded-full bg-gray-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-gray-700 active:scale-[0.98]"
            >
              Compris
            </button>
          </div>

          <div className="h-1 w-full bg-gray-100">
            <div
              className={`h-full ${style.barre}`}
              style={{
                animation: "notification-progression 4500ms linear forwards",
              }}
            />
          </div>
        </div>
      </div>
    </>
  );
}
