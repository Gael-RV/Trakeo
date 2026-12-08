import { useRef, useState } from "react";

// Vidéo placée dans le dossier public : Frontend/public/guide.mp4
const VIDEO = "/guide.mp4";
const AFFICHE = "/guide-affiche.png";

export default function Guide() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [lecture, setLecture] = useState(false);
  const [indisponible, setIndisponible] = useState(false);

  async function lancer() {
    const video = videoRef.current;
    if (!video) return;

    try {
      await video.play();
      setLecture(true);
    } catch {
      setIndisponible(true);
    }
  }

  return (
    <section id="guide" className="relative isolate overflow-hidden px-4 pb-24 pt-2 md:pb-32 md:pt-6">
      {/* Décor de la section */}
      <div aria-hidden="true" className="grille-douce absolute inset-0 -z-10" />
      <div aria-hidden="true" className="absolute left-[8%] top-[30%] -z-10 h-96 w-96 rounded-full bg-electric/15 blur-3xl" />

      <div className="mx-auto max-w-6xl">
        {/* En-tête */}
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white/80 px-4 py-1.5 text-sm font-medium text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-electric" />
            Guide d’utilisation
          </p>
          <h2 className="mt-6 text-balance text-3xl font-semibold leading-[1.12] tracking-[-0.02em] md:text-5xl">
            Le parcours d’une <em className="text-electric">demande</em>, en trois étapes
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-muted">
            Regardez la vidéo pour voir, en quelques instants, comment une demande
            est déposée, suivie puis décidée.
          </p>
        </div>

        {/* Bloc vidéo */}
        <div className="relative mx-auto mt-14 max-w-5xl">
          {/* Formes décoratives */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute -right-4 -top-10 h-44 w-44 md:-right-12"
            viewBox="0 0 180 180"
            fill="none"
          >
            <defs>
              <pattern id="guide-points" width="14" height="14" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1.8" fill="#4263eb" fillOpacity="0.45" />
              </pattern>
            </defs>
            <rect x="50" y="40" width="130" height="130" fill="url(#guide-points)" />
            <circle
              cx="70"
              cy="70"
              r="52"
              stroke="#4263eb"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="120 40"
            />
          </svg>

          <svg
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-10 -left-4 z-10 h-40 w-48 md:-left-14"
            viewBox="0 0 200 160"
            fill="none"
          >
            <path d="M10 90 C 0 60, 30 35, 70 40 S 125 75, 105 110 S 35 135, 10 90Z" fill="#dbe2ff" />
            <path d="M40 135 C 30 110, 55 90, 85 100 S 120 135, 95 152 S 50 158, 40 135Z" fill="#aab9ff" />
            <g fill="#202938" fillOpacity="0.8">
              {[0, 1, 2, 3].flatMap((x) =>
                [0, 1, 2, 3].map((y) => (
                  <circle key={`${x}-${y}`} cx={118 + x * 14} cy={58 + y * 14} r="3" />
                )),
              )}
            </g>
          </svg>

          {/* Cadre de la vidéo */}
          <div className="relative aspect-video overflow-hidden rounded-tl-[24px] rounded-tr-[48px] rounded-br-[24px] rounded-bl-[48px] border border-ink/5 bg-mineral shadow-[0_40px_90px_-40px_rgba(32,41,56,0.35)] md:rounded-tl-[28px] md:rounded-tr-[110px] md:rounded-br-[28px] md:rounded-bl-[110px]">
          <video
             ref={videoRef}
             src={VIDEO}
             poster={AFFICHE}
             preload="metadata"
             playsInline
             controls={lecture}
             onEnded={() => setLecture(false)}
             onError={() => setIndisponible(true)}
             className="absolute inset-0 h-full w-full object-cover"
        />

            {/* Voile gris et bouton de lecture */}
            <div
              className={`absolute inset-0 grid place-items-center bg-ink/30 transition-opacity duration-300 ${
                lecture ? "pointer-events-none opacity-0" : "opacity-100"
              }`}
            >
              <button
                type="button"
                onClick={lancer}
                aria-label="Lire la vidéo de présentation"
                className="relative grid place-items-center"
              >
                <span
                  aria-hidden="true"
                  className="onde absolute h-20 w-20 rounded-full bg-white/60 md:h-24 md:w-24"
                />
                <span className="battement relative grid h-20 w-20 place-items-center rounded-full bg-electric shadow-[0_20px_50px_-15px_rgba(66,99,235,0.8)] ring-[10px] ring-white/40 transition-[filter] hover:brightness-110 md:h-24 md:w-24">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="white" aria-hidden="true">
                    <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
                  </svg>
                </span>
              </button>

              {indisponible && (
                <p className="absolute bottom-6 rounded-full bg-white/90 px-4 py-2 text-sm font-medium text-ink">
                  La vidéo n’est pas encore disponible.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}