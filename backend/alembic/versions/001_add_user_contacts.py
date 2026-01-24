"""Add telegram and max_nickname to users

Revision ID: 001_add_user_contacts
Revises:
Create Date: 2026-01-25

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '001_add_user_contacts'
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Add telegram column if not exists
    op.add_column('users', sa.Column('telegram', sa.String(100), nullable=True))
    # Add max_nickname column if not exists
    op.add_column('users', sa.Column('max_nickname', sa.String(100), nullable=True))


def downgrade() -> None:
    op.drop_column('users', 'max_nickname')
    op.drop_column('users', 'telegram')
