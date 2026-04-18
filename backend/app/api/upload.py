import io
from fastapi import APIRouter, UploadFile, File, Request, HTTPException

router = APIRouter()

MAX_FILE_SIZE = 50 * 1024 * 1024 # 50 MB Door Guard
CHUNK_SIZE = 1024 * 1024 # 1 MB Chunked Read

@router.post("/upload")
async def upload_video(request: Request, file: UploadFile = File(...)):
    # 1. Door Guard: Strict Content-Length Check
    content_length = request.headers.get('content-length')
    if content_length and int(content_length) > MAX_FILE_SIZE:
        raise HTTPException(status_code=413, detail="Door Guard triggered. File exceeds 50MB maximum.")
        
    # 2. Chunked Upload & Temporary Spool
    # Stream the file securely into an io.BytesIO buffer in RAM
    memory_spool = io.BytesIO()
    total_size = 0
    
    while True:
        chunk = await file.read(CHUNK_SIZE)
        if not chunk:
            break
        total_size += len(chunk)
        
        # Continuous Door Guard
        if total_size > MAX_FILE_SIZE:
            memory_spool.close() # Free RAM immediately
            raise HTTPException(status_code=413, detail="Memory Guard triggered during chunk upload. Interrupted.")
            
        memory_spool.write(chunk)
        
    memory_spool.seek(0)
    
    # Process memory_spool natively (to be bridged with intel map and video logic)
    # The spool object vanishes securely at scope closure
    
    return {
        "message": "Upload Spooled Securely in RAM",
        "size_bytes": total_size,
        "filename": file.filename
    }
