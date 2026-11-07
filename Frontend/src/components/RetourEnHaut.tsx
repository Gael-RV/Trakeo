import { useEffect, useRef, useState } from "react";

const SEUIL = 500; // le bouton apparaît après 500 px de défilement
const MARGE_BAS = 160; // il se cache tout en bas, où le pied de page a son propre bouton
const RAYON = 20;
const CIRCONFERENCE = 2 * Math.PI * RAYON;

export default function RetourEnHaut() {
  const [visible, setVisible] = useState(false);
  const [progression, setProgression] = useState(0);
  const arreterRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    let attente = false;

    function mettreAJour() {
      const haut = window.scrollY;
      const total = document.documentElement.scrollHeight - window.innerHeight;

      setProgression(total > 0 ? Math.min(haut / total, 1) : 0);
      setVisible(haut > SEUIL && total - haut > MARGE_BAS);
      attente = false;
    }

    function auDefilement() {
      if (!attente) {
        attente = true;
        requestAnimationFrame(mettreAJour);
      }
    }

    mettreAJour();
    window.addEventListener("scroll", auDefilement, { passive: true });
    window.addEventListener("resize", auDefilement);

    return () => {
      window.removeEventListener("scroll", auDefilement);
      window.removeEventListener("resize", auDefilement);
      arreterRef.current?.();
    };
  }, []);

  function remonter() {
    arreterRef.current?.();

    const depart = window.scrollY;
    if (depart <= 0) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }

    const duree = Math.min(1400, Math.max(700, depart * 0.3));
    const debut = performance.now();
    let image = 0;

    // Arrête l'animation si l'utilisateur reprend la main
    const arreter = () => {
      cancelAnimationFrame(image);
      window.removeEventListener("wheel", arreter);
      window.removeEventListener("touchstart", arreter);
      window.removeEventListener("keydown", arreter);
      arreterRef.current = null;
    };

    const pas = (maintenant: number) => {
      const t = Math.min((maintenant - debut) / duree, 1);
      const douceur = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

      window.scrollTo({ top: depart * (1 - douceur), behavior: "instant" });

      if (t < 1) image = requestAnimationFrame(pas);
      else arreter();
    };

    window.addEventListener("wheel", arreter, { passive: true });
    window.addEventListener("touchstart", arreter, { passive: true });
    window.addEventListener("keydown", arreter);
    arreterRef.current = arreter;
    image = requestAnimationFrame(pas);
  }

  return (
    <button
      type="button"
      onClick={remonter}
      aria-label="Remonter en haut de la page"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      className={`fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] right-6 z-40 grid h-12 w-12 place-items-center rounded-full border border-white/80 bg-white/70 text-ink shadow-[0_10px_30px_-12px_rgba(32,41,56,0.35)] backdrop-blur-md transition-all duration-300 hover:bg-white hover:text-electric ${
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"
      }`}
    >
      {/* Jauge de progression */}
      <svg
        aria-hidden="true"
        className="absolute inset-0 h-full w-full -rotate-90"
        viewBox="0 0 48 48"
        fill="none"
      >
        <circle
          cx="24"
          cy="24"
          r={RAYON}
          stroke="#4263eb"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={CIRCONFERENCE}
          strokeDashoffset={CIRCONFERENCE * (1 - progression)}
          opacity="0.7"
        />
      </svg>

      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 19V5M5.5 11.5 12 5l6.5 6.5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}