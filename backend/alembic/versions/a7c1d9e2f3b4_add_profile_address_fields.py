"""add profile address fields

Revision ID: a7c1d9e2f3b4
Revises: 8b1f3a2c4d5e
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "a7c1d9e2f3b4"
down_revision: Union[str, Sequence[str], None] = "8b1f3a2c4d5e"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    with op.batch_alter_table("users") as batch_op:
        batch_op.add_column(sa.Column("area_id", sa.Integer(), nullable=True))
        batch_op.add_column(sa.Column("delivery_address", sa.String(length=500), nullable=True))
        batch_op.add_column(sa.Column("map_x", sa.Integer(), nullable=True))
        batch_op.add_column(sa.Column("map_y", sa.Integer(), nullable=True))
        batch_op.create_foreign_key("fk_users_area_id", "areas", ["area_id"], ["id"])


def downgrade() -> None:
    with op.batch_alter_table("users") as batch_op:
        batch_op.drop_constraint("fk_users_area_id", type_="foreignkey")
        batch_op.drop_column("map_y")
        batch_op.drop_column("map_x")
        batch_op.drop_column("delivery_address")
        batch_op.drop_column("area_id")
