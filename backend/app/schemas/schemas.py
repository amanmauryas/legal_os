from datetime import date, datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, EmailStr, Field

# ----------------- JWT Token Schemas -----------------
class Token(BaseModel):
    access_token: str
    token_type: str
    role: str
    user_name: str
    email: str

class TokenPayload(BaseModel):
    sub: Optional[int] = None


# ----------------- User Schemas -----------------
class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserRegister(BaseModel):
    firm_name: str = Field(..., description="Name of the legal firm being registered")
    name: str = Field(..., description="Full name of the administrator")
    email: EmailStr
    password: str

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: str = "advocate"  # advocate, assistant, client
    firm_id: Optional[int] = None

class UserOut(BaseModel):
    id: int
    firm_id: Optional[int]
    name: str
    email: EmailStr
    role: str
    created_at: datetime

    class Config:
        from_attributes = True


# ----------------- Client Schemas -----------------
class ClientCreate(BaseModel):
    name: str
    phone: Optional[str] = None
    email: Optional[EmailStr] = None
    address: Optional[str] = None
    notes: Optional[str] = None

class ClientOut(BaseModel):
    id: int
    firm_id: int
    name: str
    phone: Optional[str]
    email: Optional[EmailStr]
    address: Optional[str]
    notes: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


# ----------------- Case Schemas -----------------
class CaseCreate(BaseModel):
    client_id: int
    case_number: str
    case_title: str
    case_type: Optional[str] = None
    court_name: Optional[str] = None
    status: Optional[str] = "active"
    description: Optional[str] = None

class CaseOut(BaseModel):
    id: int
    firm_id: int
    client_id: int
    case_number: str
    case_title: str
    case_type: Optional[str]
    court_name: Optional[str]
    status: Optional[str]
    next_hearing_date: Optional[datetime]
    description: Optional[str]
    created_at: datetime
    client: Optional[ClientOut] = None

    class Config:
        from_attributes = True


# ----------------- Hearing Schemas -----------------
class HearingCreate(BaseModel):
    case_id: int
    hearing_date: datetime
    remarks: Optional[str] = None
    status: Optional[str] = "scheduled"

class HearingOut(BaseModel):
    id: int
    case_id: int
    hearing_date: datetime
    remarks: Optional[str]
    status: str
    case: Optional[CaseOut] = None

    class Config:
        from_attributes = True


# ----------------- Document Schemas -----------------
class DocumentCreate(BaseModel):
    case_id: int
    title: str
    file_url: str
    document_type: Optional[str] = None

class DocumentOut(BaseModel):
    id: int
    case_id: int
    title: str
    file_url: str
    document_type: Optional[str]
    uploaded_by: Optional[int]
    created_at: datetime

    class Config:
        from_attributes = True


# ----------------- AI Generated Document Schemas -----------------
class DraftCreate(BaseModel):
    case_id: int
    template_type: str  # affidavit, legal_notice, rent_agreement, power_of_attorney, partnership_deed
    prompt_data: Dict[str, Any]

class DraftOut(BaseModel):
    id: int
    case_id: int
    template_type: str
    prompt_data: Optional[Dict[str, Any]]
    generated_content: str
    created_at: datetime

    class Config:
        from_attributes = True
