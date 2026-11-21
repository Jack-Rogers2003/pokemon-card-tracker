import logging
from dataclasses import replace
from typing import Final

from cardtracker.application.ports import CardSource, ImageStore, Thumbnailer
from cardtracker.domain.errors import ImageDownloadError
from cardtracker.domain.models import Card
from cardtracker.domain.ports import CardRepository

log = logging.getLogger(__name__)
THUMB_WIDTH: Final = 480


class SyncService:
    """Downloads card data and images, stores 480px WebP thumbnails, upserts rows."""

    def __init__(
        self,
        source: CardSource,
        images: ImageStore,
        thumbnailer: Thumbnailer,
        cards: CardRepository,
    ) -> None:
        self._source = source
        self._images = images
        self._thumbs = thumbnailer
        self._cards = cards

    def run(self, languages: list[str], max_sets: int | None = None) -> int:
        total = 0
        for language in languages:
            sets = self._source.list_sets(language)[:max_sets]
            for set_ref in sets:
                batch = [self._ingest(c) for c in self._source.list_cards(language, set_ref.id)]
                self._cards.upsert_many(batch)
                total += len(batch)
                log.info("synced %s/%s (%d cards)", language, set_ref.id, len(batch))
        return total

    def _ingest(self, card: Card) -> Card:
        if not card.image_hires_url:
            return card
        key = f"cards/{card.language}/{card.external_id}.webp"
        try:
            if not self._images.exists(key):
                raw = self._source.download(card.image_hires_url)
                self._images.put(key, self._thumbs.thumbnail(raw, THUMB_WIDTH), "image/webp")
        except ImageDownloadError:
            log.warning("image download failed for %s", card.id)
            return card
        return replace(card, image_path=key)
