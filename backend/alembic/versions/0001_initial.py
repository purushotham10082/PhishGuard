"""Initial migration — create scan_records table

Revision ID: 0001_initial
Revises:
Create Date: 2024-01-01 00:00:00.000000
"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision = '0001_initial'
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        'scan_records',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column('verdict', sa.Enum('phishing', 'legitimate', name='verdictenum'), nullable=False),
        sa.Column('confidence', sa.Float(), nullable=False),
        sa.Column('risk_score', sa.Float(), nullable=False),
        sa.Column('risk_level', sa.Enum('low', 'medium', 'high', 'critical', name='risklevelenum'), nullable=False),
        sa.Column('email_preview', sa.Text(), nullable=False),
        sa.Column('subject', sa.String(500), nullable=True),
        sa.Column('source', sa.String(20), nullable=False, server_default='paste'),
        sa.Column('filename', sa.String(255), nullable=True),
        sa.Column('email_length', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('features', postgresql.JSON(), nullable=True),
        sa.Column('indicators', postgresql.JSON(), nullable=True),
        sa.Column('explanation', sa.Text(), nullable=True),
        sa.Column('processing_time_ms', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('scanned_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.text('NOW()')),
    )
    op.create_index('ix_scan_records_id', 'scan_records', ['id'])
    op.create_index('ix_scan_records_verdict', 'scan_records', ['verdict'])
    op.create_index('ix_scan_records_risk_level', 'scan_records', ['risk_level'])
    op.create_index('ix_scan_records_scanned_at', 'scan_records', ['scanned_at'])


def downgrade() -> None:
    op.drop_index('ix_scan_records_scanned_at', 'scan_records')
    op.drop_index('ix_scan_records_risk_level', 'scan_records')
    op.drop_index('ix_scan_records_verdict', 'scan_records')
    op.drop_index('ix_scan_records_id', 'scan_records')
    op.drop_table('scan_records')
    op.execute('DROP TYPE IF EXISTS verdictenum')
    op.execute('DROP TYPE IF EXISTS risklevelenum')
