from datetime import date, datetime, time, timedelta, timezone
from zoneinfo import ZoneInfo

from app.core.config import settings


def fuso() -> ZoneInfo:
    return ZoneInfo(settings.TIMEZONE)


def agora() -> datetime:
    """Instante atual (UTC). Isolado aqui para poder ser trocado nos testes."""
    return datetime.now(timezone.utc)


def entrada_para_local(dt: datetime) -> datetime:
    """Data recebida do cliente: sem fuso significa horário local da ótica."""
    if dt.tzinfo is None:
        return dt.replace(tzinfo=fuso())
    return dt.astimezone(fuso())


def banco_para_utc(dt: datetime) -> datetime:
    """Data lida/gravada no banco: sem fuso (ex.: SQLite) significa UTC."""
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def banco_para_local(dt: datetime) -> datetime:
    return banco_para_utc(dt).astimezone(fuso())


def hoje_local() -> date:
    """Dia de hoje no fuso da ótica."""
    return agora().astimezone(fuso()).date()


def _inicio_do_dia_utc(dia: date) -> datetime:
    return datetime.combine(dia, time.min, tzinfo=fuso()).astimezone(timezone.utc)


def intervalo_de_dias(
    inicio: date | None, fim: date | None
) -> tuple[datetime | None, datetime | None]:
    """Converte dias locais em limites UTC: [início do 1º dia, início do dia seguinte ao último).

    Qualquer ponta pode ser None (sem limite). O fim é inclusivo no dia inteiro.
    """
    ini = _inicio_do_dia_utc(inicio) if inicio else None
    lim = _inicio_do_dia_utc(fim + timedelta(days=1)) if fim else None
    return ini, lim
