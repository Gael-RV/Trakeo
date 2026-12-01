
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api.routes.roles import router as roles_router
from app.api.routes.utilisateurs import router as utilisateurs_router
from app.api.routes.auth import router as auth_router
from app.api.routes.invitations import router as invitations_router
from app.api.routes.demandes import router as demandes_router
from app.api.routes.etapes import router as etapes_router
from app.api.routes.workflows import router as workflows_router
from app.api.routes.categories import router as categories_router
from app.api.routes.historique_statuts import router as historiques_status_router
from app.api.routes.equipes import router as equipes_router
from app.api.routes.notifications import router as notifications_router


app = FastAPI(
    title="Trakeo API",
    description="API de gestion des demandes et des workflows internes",
    version="1.0.0",
)

# Autoriser le frontend React à communiquer avec FastAPI.
origines_autorisees = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origines_autorisees,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Créer le dossier de stockage des photos de profil.
DOSSIER_UPLOADS = Path(__file__).resolve().parent.parent / "uploads"
DOSSIER_PROFILS = DOSSIER_UPLOADS / "profils"

DOSSIER_PROFILS.mkdir(parents=True, exist_ok=True)

# Rendre les fichiers du dossier uploads accessibles.
app.mount(
    "/uploads",
    StaticFiles(directory=str(DOSSIER_UPLOADS)),
    name="uploads",
)

# Enregistrement des routes.
app.include_router(roles_router)
app.include_router(utilisateurs_router)
app.include_router(auth_router)
app.include_router(invitations_router)
app.include_router(demandes_router)
app.include_router(etapes_router)
app.include_router(workflows_router)
app.include_router(categories_router)
app.include_router(historiques_status_router)
app.include_router(equipes_router)
app.include_router(notifications_router)


@app.get("/")
def accueil():
    return {
        "message": "Bienvenue sur l'API Trakeo",
        "statut": "operationnel",
    }
