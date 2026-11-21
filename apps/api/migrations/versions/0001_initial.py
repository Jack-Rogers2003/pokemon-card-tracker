"""initial schema

Revision ID: 0001
Revises:
"""

import sqlalchemy as sa
from alembic import op

revision = "0001"
down_revision = None


def upgrade() -> None:
    op.create_table(
        "users",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("email", sa.String(320), nullable=False, unique=True),
        sa.Column("password_hash", sa.String(255), nullable=False),
    )
    op.create_table(
        "cards",
        sa.Column("id", sa.String(80), primary_key=True),
        sa.Column("external_id", sa.String(64), nullable=False),
        sa.Column("language", sa.String(8), nullable=False, index=True),
        sa.Column("set_id", sa.String(64), nullable=False, index=True),
        sa.Column("name", sa.String(200), nullable=False),
        sa.Column("number", sa.String(32), nullable=False),
        sa.Column("image_path", sa.String(300)),
        sa.Column("image_hires_url", sa.String(500)),
    )
    op.create_table(
        "collection_entries",
        sa.Column("user_id", sa.String(36), sa.ForeignKey("users.id"), primary_key=True),
        sa.Column("card_id", sa.String(80), sa.ForeignKey("cards.id"), primary_key=True),
        sa.Column("status", sa.String(8), nullable=False),
    )


def downgrade() -> None:
    op.drop_table("collection_entries")
    op.drop_table("cards")
    op.drop_table("users")
