from typing import List, Optional
from sqlalchemy.orm import Session

from app.db.models import Case, Client
from app.schemas.schemas import CaseCreate

def get_cases(db: Session, firm_id: int) -> List[Case]:
    return db.query(Case).filter(Case.firm_id == firm_id).all()

def get_case_by_id(db: Session, case_id: int, firm_id: int) -> Optional[Case]:
    return db.query(Case).filter(Case.id == case_id, Case.firm_id == firm_id).first()

def create_case(db: Session, case_in: CaseCreate, firm_id: int) -> Optional[Case]:
    # Check if client belongs to the firm
    client = db.query(Client).filter(Client.id == case_in.client_id, Client.firm_id == firm_id).first()
    if not client:
        return None
        
    case = Case(
        firm_id=firm_id,
        client_id=case_in.client_id,
        case_number=case_in.case_number,
        case_title=case_in.case_title,
        case_type=case_in.case_type,
        court_name=case_in.court_name,
        status=case_in.status,
        description=case_in.description
    )
    db.add(case)
    db.commit()
    db.refresh(case)
    return case

def update_case(db: Session, case_id: int, case_in: CaseCreate, firm_id: int) -> Optional[Case]:
    case = get_case_by_id(db, case_id, firm_id)
    if not case:
        return None
        
    client = db.query(Client).filter(Client.id == case_in.client_id, Client.firm_id == firm_id).first()
    if not client:
        return None

    case.client_id = case_in.client_id
    case.case_number = case_in.case_number
    case.case_title = case_in.case_title
    case.case_type = case_in.case_type
    case.court_name = case_in.court_name
    case.status = case_in.status
    case.description = case_in.description
    
    db.commit()
    db.refresh(case)
    return case

def delete_case(db: Session, case_id: int, firm_id: int) -> bool:
    case = get_case_by_id(db, case_id, firm_id)
    if not case:
        return False
        
    db.delete(case)
    db.commit()
    return True
