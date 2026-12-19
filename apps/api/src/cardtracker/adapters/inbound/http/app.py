from dataclasses import asdict
from pathlib import Path
from typing import Annotated

from fastapi import APIRouter, Depends, FastAPI, HTTPException, Query, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from fastapi.staticfiles import StaticFiles
from sqlalchemy import Engine, create_engine, select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session, sessionmaker

from cardtracker.adapters.inbound.http import schemas
from cardtracker.adapters.outbound.persistence.repositories import (
    SqlCardRepository,
    SqlCollectionRepository,
    SqlRefreshSessionRepository,
    SqlUserRepository,
)
from cardtracker.adapters.outbound.security import Argon2Hasher, JwtTokenIssuer
from cardtracker.application.auth import AuthService, RefreshSessionService
from cardtracker.application.cards import CardService
from cardtracker.application.collection import CollectionService
from cardtracker.config import Settings
from cardtracker.domain.errors import (
    CardNotFoundError,
    EmailAlreadyRegisteredError,
    InvalidCredentialsError,
)
from cardtracker.domain.models import CardStatus

bearer = HTTPBearer(auto_error=False)


def get_session(request: Request):
    with request.app.state.session_factory() as session:
        yield session


SessionDep = Annotated[Session, Depends(get_session)]


def _tokens(request: Request) -> JwtTokenIssuer:
    s: Settings = request.app.state.settings
    return JwtTokenIssuer(s.jwt_secret, s.jwt_ttl_minutes)


def get_auth(request: Request, session: SessionDep) -> AuthService:
    return AuthService(SqlUserRepository(session), Argon2Hasher(), _tokens(request))


def get_refresh_sessions(request: Request, session: SessionDep) -> RefreshSessionService:
    settings: Settings = request.app.state.settings
    return RefreshSessionService(
        SqlRefreshSessionRepository(session), settings.refresh_token_ttl_days
    )


def get_cards(session: SessionDep) -> CardService:
    return CardService(SqlCardRepository(session))


def get_collection(session: SessionDep) -> CollectionService:
    return CollectionService(SqlCardRepository(session), SqlCollectionRepository(session))


def current_user_id(
    request: Request,
    creds: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)],
) -> str:
    user_id = _tokens(request).verify(creds.credentials) if creds else None
    if user_id is None:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return user_id


router = APIRouter()


@router.get("/health")
def health(session: SessionDep) -> dict[str, str]:
    return _check_database(session)


@router.get("/health/ready")
def readiness(session: SessionDep) -> dict[str, str]:
    return _check_database(session)


@router.get("/health/live")
def liveness() -> dict[str, str]:
    return {"status": "ok"}


def _check_database(session: Session) -> dict[str, str]:
    try:
        session.execute(select(1))
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Database unavailable") from None
    return {"status": "ok"}


def _set_refresh_cookie(response: Response, request: Request, token: str) -> None:
    settings: Settings = request.app.state.settings
    response.set_cookie(
        "refresh_token",
        token,
        max_age=settings.refresh_token_ttl_days * 24 * 60 * 60,
        httponly=True,
        secure=settings.refresh_cookie_secure,
        samesite=settings.refresh_cookie_samesite,
        path="/auth",
    )


@router.post("/auth/register", status_code=201)
def register(
    body: schemas.Credentials,
    request: Request,
    response: Response,
    auth: Annotated[AuthService, Depends(get_auth)],
    sessions: Annotated[RefreshSessionService, Depends(get_refresh_sessions)],
):
    access_token = auth.register(body.email, body.password)
    user_id = _tokens(request).verify(access_token)
    if user_id is None:
        raise HTTPException(status_code=500, detail="Could not create session")
    _set_refresh_cookie(response, request, sessions.create(user_id))
    return schemas.TokenOut(access_token=access_token, email=body.email)


@router.post("/auth/login")
def login(
    body: schemas.Credentials,
    request: Request,
    response: Response,
    auth: Annotated[AuthService, Depends(get_auth)],
    sessions: Annotated[RefreshSessionService, Depends(get_refresh_sessions)],
):
    access_token = auth.login(body.email, body.password)
    user_id = _tokens(request).verify(access_token)
    if user_id is None:
        raise HTTPException(status_code=500, detail="Could not create session")
    _set_refresh_cookie(response, request, sessions.create(user_id))
    return schemas.TokenOut(access_token=access_token, email=body.email)


def _check_browser_origin(request: Request) -> None:
    settings: Settings = request.app.state.settings
    if request.headers.get("origin") not in settings.cors_origins:
        raise HTTPException(status_code=403, detail="Origin not allowed")


@router.post("/auth/refresh", response_model=schemas.TokenOut)
def refresh(
    request: Request,
    response: Response,
    sessions: Annotated[RefreshSessionService, Depends(get_refresh_sessions)],
    session: SessionDep,
):
    _check_browser_origin(request)
    token = request.cookies.get("refresh_token")
    result = sessions.rotate(token) if token else None
    if result is None:
        raise HTTPException(status_code=401, detail="Refresh session expired")
    user_id, replacement = result
    user = SqlUserRepository(session).get_by_id(user_id)
    if user is None:
        raise HTTPException(status_code=401, detail="Refresh session expired")
    _set_refresh_cookie(response, request, replacement)
    return schemas.TokenOut(access_token=_tokens(request).issue(user_id), email=user.email)


@router.post("/auth/logout", status_code=204)
def logout(
    request: Request,
    response: Response,
    sessions: Annotated[RefreshSessionService, Depends(get_refresh_sessions)],
) -> None:
    _check_browser_origin(request)
    token = request.cookies.get("refresh_token")
    if token:
        sessions.revoke(token)
    response.delete_cookie("refresh_token", path="/auth")


@router.get("/cards", response_model=list[schemas.CardOut])
def list_cards(
    service: Annotated[CardService, Depends(get_cards)],
    *,
    language: str | None = None,
    set_id: str | None = None,
    q: Annotated[str | None, Query(max_length=100)] = None,
    limit: Annotated[int, Query(ge=1, le=500)] = 200,
    offset: Annotated[int, Query(ge=0)] = 0,
):
    return [asdict(c) for c in service.list(language, set_id, q, limit, offset)]


@router.get("/collection", response_model=list[schemas.CollectionEntryOut])
def list_collection(
    user_id: Annotated[str, Depends(current_user_id)],
    service: Annotated[CollectionService, Depends(get_collection)],
):
    return [
        schemas.CollectionEntryOut(card_id=k, status=v)
        for k, v in service.list_for_user(user_id).items()
    ]


@router.get("/collection/cards", response_model=list[schemas.CollectionCardOut])
def list_collection_cards(
    user_id: Annotated[str, Depends(current_user_id)],
    service: Annotated[CollectionService, Depends(get_collection)],
    status: CardStatus | None = None,
):
    return [
        {**asdict(item.card), "status": item.status} for item in service.list_items(user_id, status)
    ]


@router.get("/collection/progress", response_model=list[schemas.SetProgressOut])
def collection_progress(
    user_id: Annotated[str, Depends(current_user_id)],
    service: Annotated[CollectionService, Depends(get_collection)],
):
    return [asdict(progress) for progress in service.list_progress(user_id)]


@router.put("/collection/{card_id}", status_code=204)
def set_status(
    card_id: str,
    body: schemas.StatusIn,
    user_id: Annotated[str, Depends(current_user_id)],
    service: Annotated[CollectionService, Depends(get_collection)],
) -> None:
    service.set_status(user_id, card_id, body.status)


def create_app(settings: Settings | None = None, engine: Engine | None = None) -> FastAPI:
    settings = settings or Settings()
    engine = engine or create_engine(settings.database_url, pool_pre_ping=True)
    app = FastAPI(title="Card Tracker API")
    app.state.settings = settings
    app.state.session_factory = sessionmaker(engine, expire_on_commit=False)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_methods=["*"],
        allow_headers=["*"],
        allow_credentials=True,
    )

    @app.exception_handler(EmailAlreadyRegisteredError)
    def _taken(_: Request, __: EmailAlreadyRegisteredError) -> JSONResponse:
        return JSONResponse({"detail": "Email already registered"}, status_code=409)

    @app.exception_handler(InvalidCredentialsError)
    def _invalid(_: Request, __: InvalidCredentialsError) -> JSONResponse:
        return JSONResponse({"detail": "Invalid credentials"}, status_code=401)

    @app.exception_handler(CardNotFoundError)
    def _missing(_: Request, __: CardNotFoundError) -> JSONResponse:
        return JSONResponse({"detail": "Card not found"}, status_code=404)

    app.include_router(router)

    if not settings.r2_bucket:  # local dev: serve images from disk
        image_dir = Path(settings.local_image_dir)
        image_dir.mkdir(parents=True, exist_ok=True)
        app.mount("/images", StaticFiles(directory=image_dir), name="images")
    return app
