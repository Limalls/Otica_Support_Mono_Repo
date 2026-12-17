from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core import security
from app.core.database import get_db
from app.models import Usuario

# auto_error=False: quem responde 401 (com o cabeçalho certo) somos nós.
_bearer = HTTPBearer(auto_error=False)


def _nao_autorizado() -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Login necessário ou token inválido.",
        headers={"WWW-Authenticate": "Bearer"},
    )


def require_owner(
    credenciais: HTTPAuthorizationCredentials | None = Depends(_bearer),
    db: Session = Depends(get_db),
) -> Usuario:
    """Protege as rotas exclusivas do dono: valida o token e carrega o Usuario."""
    if credenciais is None or credenciais.scheme.lower() != "bearer":
        raise _nao_autorizado()
    usuario_id = security.ler_token(credenciais.credentials)
    usuario = db.get(Usuario, usuario_id) if usuario_id is not None else None
    if usuario is None:
        raise _nao_autorizado()
    return usuario
