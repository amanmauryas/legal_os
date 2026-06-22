from typing import List
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models import User, Case, Document
from app.schemas.schemas import DocumentOut
from app.services import storage_service
from app.api.deps import get_current_user, RoleChecker

router = APIRouter()

auth_dependency = Depends(RoleChecker(["firm_admin", "advocate", "assistant"]))

@router.post("/upload", response_model=DocumentOut, status_code=status.HTTP_201_CREATED)
def upload_case_document(
    case_id: int = Form(...),
    title: str = Form(...),
    document_type: str = Form("other"),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = auth_dependency
):
    # Check if case belongs to user's firm
    case = db.query(Case).filter(Case.id == case_id, Case.firm_id == current_user.firm_id).first()
    if not case:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Case not found or access denied."
        )

    # Perform file upload (Supabase with Local Disk Fallback)
    try:
        file_url = storage_service.upload_file(file, custom_filename=file.filename)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to upload file: {str(e)}"
        )

    # Save to database metadata
    doc = Document(
        case_id=case_id,
        title=title,
        file_url=file_url,
        document_type=document_type,
        uploaded_by=current_user.id
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)
    return doc

@router.get("/", response_model=List[DocumentOut])
def list_all_documents(
    db: Session = Depends(get_db),
    current_user: User = auth_dependency
):
    return db.query(Document).join(Case).filter(Case.firm_id == current_user.firm_id).all()

@router.get("/case/{case_id}", response_model=List[DocumentOut])
def list_case_documents(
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
    return db.query(Document).filter(Document.case_id == case_id).all()
