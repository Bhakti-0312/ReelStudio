from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.upload import router as upload_router
from app.api.magic import router as magic_router

app = FastAPI(title="ReelStudio API", version="1.0.0", description="Privacy-first AI Multimedia Engine using io.BytesIO")

# Security: Allow Frontend to communicate
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload_router, prefix="/api")
app.include_router(magic_router, prefix="/api/magic")

@app.get("/")
def main_health_check():
    return {"status": "ok", "app": "ReelStudio AI Native"}
