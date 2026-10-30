type Statut = "En cours" | "En attente" | "Validée";

type Demande = {
  titre: string;
  categorie: string;
  statut: Statut;
  etape: number;
};

const etapes = [
  { numero: "01", nom: "Soumise", hauteur: "h-[190px]" },
  { numero: "02", nom: "En traitement", hauteur: "h-[230px]" },
  { numero: "03", nom: "Validée", hauteur: "h-[270px]" },
  { numero: "04", nom: "Décision", hauteur: "h-[310px]" },
];

const demandes: Demande[] = [
  { titre: "Réparation de l’imprimante du bureau 2", categorie: "Informatique", statut: "En cours", etape: 2 },
  { titre: "Achat de deux écrans", categorie: "Achat", statut: "En attente", etape: 1 },
  { titre: "Accès au dossier partagé de la comptabilité", categorie: "Accès et sécurité", statut: "Validée", etape: 4 },
  { titre: "Commande de fournitures de bureau", categorie: "Stock", statut: "En cours", etape: 3 },
];

const styleStatut: Record<Statut, string> = {
  "En cours": "bg-pale text-electric",
  "En attente": "bg-mineral text-muted",
  "Validée": "bg-electric text-white",
};

const menu = ["Tableau de bord", "Mes demandes", "À valider", "Historique"];

export default function Hero() {
  return (
    <section
    id="accueil"
    className="relative isolate overflow-hidden px-4 pt-36 md:pt-44"
  >
    {/* Halo doux */}
    <div
      aria-hidden="true"
      className="absolute inset-x-0 top-0 -z-10 h-[640px] bg-[radial-gradient(ellipse_at_top,#e8edff,transparent_65%)]"
    />

    {/* Grille très discrète */}
    <div aria-hidden="true" className="grille absolute inset-0 -z-10" />

    {/* Courbes, cercles et points d'étape */}
    <svg
      aria-hidden="true"
      className="absolute inset-0 -z-10 h-full w-full"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
    >
      <g stroke="#4263eb" strokeWidth="1.5" strokeLinecap="round">
        {/* Cercles en pointillés */}
        <circle cx="1180" cy="560" r="300" strokeOpacity="0.14" strokeDasharray="2 9" />
        <circle cx="240" cy="300" r="190" strokeOpacity="0.12" strokeDasharray="2 9" />

        {/* Courbes */}
        <path
          className="trace"
          pathLength={1}
          d="M-40 640 C 260 640, 360 360, 720 400 S 1200 180, 1480 90"
          strokeOpacity="0.4"
        />
        <path
          className="trace"
          style={{ animationDelay: "0.8s" }}
          pathLength={1}
          d="M-40 720 C 300 700, 420 480, 760 520 S 1180 300, 1480 220"
          strokeOpacity="0.2"
        />
        <path
          className="trace"
          style={{ animationDelay: "1.2s" }}
          pathLength={1}
          d="M-40 560 C 200 560, 380 300, 700 320 S 1160 120, 1480 20"
          strokeOpacity="0.15"
        />
        <path
          className="trace"
          style={{ animationDelay: "1.6s" }}
          pathLength={1}
          d="M-40 800 C 340 790, 460 600, 800 640 S 1160 420, 1480 360"
          strokeOpacity="0.12"
        />
      </g>

      {/* Points d'étape sur la courbe principale */}
      <g className="noeud" style={{ animationDelay: "1.2s" }}>
        <circle cx="318" cy="505" r="9" fill="#e8edff" stroke="#4263eb" strokeWidth="1.5" />
      </g>
      <g className="noeud" style={{ animationDelay: "1.7s" }}>
        <circle cx="720" cy="400" r="9" fill="#e8edff" stroke="#4263eb" strokeWidth="1.5" />
      </g>
      <g className="noeud" style={{ animationDelay: "2.4s" }}>
        <circle cx="1130" cy="294" r="20" stroke="#4263eb" strokeOpacity="0.25" strokeWidth="1.5" />
        <circle cx="1130" cy="294" r="11" fill="#4263eb" />
      </g>

      {/* Petits repères */}
      <g stroke="#202938" strokeOpacity="0.25" strokeWidth="1.5" strokeLinecap="round">
        <path d="M134 150 H146 M140 144 V156" />
        <path d="M1314 420 H1326 M1320 414 V426" />
        <path d="M974 760 H986 M980 754 V766" />
        <path d="M514 170 H526 M520 164 V176" />
      </g>
    </svg>

    {/* Texte */}
    <div className="entree mx-auto max-w-3xl text-center">
      <p className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white/80 px-4 py-1.5 text-sm font-medium text-muted">
        <span className="h-1.5 w-1.5 rounded-full bg-electric" />
        Gestion des demandes
      </p>

      <h1 className="mt-7 text-balance text-4xl font-semibold leading-[1.12] tracking-[-0.02em] sm:text-5xl md:text-6xl italic">
        Chaque demande, de la soumission à la{" "}
        <em className="text-electric">décision</em>.
      </h1>

      <p className="mx-auto mt-6 max-w-xl text-md leading-relaxed text-muted">
        Déposez vos demandes, suivez leur avancement et retrouvez la décision
        au même endroit.
      </p>

      <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
        <a
          href="/login"
          className="w-full rounded-full bg-electric px-8 py-4 text-base font-semibold text-white shadow-[0_10px_30px_-10px_rgba(66,99,235,0.7)] transition-opacity hover:opacity-90 sm:w-auto"
        >
          Accéder à Trakeo →
        </a>
        <a
          href="#fonctionnalites"
          className="w-full rounded-full border border-ink/15 bg-white px-8 py-4 text-base font-semibold transition-colors hover:bg-pale sm:w-auto"
        >
          Découvrir les fonctionnalités
        </a>
      </div>
    </div>

      {/* Visuel : escalier des étapes + aperçu du tableau de bord */}
      <div className="entree relative mx-auto mt-16 max-w-6xl" style={{ animationDelay: "0.3s" }}>
        {/* Escalier */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 hidden h-[340px] items-end gap-4 md:flex"
        >
          {etapes.map((e) => (
            <div
              key={e.numero}
              className={`${e.hauteur} flex-1 rounded-t-3xl border-t-2 border-electric/60 bg-gradient-to-b from-white/90 to-white/0 shadow-[0_-12px_30px_-12px_rgba(66,99,235,0.5)]`}
            >
              <p className="px-5 pt-4 text-sm font-semibold text-muted">
                <span className="mr-2 text-electric">{e.numero}</span>
                {e.nom}
              </p>
            </div>
          ))}
        </div>

        {/* Aperçu du tableau de bord */}
        <div className="relative mx-auto max-w-4xl overflow-hidden rounded-t-3xl border border-ink/10 bg-white shadow-[0_30px_80px_-30px_rgba(32,41,56,0.35)] md:mt-[240px]">
          <div className="grid sm:grid-cols-[210px_1fr]">
            {/* Menu latéral */}
            <aside className="hidden border-r border-ink/10 bg-mineral/60 p-5 sm:block">
              <p className="mb-5 text-lg font-bold tracking-tight">trakeo</p>
              <ul className="space-y-1">
                {menu.map((item, i) => (
                  <li
                    key={item}
                    className={`rounded-xl px-3 py-2.5 text-sm font-medium ${
                      i === 0 ? "bg-pale text-electric" : "text-muted"
                    }`}
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </aside>

            {/* Liste des demandes */}
            <div className="p-5 md:p-7">
              <div className="mb-5 flex items-center justify-between gap-3">
                <h2 className="text-xl font-semibold">Mes demandes</h2>
                <span className="rounded-full bg-mineral px-3 py-1 text-xs font-semibold text-muted">
                  Aperçu illustratif
                </span>
              </div>

              <ul className="divide-y divide-ink/10">
                {demandes.map((d) => (
                  <li
                    key={d.titre}
                    className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="font-semibold">{d.titre}</p>
                      <p className="mt-0.5 text-sm text-muted">{d.categorie}</p>
                    </div>

                    <div className="flex items-center gap-4">
                      {/* Mini suivi en 4 étapes */}
                      <div className="flex items-center gap-1.5" aria-hidden="true">
                        {[1, 2, 3, 4].map((n) => (
                          <span
                            key={n}
                            className={`h-2 w-2 rounded-full ${
                              n <= d.etape ? "bg-electric" : "bg-ink/15"
                            }`}
                          />
                        ))}
                      </div>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${styleStatut[d.statut]}`}
                      >
                        {d.statut}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Fondu en bas pour donner l’effet d’aperçu coupé */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white to-transparent" />
        </div>
      </div>
    </section>
  );
}