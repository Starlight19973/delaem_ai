"""Add city to users

Revision ID: 002_add_user_city
Revises: 001_add_user_contacts
Create Date: 2026-01-25

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '002_add_user_city'
down_revision: Union[str, None] = '001_add_user_contacts'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column('users', sa.Column('city', sa.String(100), nullable=True))


def downgrade() -> None:
    op.drop_column('users', 'city')
