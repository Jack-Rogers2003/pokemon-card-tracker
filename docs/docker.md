# Docker Compose

```bash
docker compose up --build                  # db + one-shot migrations + api + web
docker compose --profile sync run --rm sync   # load cards (edit command for more languages/sets)
```

- Web: <http://localhost:8080>
- API: <http://localhost:8000> (docs at `/docs`)
- Images are written to `./data/images` and served by the API at `/images`.
- Schema changes run once in the `migrate` service before the API starts. To rerun after changing migrations, use `docker compose up --build --force-recreate migrate`.
- Catalog sync imports metadata only by default and uses upstream card image URLs. Do not enable the image-download option unless redistribution rights are confirmed.
