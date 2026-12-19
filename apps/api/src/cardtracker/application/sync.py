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

    def run(
        self,
        languages: list[str],
        max_sets: int | None = None,
        dry_run: bool = False,
        include_images: bool = False,
    ) -> int:
        if max_sets is not None and max_sets < 1:
            raise ValueError("max_sets must be greater than zero")
        total = 0
        for language in languages:
            sets = self._source.list_sets(language)[:max_sets]
            for set_ref in sets:
                cards = list(self._source.list_cards(language, set_ref.id))
                if dry_run:
                    batch_size = len(cards)
                    log.info("would sync %s/%s (%d cards)", language, set_ref.id, batch_size)
                else:
                    batch = [
                        self._ingest(card) if include_images else replace(card, image_path=None)
                        for card in cards
                    ]
                    self._cards.upsert_many(batch)
                    batch_size = len(batch)
                    log.info("synced %s/%s (%d cards)", language, set_ref.id, batch_size)
                total += batch_size
        return total

    def _ingest(self, card: Card) -> Card:
        if not card.image_hires_url:
            existing = self._cards.get(card.id)
            return replace(card, image_path=existing.image_path if existing else card.image_path)
        key = f"cards/{card.language}/{card.external_id}.webp"
        try:
            if not self._images.exists(key):
                raw = self._source.download(card.image_hires_url)
                self._images.put(key, self._thumbs.thumbnail(raw, THUMB_WIDTH), "image/webp")
        except ImageDownloadError:
            log.warning("image download failed for %s", card.id)
            existing = self._cards.get(card.id)
            return replace(card, image_path=existing.image_path if existing else card.image_path)
        return replace(card, image_path=key)
