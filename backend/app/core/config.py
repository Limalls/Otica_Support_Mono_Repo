from datetime import time
from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env", env_file_encoding="utf-8", extra="ignore"
    )

    APP_NAME: str = "Otica Support API"
    APP_VERSION: str = "0.1.0"
    DEBUG: bool = False

    DATABASE_URL: str = (
        "postgresql+psycopg2://postgres:postgres@localhost:5432/otica_support"
    )

    # Origens separadas por vírgula. Ex.: http://localhost:3000,http://localhost:5173
    CORS_ORIGINS: str = "http://localhost:3000"

    # Autenticação do dono. TROQUE a chave em produção (ex.: openssl rand -hex 32).
    SECRET_KEY: str = "troque-esta-chave-em-producao-0123456789abcdef"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 480
    BCRYPT_ROUNDS: int = 12

    # Agendamento de consultas
    TIMEZONE: str = "America/Fortaleza"
    HORARIO_ABERTURA: time = time(9, 0)
    HORARIO_FECHAMENTO: time = time(18, 0)
    DURACAO_CONSULTA_MIN: int = 30
    # Dias da semana em que a ótica atende (0 = segunda ... 6 = domingo)
    DIAS_FUNCIONAMENTO: str = "0,1,2,3,4,5"

    # Pagamento. "mock" não fala com gateway nenhum.
    PAGAMENTO_PROVEDOR: str = "mock"

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]

    @property
    def dias_funcionamento(self) -> set[int]:
        return {int(d) for d in self.DIAS_FUNCIONAMENTO.split(",") if d.strip()}


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
