import datetime
from typing import List, Optional
from sqlalchemy.orm import Session

from app.db.models import Hearing, Case
from app.schemas.schemas import HearingCreate

def get_hearing_by_id(db: Session, hearing_id: int, firm_id: int) -> Optional[Hearing]:
    return db.query(Hearing).join(Case).filter(Hearing.id == hearing_id, Case.firm_id == firm_id).first()

def get_hearings(db: Session, firm_id: int, start_date: Optional[datetime.datetime] = None, end_date: Optional[datetime.datetime] = None) -> List[Hearing]:
    query = db.query(Hearing).join(Case).filter(Case.firm_id == firm_id)
    if start_date:
        query = query.filter(Hearing.hearing_date >= start_date)
    if end_date:
        query = query.filter(Hearing.hearing_date <= end_date)
    return query.order_by(Hearing.hearing_date.asc()).all()

def create_hearing(db: Session, hearing_in: HearingCreate, firm_id: int) -> Optional[Hearing]:
    # Check if case belongs to the firm
    case = db.query(Case).filter(Case.id == hearing_in.case_id, Case.firm_id == firm_id).first()
    if not case:
        return None
        
    hearing = Hearing(
        case_id=hearing_in.case_id,
        hearing_date=hearing_in.hearing_date,
        remarks=hearing_in.remarks,
        status=hearing_in.status
    )
    db.add(hearing)
    
    # Update Case next hearing date if this hearing is in the future and closer than the current next hearing date
    # Or just keep it synced. To keep it simple, let's update next_hearing_date of the case if relevant.
    if not case.next_hearing_date or hearing.hearing_date > datetime.datetime.now():
        # Get next upcoming hearing
        upcoming = db.query(Hearing).filter(
            Hearing.case_id == case.id, 
            Hearing.hearing_date >= datetime.datetime.now(),
            Hearing.status == "scheduled"
        ).order_by(Hearing.hearing_date.asc()).first()
        
        case.next_hearing_date = upcoming.hearing_date if upcoming else hearing.hearing_date

    db.commit()
    db.refresh(hearing)
    return hearing

def update_hearing(db: Session, hearing_id: int, hearing_in: HearingCreate, firm_id: int) -> Optional[Hearing]:
    hearing = get_hearing_by_id(db, hearing_id, firm_id)
    if not hearing:
        return None
        
    hearing.hearing_date = hearing_in.hearing_date
    hearing.remarks = hearing_in.remarks
    hearing.status = hearing_in.status
    
    # Sync case next_hearing_date
    case = db.query(Case).filter(Case.id == hearing.case_id).first()
    if case:
        upcoming = db.query(Hearing).filter(
            Hearing.case_id == case.id, 
            Hearing.hearing_date >= datetime.datetime.now(),
            Hearing.status == "scheduled"
        ).order_by(Hearing.hearing_date.asc()).first()
        case.next_hearing_date = upcoming.hearing_date if upcoming else None

    db.commit()
    db.refresh(hearing)
    return hearing

def delete_hearing(db: Session, hearing_id: int, firm_id: int) -> bool:
    hearing = get_hearing_by_id(db, hearing_id, firm_id)
    if not hearing:
        return False
        
    case_id = hearing.case_id
    db.delete(hearing)
    
    # Sync case next_hearing_date
    case = db.query(Case).filter(Case.id == case_id).first()
    if case:
        upcoming = db.query(Hearing).filter(
            Hearing.case_id == case.id, 
            Hearing.hearing_date >= datetime.datetime.now(),
            Hearing.status == "scheduled"
        ).order_by(Hearing.hearing_date.asc()).first()
        case.next_hearing_date = upcoming.hearing_date if upcoming else None

    db.commit()
    return True
