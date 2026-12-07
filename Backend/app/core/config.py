from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    DB_HOST: str
    DB_PORT: int = 5432
    DB_NAME: str
    DB_USER: str                                   
    DB_PASSWORD: str



    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30


    # Envoi des e-mails avec Brevo
    BREVO_API_KEY: str
    BREVO_SENDER_EMAIL: str
    BREVO_SENDER_NAME: str = "Trakeo"


    # Notifications automatiques avec n8n
    N8N_WEBHOOK_URL: str
    N8N_WEBHOOK_DECISION_URL: str
    N8N_WEBHOOK_ETAPE_URL: str



    # Adresse de la future page React d'activation
    FRONTEND_URL: str = "http://localhost:5173"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )


settings = Settings()
