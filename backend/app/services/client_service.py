from typing import List, Optional
from sqlalchemy.orm import Session

from app.db.models import Client
from app.schemas.schemas import ClientCreate

def get_clients(db: Session, firm_id: int) -> List[Client]:
    return db.query(Client).filter(Client.firm_id == firm_id).all()

def get_client_by_id(db: Session, client_id: int, firm_id: int) -> Optional[Client]:
    return db.query(Client).filter(Client.id == client_id, Client.firm_id == firm_id).first()

def create_client(db: Session, client_in: ClientCreate, firm_id: int) -> Client:
    client = Client(
        firm_id=firm_id,
        name=client_in.name,
        phone=client_in.phone,
        email=client_in.email,
        address=client_in.address,
        notes=client_in.notes
    )
    db.add(client)
    db.commit()
    db.refresh(client)
    return client

def update_client(db: Session, client_id: int, client_in: ClientCreate, firm_id: int) -> Optional[Client]:
    client = get_client_by_id(db, client_id, firm_id)
    if not client:
        return None
    
    client.name = client_in.name
    client.phone = client_in.phone
    client.email = client_in.email
    client.address = client_in.address
    client.notes = client_in.notes
    
    db.commit()
    db.refresh(client)
    return client

def delete_client(db: Session, client_id: int, firm_id: int) -> bool:
    client = get_client_by_id(db, client_id, firm_id)
    if not client:
        return False
    
    db.delete(client)
    db.commit()
    return True
