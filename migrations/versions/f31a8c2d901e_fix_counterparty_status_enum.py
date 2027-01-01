"""Fix counterparty status enum values."""

from typing import Sequence, Union

from alembic import op


revision: str = "f31a8c2d901e"
down_revision: Union[str, Sequence[str], None] = "e10ebf11b450"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute("ALTER TYPE counterparty_status RENAME VALUE 'Действующее' TO 'Active'")
    op.execute("ALTER TYPE counterparty_status RENAME VALUE 'В стадии ликвидации' TO 'In Liquidation'")
    op.execute("ALTER TYPE counterparty_status RENAME VALUE 'Ликвидировано' TO 'Liquidated'")
    op.execute("ALTER TYPE counterparty_status RENAME VALUE 'Банкротство' TO 'Bankrupt'")
    op.execute("ALTER TYPE counterparty_status RENAME VALUE 'Прекратило деятельность' TO 'Ceased Operations'")


def downgrade() -> None:
    op.execute("ALTER TYPE counterparty_status RENAME VALUE 'Active' TO 'Действующее'")
    op.execute("ALTER TYPE counterparty_status RENAME VALUE 'In Liquidation' TO 'В стадии ликвидации'")
    op.execute("ALTER TYPE counterparty_status RENAME VALUE 'Liquidated' TO 'Ликвидировано'")
    op.execute("ALTER TYPE counterparty_status RENAME VALUE 'Bankrupt' TO 'Банкротство'")
    op.execute("ALTER TYPE counterparty_status RENAME VALUE 'Ceased Operations' TO 'Прекратило деятельность'")