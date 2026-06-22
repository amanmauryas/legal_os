from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models import User
from app.schemas.schemas import ClientCreate, ClientOut
from app.services import client_service
from app.api.deps import get_current_user, RoleChecker

router = APIRouter()

# Allow firm_admin, advocate, assistant to interact with clients
auth_dependency = Depends(RoleChecker(["firm_admin", "advocate", "assistant"]))

@router.get("/", response_model=List[ClientOut])
def list_clients(
    db: Session = Depends(get_db), 
    current_user: User = auth_dependency
):
    return client_service.get_clients(db, firm_id=current_user.firm_id)

@router.get("/{client_id}", response_model=ClientOut)
def read_client(
    client_id: int, 
    db: Session = Depends(get_db), 
    current_user: User = auth_dependency
):
    client = client_service.get_client_by_id(db, client_id=client_id, firm_id=current_user.firm_id)
    if not client:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Client not found"
        )
    return client

@router.post("/", response_model=ClientOut, status_code=status.HTTP_201_CREATED)
def create_new_client(
    client_in: ClientCreate, 
    db: Session = Depends(get_db), 
    current_user: User = auth_dependency
):
    return client_service.create_client(db, client_in=client_in, firm_id=current_user.firm_id)

@router.put("/{client_id}", response_model=ClientOut)
def update_existing_client(
    client_id: int, 
    client_in: ClientCreate, 
    db: Session = Depends(get_db), 
    current_user: User = auth_dependency
):
    client = client_service.update_client(db, client_id=client_id, client_in=client_in, firm_id=current_user.firm_id)
    if not client:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Client not found or update unauthorized"
        )
    return client

@router.delete("/{client_id}", status_code=status.HTTP_200_OK)
def delete_existing_client(
    client_id: int, 
    db: Session = Depends(get_db), 
    current_user: User = auth_dependency
):
    success = client_service.delete_client(db, client_id=client_id, firm_id=current_user.firm_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Client not found or deletion unauthorized"
        )
    return {"status": "success", "message": "Client deleted successfully."}
