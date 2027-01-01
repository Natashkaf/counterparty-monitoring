"""Rename counterparty status enum values."""

from typing import Sequence, Union


revision: str = "e10ebf11b450"
down_revision: Union[str, Sequence[str], None] = "b148cfb01cbe"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    pass


def downgrade() -> None:
    pass