
from fastapi import FastAPI

app = FastAPI(
    title="Trakeo API",
    description="API de gestion des demandes et des workflows internes",
    version="1.0.0"          
)


@app.get("/")
def accueil():
    return {
        "message": "Bienvenue sur l'API Trakeo",
        "statut": "operationnel"
    }

