type AvatarProps = {
    source: string | null;
    initiales: string;
    alt: string;
    taille: string;
    texte: string;
    onError?: () => void;
    onModifier?: () => void;
    desactive?: boolean;
  };
  
  export default function Avatar({
    source,
    initiales,
    alt,
    taille,
    texte,
    onError,
    onModifier,
    desactive,
  }: AvatarProps) {
    return (
      <div className={`relative shrink-0 ${taille}`}>
        <div
          className={`flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-electric/10 font-semibold text-electric ${texte}`}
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
  
        {onModifier && (
          <button
            type="button"
            onClick={onModifier}
            disabled={desactive}
            title="Modifier ma photo"
            className="absolute bottom-0 right-0 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-electric text-white transition hover:scale-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
          >
            <span className="text-sm">✎</span>
          </button>
        )}
      </div>
    );
  }