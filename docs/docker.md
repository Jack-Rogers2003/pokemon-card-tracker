# Docker Compose

```bash
docker compose up --build                  # db + api + web
docker compose --profile sync run --rm sync   # load cards (edit command for more languages/sets)
```

- Web: <http://localhost:8080>
- API: <http://localhost:8000> (docs at `/docs`)
- Images are written to `./data/images` and served by the API at `/images`.
