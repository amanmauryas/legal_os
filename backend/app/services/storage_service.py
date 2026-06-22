import os
import uuid
import shutil
from fastapi import UploadFile
from supabase import create_client, Client

from app.core.config import settings

# Initialize Supabase client if credentials are provided
supabase_client: Client = None
if settings.SUPABASE_URL and settings.SUPABASE_ANON_KEY and settings.SUPABASE_URL != "your_supabase_url_here":
    try:
        supabase_client = create_client(settings.SUPABASE_URL, settings.SUPABASE_ANON_KEY)
    except Exception as e:
        print(f"Failed to initialize Supabase storage client: {e}")

# Base folder for local uploads fallback
LOCAL_UPLOADS_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "static", "uploads")
os.makedirs(LOCAL_UPLOADS_DIR, exist_ok=True)

def upload_file(file: UploadFile, custom_filename: str = None) -> str:
    """
    Uploads a file to Supabase Storage if configured. 
    Otherwise, falls back to storing on local disk and returning a static local path.
    """
    file_ext = os.path.splitext(file.filename)[1]
    unique_filename = f"{uuid.uuid4()}{file_ext}" if not custom_filename else f"{uuid.uuid4()}_{custom_filename}"

    # Try Supabase first
    if supabase_client:
        try:
            file_content = file.file.read()
            # Reset file pointer after reading
            file.file.seek(0)
            
            # Upload file
            bucket = settings.SUPABASE_BUCKET
            res = supabase_client.storage.from_(bucket).upload(
                path=unique_filename,
                file=file_content,
                file_options={"content-type": file.content_type}
            )
            
            # Get public URL
            public_url = supabase_client.storage.from_(bucket).get_public_url(unique_filename)
            return public_url
        except Exception as e:
            print(f"Supabase upload failed, falling back to local storage: {e}")
            file.file.seek(0)  # Reset pointer

    # Local fallback
    filepath = os.path.join(LOCAL_UPLOADS_DIR, unique_filename)
    with open(filepath, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # Return local URL (assumes server runs on port 8000)
    # The frontend or client uses this path to fetch the file
    local_url = f"/static/uploads/{unique_filename}"
    return local_url
