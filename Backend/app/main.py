
from fastapi import FastAPI

from app.api.routes.roles import router as roles_router
from app.api.routes.utilisateurs import router as utilisateurs_router
from app.api.routes.auth import router as auth_router
from app.api.routes.invitations import router as invitations_router


app = FastAPI(
    title="Trakeo API",
    description="API de gestion des demandes et des workflows internes",
    version="1.0.0",
)

app.include_router(roles_router)
app.include_router(utilisateurs_router)
app.include_router(auth_router)
app.include_router(invitations_router)

@app.get("/")
def accueil():
    return {
        "message": "Bienvenue sur l'API Trakeo",
        "statut": "operationnel",
    }
