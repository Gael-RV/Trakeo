from app.db.session import engine

try:
    with engine.connect() as connection:
        print("Connexion PostgreSQL réussie ")
except Exception as e:
    print("Échec de la connexion :", e)
    