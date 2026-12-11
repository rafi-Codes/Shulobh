"""add password hash to users

Revision ID: 8b1f3a2c4d5e
Revises: 61432f23ab97
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "8b1f3a2c4d5e"
down_revision: Union[str, Sequence[str], None] = "61432f23ab97"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("users", sa.Column("password_hash", sa.String(length=255), nullable=True))


def downgrade() -> None:
    op.drop_column("users", "password_hash")
