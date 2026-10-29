function IconeCreer() {
    return (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path d="M14 3v5h5M12 11v6M9 14h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  
  function IconeSuivre() {
    return (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="6" cy="18" r="2.5" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="18" cy="6" r="2.5" stroke="currentColor" strokeWidth="1.6" />
        <path
          d="M8.5 18H14a3.5 3.5 0 0 0 0-7h-4a3.5 3.5 0 0 1 0-7h5.5"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  
  function IconeValider() {
    return (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path d="m9 12 2.2 2.2L15.5 10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  
  type Etat = "fait" | "actuel" | "attente";
  
  const suivi: { nom: string; detail: string; etat: Etat }[] = [
    { nom: "Soumise", detail: "La demande a été envoyée", etat: "fait" },
    { nom: "En traitement", detail: "Elle est prise en charge", etat: "fait" },
    { nom: "Validation", detail: "En attente du responsable", etat: "actuel" },
    { nom: "Décision", detail: "À venir", etat: "attente" },
  ];
  
  function PointSuivi({ etat }: { etat: Etat }) {
    if (etat === "fait") {
      return (
        <span className="absolute left-0 top-0 grid h-6 w-6 place-items-center rounded-full bg-electric">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
            <path d="m2.5 6.2 2.4 2.3 4.6-4.8" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      );
    }
    if (etat === "actuel") {
      return (
        <span className="absolute left-0 top-0 grid h-6 w-6 place-items-center rounded-full border-2 border-electric bg-white">
          <span className="h-2 w-2 rounded-full bg-electric" />
        </span>
      );
    }
    return <span className="absolute left-0 top-0 h-6 w-6 rounded-full border-2 border-ink/20 bg-white" />;
  }
  
  export default function Features() {
    return (
      <section
        id="fonctionnalites"
        className="relative isolate overflow-hidden px-4 py-24 md:py-32"
      >
        {/* Grille très discrète */}
        <div aria-hidden="true" className="grille-douce absolute inset-0 -z-10" />
  
        {/* Halos diffus (donnent de la matière au verre) */}
        <div aria-hidden="true" className="absolute left-[4%] top-[34%] -z-10 h-96 w-96 rounded-full bg-electric/30 blur-3xl" />
        <div aria-hidden="true" className="absolute right-[6%] top-[46%] -z-10 h-80 w-80 rounded-full bg-electric/25 blur-3xl" />
        <div aria-hidden="true" className="absolute bottom-[6%] left-[40%] -z-10 h-72 w-72 rounded-full bg-electric/20 blur-3xl" />
  
              {/* Courbes, cercles et points d'étape */}
      <svg
        aria-hidden="true"
        className="absolute inset-0 -z-10 h-full w-full"
        viewBox="0 0 1440 1100"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <g stroke="#4263eb" strokeWidth="1.5" strokeLinecap="round">
          {/* Cercles en pointillés */}
          <circle cx="1280" cy="140" r="260" strokeOpacity="0.14" strokeDasharray="2 9" />
          <circle cx="110" cy="930" r="230" strokeOpacity="0.12" strokeDasharray="2 9" />

          {/* Courbes (elles passent sous l'en-tête, jamais derrière son texte) */}
          <path
            d="M1480 120 C 1280 140, 1200 380, 920 450 S 400 400, -40 620"
            strokeOpacity="0.5"
          />
          <path
            d="M1480 990 C 1100 950, 900 770, 600 810 S 200 1010, -40 930"
            strokeOpacity="0.38"
          />
          <path
            d="M1480 500 C 1300 520, 1240 640, 1100 640"
            strokeOpacity="0.26"
          />
        </g>

        {/* Points d'étape */}
        <circle cx="920" cy="450" r="9" fill="#e8edff" stroke="#4263eb" strokeWidth="1.5" />
        <circle cx="1480" cy="120" r="6" fill="#e8edff" stroke="#4263eb" strokeWidth="1.5" />
        <g>
          <circle cx="600" cy="810" r="20" stroke="#4263eb" strokeOpacity="0.25" strokeWidth="1.5" />
          <circle cx="600" cy="810" r="11" fill="#4263eb" />
        </g>

        {/* Petits repères */}
        <g stroke="#202938" strokeOpacity="0.25" strokeWidth="1.5" strokeLinecap="round">
          <path d="M1374 330 H1386 M1380 324 V336" />
          <path d="M1334 760 H1346 M1340 754 V766" />
          <path d="M474 1000 H486 M480 994 V1006" />
          <path d="M1114 70 H1126 M1120 64 V76" />
        </g>
      </svg>
  
        <div className="relative mx-auto max-w-6xl">
          {/* En-tête */}
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white/80 px-4 py-1.5 text-sm font-medium text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-electric" />
              Fonctionnalités
            </p>
            <h2 className="mt-6 text-balance text-3xl font-semibold leading-[1.12] tracking-[-0.02em] md:text-5xl">
              Ce que Trakeo permet de faire
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-muted">
              Trois actions simples pour déposer, suivre et traiter vos demandes
              sans passer par les échanges dispersés.
            </p>
          </div>
  
          {/* Grille */}
          <div className="mt-14 grid gap-6 lg:grid-cols-5">
            {/* 01 : Créer une demande */}
            <article className="verre rounded-3xl p-8 md:p-10 lg:col-span-3">
              <div className="flex items-center justify-between">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-pale text-electric">
                  <IconeCreer />
                </span>
                <span className="text-sm font-semibold text-muted">01</span>
              </div>
              <h3 className="mt-8 text-2xl font-semibold leading-tight tracking-[-0.01em] md:text-3xl">
                Créer une demande
              </h3>
              <p className="mt-3 max-w-md text-lg leading-relaxed text-muted">
                Choisissez la bonne catégorie et donnez les informations
                nécessaires pour que votre demande soit traitée.
              </p>
  
              {/* Formulaire illustratif */}
              <div className="mt-10 rounded-2xl border border-ink/10 bg-white/55 p-5 md:p-6">
                <div className="mb-5 flex items-center justify-between">
                  <p className="font-semibold">Nouvelle demande</p>
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-muted">
                    Exemple
                  </span>
                </div>
  
                <div className="space-y-4">
                  <div>
                    <p className="mb-1.5 text-sm font-medium text-muted">Catégorie</p>
                    <div className="flex items-center justify-between rounded-xl border border-ink/10 bg-white px-4 py-3">
                      <span className="font-medium">Informatique</span>
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                        <path d="m3 5 4 4 4-4" stroke="#697586" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                  </div>
  
                  <div>
                    <p className="mb-1.5 text-sm font-medium text-muted">Objet</p>
                    <div className="rounded-xl border border-electric/40 bg-white px-4 py-3 ring-4 ring-pale">
                      <span className="font-medium">Réparation de l’imprimante</span>
                    </div>
                  </div>
  
                  <div>
                    <p className="mb-1.5 text-sm font-medium text-muted">Description</p>
                    <div className="space-y-2 rounded-xl border border-ink/10 bg-white px-4 py-4">
                      <span className="block h-2 w-full rounded-full bg-ink/10" />
                      <span className="block h-2 w-4/5 rounded-full bg-ink/10" />
                    </div>
                  </div>
                </div>
  
                <div className="mt-6 flex justify-end">
                  <span className="rounded-full bg-electric px-5 py-2.5 text-sm font-semibold text-white">
                    Envoyer la demande
                  </span>
                </div>
              </div>
            </article>
  
            {/* 02 : Suivre son avancement */}
            <article className="verre-bleu flex flex-col rounded-3xl p-8 md:p-10 lg:col-span-2">
              <div className="flex items-center justify-between">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-electric">
                  <IconeSuivre />
                </span>
                <span className="text-sm font-semibold text-muted">02</span>
              </div>
              <h3 className="mt-8 text-2xl font-semibold leading-tight tracking-[-0.01em]">
                Suivre son avancement
              </h3>
              <p className="mt-3 text-base leading-relaxed text-muted md:text-lg">
                Voyez où en est chaque demande, avec les étapes déjà franchies et
                celles à venir.
              </p>
  
              <ol className="mt-10 flex flex-1 flex-col">
                {suivi.map((s, i) => (
                  <li key={s.nom} className="relative flex-1 pb-6 pl-10 last:flex-none last:pb-0">
                    {i < suivi.length - 1 && (
                      <span
                        className={`absolute bottom-0 left-[11px] top-6 w-px ${
                          s.etat === "fait" ? "bg-electric" : "bg-ink/20"
                        }`}
                      />
                    )}
                    <PointSuivi etat={s.etat} />
                    <p className="font-semibold leading-6">{s.nom}</p>
                    <p className="text-sm text-muted">{s.detail}</p>
                  </li>
                ))}
              </ol>
            </article>
  
            {/* 03 : Faciliter les validations (bandeau large) */}
            <article className="verre grid gap-8 rounded-3xl p-8 md:p-10 lg:col-span-5 lg:grid-cols-2 lg:items-center lg:gap-14">
              <div>
                <div className="flex items-center gap-4">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-pale text-electric">
                    <IconeValider />
                  </span>
                  <span className="text-sm font-semibold text-muted">03</span>
                </div>
                <h3 className="mt-8 text-2xl font-semibold leading-tight tracking-[-0.01em] md:text-3xl">
                  Faciliter les validations
                </h3>
                <p className="mt-3 max-w-md text-lg leading-relaxed text-muted">
                  Les responsables examinent chaque demande et prennent la
                  décision prévue par le processus.
                </p>
              </div>
  
              <div className="rounded-2xl border border-ink/10 bg-white/55 p-5 md:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">Achat de deux écrans</p>
                    <p className="mt-0.5 text-sm text-muted">Catégorie Achat</p>
                  </div>
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-muted">
                    En attente
                  </span>
                </div>
                <div className="mt-6 flex gap-3">
                  <span className="flex-1 rounded-full border border-ink/15 bg-white py-3 text-center text-sm font-semibold">
                    Refuser
                  </span>
                  <span className="flex-1 rounded-full bg-electric py-3 text-center text-sm font-semibold text-white">
                    Valider
                  </span>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>
    );
  }