import os
from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, insert
from sqlalchemy.pool import StaticPool

from cardtracker.adapters.inbound.http.app import create_app
from cardtracker.adapters.outbound.persistence.models import Base, CardRow
from cardtracker.config import Settings


@pytest.fixture
def client(tmp_path) -> Iterator[TestClient]:
    database_url = os.environ.get("API_TEST_DATABASE_URL")
    engine = (
        create_engine(database_url, pool_pre_ping=True)
        if database_url
        else create_engine(
            "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
        )
    )
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)
    with engine.begin() as conn:
        conn.execute(
            insert(CardRow),
            {
                "id": "en:base1-4",
                "external_id": "base1-4",
                "language": "en",
                "set_id": "base1",
                "name": "Charizard",
                "number": "4",
            },
        )
    settings = Settings(
        jwt_secret="test-secret-key-that-is-at-least-32-bytes-long",
        local_image_dir=str(tmp_path / "img"),
    )
    try:
        with TestClient(create_app(settings, engine)) as test_client:
            yield test_client
    finally:
        Base.metadata.drop_all(engine)
        engine.dispose()


def test_health(client: TestClient) -> None:
    assert client.get("/health").json() == {"status": "ok"}
    assert client.get("/health/ready").json() == {"status": "ok"}
    assert client.get("/health/live").json() == {"status": "ok"}


def test_cards_listing(client: TestClient) -> None:
    cards = client.get("/cards", params={"language": "en"}).json()
    assert [c["name"] for c in cards] == ["Charizard"]


def test_card_search(client: TestClient) -> None:
    assert len(client.get("/cards", params={"q": "chari"}).json()) == 1
    assert client.get("/cards", params={"q": "pika"}).json() == []


def test_collection_flow(client: TestClient) -> None:
    assert client.get("/collection").status_code == 401
    assert client.get("/collection/progress").status_code == 401
    token = client.post(
        "/auth/register", json={"email": "a@example.com", "password": "password123"}
    ).json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    assert (
        client.put("/collection/en:base1-4", json={"status": "have"}, headers=headers).status_code
        == 204
    )
    assert client.get("/collection", headers=headers).json() == [
        {"card_id": "en:base1-4", "status": "have"}
    ]
    cards = client.get("/collection/cards", params={"status": "have"}, headers=headers).json()
    assert [(c["name"], c["status"]) for c in cards] == [("Charizard", "have")]
    assert client.get("/collection/cards", params={"status": "want"}, headers=headers).json() == []
    assert client.get("/collection/progress", headers=headers).json() == [
        {"language": "en", "set_id": "base1", "total": 1, "have": 1, "want": 0}
    ]
    assert (
        client.put("/collection/missing", json={"status": "want"}, headers=headers).status_code
        == 404
    )


def test_duplicate_register_conflicts(client: TestClient) -> None:
    body = {"email": "b@example.com", "password": "password123"}
    assert client.post("/auth/register", json=body).status_code == 201
    assert client.post("/auth/register", json=body).status_code == 409
    assert client.post("/auth/login", json={**body, "password": "wrongwrong"}).status_code == 401


def test_refresh_tokens_rotate_and_replay_revokes_session(client: TestClient) -> None:
    origin = {"Origin": "http://localhost:5173"}
    response = client.post(
        "/auth/register",
        json={"email": "refresh@example.com", "password": "password123"},
    )
    assert response.status_code == 201
    assert "httponly" in response.headers["set-cookie"].lower()
    original = client.cookies.get("refresh_token")

    refreshed = client.post("/auth/refresh", headers=origin)
    assert refreshed.status_code == 200
    assert refreshed.json()["email"] == "refresh@example.com"
    rotated = client.cookies.get("refresh_token")
    assert rotated != original

    client.cookies.set("refresh_token", original)
    replay = client.post("/auth/refresh", headers=origin)
    assert replay.status_code == 401
    assert client.post("/auth/refresh", headers=origin).status_code == 401


def test_collection_is_private_to_each_user(client: TestClient) -> None:
    alice = client.post(
        "/auth/register", json={"email": "alice@example.com", "password": "password123"}
    ).json()["access_token"]
    bob = client.post(
        "/auth/register", json={"email": "bob@example.com", "password": "password123"}
    ).json()["access_token"]
    alice_headers = {"Authorization": f"Bearer {alice}"}
    bob_headers = {"Authorization": f"Bearer {bob}"}

    assert (
        client.put(
            "/collection/en:base1-4",
            json={"status": "have"},
            headers=alice_headers,
        ).status_code
        == 204
    )
    assert client.get("/collection", headers=bob_headers).json() == []
    assert client.get("/collection/cards", headers=bob_headers).json() == []
    assert client.get("/collection/progress", headers=bob_headers).json() == [
        {"language": "en", "set_id": "base1", "total": 1, "have": 0, "want": 0}
    ]
