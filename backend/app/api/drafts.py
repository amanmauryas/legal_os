from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models import User, Case, GeneratedDocument
from app.schemas.schemas import DraftCreate, DraftOut
from app.services import ai_generator
from app.api.deps import get_current_user, RoleChecker

router = APIRouter()

auth_dependency = Depends(RoleChecker(["firm_admin", "advocate", "assistant"]))

@router.get("/templates")
def list_available_templates(current_user: User = auth_dependency):
    """
    Returns lists of templates and fields metadata for frontend form rendering.
    """
    return [
        {"id": key, "title": val["title"], "description": val["description"], "fields": val["fields"]}
        for key, val in ai_generator.TEMPLATES.items()
    ]

@router.post("/generate", response_model=DraftOut, status_code=status.HTTP_201_CREATED)
def generate_document_draft(
    draft_in: DraftCreate,
    db: Session = Depends(get_db),
    current_user: User = auth_dependency
):
    # Check if case belongs to user's firm
    case = db.query(Case).filter(Case.id == draft_in.case_id, Case.firm_id == current_user.firm_id).first()
    if not case:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Case not found or access denied."
        )
    
    # Generate draft content using the AI/mock engine
    try:
        content = ai_generator.generate_draft(draft_in.template_type, draft_in.prompt_data)
    except ValueError as ve:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(ve)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"AI generation failed: {str(e)}"
        )

    # Save to generated_documents table
    new_draft = GeneratedDocument(
        case_id=draft_in.case_id,
        template_type=draft_in.template_type,
        prompt_data=draft_in.prompt_data,
        generated_content=content
    )
    db.add(new_draft)
    db.commit()
    db.refresh(new_draft)
    return new_draft

@router.get("/case/{case_id}", response_model=List[DraftOut])
def list_case_drafts(
    case_id: int,
    db: Session = Depends(get_db),
    current_user: User = auth_dependency
):
    case = db.query(Case).filter(Case.id == case_id, Case.firm_id == current_user.firm_id).first()
    if not case:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Case not found or access denied."
        )
    return db.query(GeneratedDocument).filter(GeneratedDocument.case_id == case_id).all()

@router.get("/export/{draft_id}")
def export_draft_docx(
    draft_id: int,
    db: Session = Depends(get_db),
    current_user: User = auth_dependency
):
    # Retrieve draft and verify case belongs to the firm
    draft = db.query(GeneratedDocument).join(Case).filter(
        GeneratedDocument.id == draft_id,
        Case.firm_id == current_user.firm_id
    ).first()
    
    if not draft:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Draft not found or access denied."
        )

    # Export to DOCX stream
    try:
        docx_stream = ai_generator.export_markdown_to_docx(draft.generated_content)
        filename = f"{draft.template_type}_{draft.id}.docx"
        
        headers = {
            'Content-Disposition': f'attachment; filename="{filename}"'
        }
        return StreamingResponse(
            docx_stream,
            media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            headers=headers
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Export failed: {str(e)}"
        )
