from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models import User, Client
from app.schemas.schemas import CaseCreate, CaseOut
from app.services import case_service
from app.api.deps import get_current_user, RoleChecker

router = APIRouter()

auth_dependency = Depends(RoleChecker(["firm_admin", "advocate", "assistant"]))

@router.get("/", response_model=List[CaseOut])
def list_cases(
    db: Session = Depends(get_db), 
    current_user: User = auth_dependency
):
    cases = case_service.get_cases(db, firm_id=current_user.firm_id)
    # Eager load/attach client info for frontend
    for c in cases:
        c.client = db.query(Client).filter(Client.id == c.client_id).first()
    return cases

@router.get("/{case_id}", response_model=CaseOut)
def read_case(
    case_id: int, 
    db: Session = Depends(get_db), 
    current_user: User = auth_dependency
):
    case = case_service.get_case_by_id(db, case_id=case_id, firm_id=current_user.firm_id)
    if not case:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Case not found"
        )
    case.client = db.query(Client).filter(Client.id == case.client_id).first()
    return case

@router.post("/", response_model=CaseOut, status_code=status.HTTP_201_CREATED)
def create_new_case(
    case_in: CaseCreate, 
    db: Session = Depends(get_db), 
    current_user: User = auth_dependency
):
    case = case_service.create_case(db, case_in=case_in, firm_id=current_user.firm_id)
    if not case:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Client not found or doesn't belong to your firm."
        )
    case.client = db.query(Client).filter(Client.id == case.client_id).first()
    return case

@router.put("/{case_id}", response_model=CaseOut)
def update_existing_case(
    case_id: int, 
    case_in: CaseCreate, 
    db: Session = Depends(get_db), 
    current_user: User = auth_dependency
):
    case = case_service.update_case(db, case_id=case_id, case_in=case_in, firm_id=current_user.firm_id)
    if not case:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Case not found or update unauthorized"
        )
    case.client = db.query(Client).filter(Client.id == case.client_id).first()
    return case

@router.delete("/{case_id}", status_code=status.HTTP_200_OK)
def delete_existing_case(
    case_id: int, 
    db: Session = Depends(get_db), 
    current_user: User = auth_dependency
):
    success = case_service.delete_case(db, case_id=case_id, firm_id=current_user.firm_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Case not found or deletion unauthorized"
        )
    return {"status": "success", "message": "Case deleted successfully."}

