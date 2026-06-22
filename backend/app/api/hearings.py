import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models import User, Case
from app.schemas.schemas import HearingCreate, HearingOut
from app.services import hearing_service
from app.api.deps import get_current_user, RoleChecker

router = APIRouter()

auth_dependency = Depends(RoleChecker(["firm_admin", "advocate", "assistant"]))

@router.get("/", response_model=List[HearingOut])
def list_hearings(
    filter_type: Optional[str] = None,  # today, tomorrow, week, all
    db: Session = Depends(get_db), 
    current_user: User = auth_dependency
):
    now = datetime.datetime.now()
    start_date = None
    end_date = None
    
    if filter_type == "today":
        start_date = now.replace(hour=0, minute=0, second=0, microsecond=0)
        end_date = now.replace(hour=23, minute=59, second=59, microsecond=999999)
    elif filter_type == "tomorrow":
        tomorrow = now + datetime.timedelta(days=1)
        start_date = tomorrow.replace(hour=0, minute=0, second=0, microsecond=0)
        end_date = tomorrow.replace(hour=23, minute=59, second=59, microsecond=999999)
    elif filter_type == "week":
        start_date = now.replace(hour=0, minute=0, second=0, microsecond=0)
        # End of week (next 7 days)
        end_date = start_date + datetime.timedelta(days=7)
        end_date = end_date.replace(hour=23, minute=59, second=59, microsecond=999999)

    hearings = hearing_service.get_hearings(db, firm_id=current_user.firm_id, start_date=start_date, end_date=end_date)
    # Eager load case information
    for h in hearings:
        h.case = db.query(Case).filter(Case.id == h.case_id).first()
    return hearings

@router.post("/", response_model=HearingOut, status_code=status.HTTP_201_CREATED)
def create_new_hearing(
    hearing_in: HearingCreate, 
    db: Session = Depends(get_db), 
    current_user: User = auth_dependency
):
    hearing = hearing_service.create_hearing(db, hearing_in=hearing_in, firm_id=current_user.firm_id)
    if not hearing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Case not found or does not belong to your firm."
        )
    hearing.case = db.query(Case).filter(Case.id == hearing.case_id).first()
    return hearing

@router.put("/{hearing_id}", response_model=HearingOut)
def update_existing_hearing(
    hearing_id: int, 
    hearing_in: HearingCreate, 
    db: Session = Depends(get_db), 
    current_user: User = auth_dependency
):
    hearing = hearing_service.update_hearing(db, hearing_id=hearing_id, hearing_in=hearing_in, firm_id=current_user.firm_id)
    if not hearing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Hearing not found or update unauthorized"
        )
    hearing.case = db.query(Case).filter(Case.id == hearing.case_id).first()
    return hearing

@router.delete("/{hearing_id}", status_code=status.HTTP_200_OK)
def delete_existing_hearing(
    hearing_id: int, 
    db: Session = Depends(get_db), 
    current_user: User = auth_dependency
):
    success = hearing_service.delete_hearing(db, hearing_id=hearing_id, firm_id=current_user.firm_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Hearing not found or deletion unauthorized"
        )
    return {"status": "success", "message": "Hearing deleted successfully."}
