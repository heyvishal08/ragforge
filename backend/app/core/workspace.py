"""
Workspace and session resolution utilities.
Enables multi-tenant session isolation so each visitor gets an isolated workspace.
"""

import uuid
from typing import Optional

import structlog
from fastapi import Header, Depends
from sqlalchemy import select, func
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.user import User
from app.models.workspace import Workspace
from app.models.knowledge_base import KnowledgeBase
from app.models.document import Document
from app.models.document_chunk import DocumentChunk

logger = structlog.get_logger()

DEMO_TEMPLATE_FILES = (
    "techcorp_annual_report_2024.md",
    "ai_research_trends_2024.md",
    "techcorp_sales_data_2024.csv",
)


async def get_current_workspace(
    x_session_id: Optional[str] = Header(None),
    db: AsyncSession = Depends(get_db),
) -> Workspace:
    """
    Resolve or provision an isolated Workspace for the current visitor session.
    If x_session_id is provided, maps to a unique User and Workspace.
    If not provided (e.g. scripts/CLI), falls back to the default workspace.
    """
    if x_session_id and x_session_id.strip():
        clean_sid = x_session_id.strip()[:64]
        email = f"session_{clean_sid}@ragforge.local"
        name = f"Session ({clean_sid[:8]})"
    else:
        email = "user@ragforge.dev"
        name = "Default Workspace"

    # 1. Find user
    result = await db.execute(select(User).where(User.email == email).limit(1))
    user = result.scalar_one_or_none()

    if not user:
        # A first-time visitor's page fires several API calls at once. Insert
        # atomically so only one request provisions the workspace; the others
        # block on the unique index until it commits, then read its result.
        inserted = await db.execute(
            pg_insert(User)
            .values(id=uuid.uuid4(), email=email, name=name)
            .on_conflict_do_nothing(index_elements=[User.email])
            .returning(User.id)
        )
        new_user_id = inserted.scalar_one_or_none()
        if new_user_id is None:
            await db.commit()  # end the snapshot so the winner's rows are visible
            result = await db.execute(select(User).where(User.email == email).limit(1))
            user = result.scalar_one()
            result = await db.execute(
                select(Workspace).where(Workspace.user_id == user.id).limit(1)
            )
            existing = result.scalar_one_or_none()
            if existing:
                return existing
        else:
            user = await db.get(User, new_user_id)

        workspace = Workspace(user_id=user.id, name=name)
        db.add(workspace)
        await db.flush()

        # Seed sample demo knowledge base for instant portfolio readiness
        try:
            await _seed_sample_kb_for_workspace(workspace, db)
            await db.commit()
        except Exception as e:
            logger.warning("Failed to seed sample KB for new workspace", error=str(e))
            await db.commit()

        return workspace

    # 2. Find workspace for existing user
    result = await db.execute(
        select(Workspace).where(Workspace.user_id == user.id).limit(1)
    )
    workspace = result.scalar_one_or_none()
    if not workspace:
        workspace = Workspace(user_id=user.id, name=name)
        db.add(workspace)
        await db.flush()
        try:
            await _seed_sample_kb_for_workspace(workspace, db)
            await db.commit()
        except Exception as e:
            logger.warning("Failed to seed sample KB for workspace", error=str(e))
            await db.commit()

    return workspace


async def _seed_sample_kb_for_workspace(workspace: Workspace, db: AsyncSession):
    """Seed an isolated Demo Knowledge Base for a new visitor workspace."""
    kb = KnowledgeBase(
        workspace_id=workspace.id,
        name="Demo Knowledge Base",
        description="Sample TechCorp FY2024 annual report, AI research brief and sales data.",
    )
    db.add(kb)
    await db.flush()

    # Clone every READY demo template (seeded by app.scripts.seed_demo) so a new
    # visitor can try single-doc, multi-doc and data questions immediately.
    total_chunks = 0
    for filename in DEMO_TEMPLATE_FILES:
        result = await db.execute(
            select(Document)
            .where(Document.filename == filename, Document.status == "READY")
            .order_by(Document.created_at)
            .limit(1)
        )
        template_doc = result.scalar_one_or_none()
        if not template_doc:
            continue

        new_doc_id = uuid.uuid4()
        db.add(Document(
            id=new_doc_id,
            knowledge_base_id=kb.id,
            filename=template_doc.filename,
            file_type=template_doc.file_type,
            file_size=template_doc.file_size,
            status="READY",
            page_count=template_doc.page_count,
            chunk_count=template_doc.chunk_count,
            summary=template_doc.summary,
            topics=template_doc.topics,
            entities=template_doc.entities,
            suggested_questions=template_doc.suggested_questions,
            metadata_=template_doc.metadata_,
        ))
        await db.flush()

        chunks_res = await db.execute(
            select(DocumentChunk)
            .where(DocumentChunk.document_id == template_doc.id)
            .order_by(DocumentChunk.chunk_index)
        )
        for tc in chunks_res.scalars().all():
            db.add(DocumentChunk(
                document_id=new_doc_id,
                chunk_index=tc.chunk_index,
                content=tc.content,
                page_number=tc.page_number,
                token_count=tc.token_count,
                embedding=tc.embedding,
                metadata_=tc.metadata_,
                search_vector=tc.search_vector,
            ))
            total_chunks += 1
        await db.flush()

    logger.info(
        "Seeded demo KB for new workspace",
        workspace_id=str(workspace.id),
        kb_id=str(kb.id),
        chunks=total_chunks,
    )
