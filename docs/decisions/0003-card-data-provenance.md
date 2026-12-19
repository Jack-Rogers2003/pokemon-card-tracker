# Card data provenance and image handling

- Status: accepted
- Date: 2026-12-19

## Context

The catalog is sourced from TCGdex and includes third-party card artwork. Attribution alone does not establish permission to redistribute catalog data or card images.

## Decision

- Preserve the upstream image URL and source attribution.
- Use upstream TCGdex thumbnail and high-resolution URLs in the browser by default.
- Make local/R2 artwork downloading an explicit `cards-sync --download-images` opt-in; metadata sync must not silently copy image files.
- Do not publicly deploy imported card data or copied artwork until the applicable terms and permissions have been reviewed.
- Do not delete existing image objects automatically; removal is a separate, rights-aware operational decision.

## Consequences

Local browsing depends on upstream image availability. The optional R2 image pipeline remains available for a future use with verified rights. Public deployment still requires a separate review of metadata terms, attribution requirements, image terms, and retention.
