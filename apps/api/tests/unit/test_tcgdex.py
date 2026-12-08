import httpx

from cardtracker.adapters.outbound.tcgdex import TcgdexSource


def test_tcgdex_retries_rate_limited_request(monkeypatch) -> None:
    responses = iter(
        [
            httpx.Response(429, headers={"Retry-After": "0"}),
            httpx.Response(200, json=[{"id": "base1", "name": "Base"}]),
        ]
    )
    sleeps: list[float] = []

    def handler(_: httpx.Request) -> httpx.Response:
        response = next(responses)
        response.request = httpx.Request("GET", "https://api.tcgdex.net/v2/en/sets")
        return response

    monkeypatch.setattr("cardtracker.adapters.outbound.tcgdex.time.sleep", sleeps.append)
    client = httpx.Client(transport=httpx.MockTransport(handler))
    source = TcgdexSource(client, minimum_interval_seconds=0)

    assert source.list_sets("en")[0].id == "base1"
    assert sleeps == [0]
