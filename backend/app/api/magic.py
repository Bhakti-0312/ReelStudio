import json
import io
import tempfile
import os
from typing import List, Optional
from fastapi import APIRouter, File, UploadFile, Form, HTTPException
from fastapi.responses import StreamingResponse

from app.services.intelligence import analyze_vibe
from app.services.video import process_video_in_spool

router = APIRouter()

@router.post("/analyze-vibe")
async def analyze_vibe_endpoint(keyframe: UploadFile = File(...)):
    """
    Step 1 of Magic Flow: Analyze Vibe
    Reads the keyframe image uploaded from the client directly in RAM.
    """
    try:
        frame_bytes = await keyframe.read()
        mood_tags = analyze_vibe(frame_bytes)
        
        with open("data/mock_music.json", "r") as f:
            mock_db = json.load(f)
            
        recommended = [
            track for track in mock_db 
            if any(tag in track["mood_tags"] for tag in mood_tags)
        ]
        
        if not recommended:
            recommended = [mock_db[0]]
            
        return {
            "status": "success",
            "mood_tags": mood_tags,
            "recommended_tracks": recommended
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Vibe Analysis Error: {str(e)}")

@router.post("/render")
async def render_magic_reel(
    media_files: List[UploadFile] = File(...),
    frames_data: str = Form("[]"),               # JSON string with per-frame text/style/duration
    track_id: Optional[str] = Form(None),
    audio_file: Optional[UploadFile] = File(None),
    voiceover_text: Optional[str] = Form(None),
    aspect_ratio: str = Form("9:16"),
    rotate_90: str = Form("false"),
    horizontal_flip: str = Form("false"),
    sticker: str = Form("None"),
    text_animation: str = Form("fade"),
    transition_type: str = Form("none"),          # none | crossfade | fade_black | slide_left
    transition_dur: str = Form("0.5"),
):
    """
    Step 2 of Magic Flow: Render and Preview
    Accepts the physical streams, chosen music, and processes images/video in RAM.
    """
    # Parse frames data (from SceneEditor)
    try:
        frames_cfg = json.loads(frames_data)
    except Exception:
        frames_cfg = []

    # Validate: need at least one audio source
    if not track_id and not audio_file:
        raise HTTPException(
            status_code=422,
            detail="Either track_id (mock track) or audio_file (uploaded file) must be provided."
        )

    try:
        # Read all media files into RAM
        collected_media = [(f.filename, await f.read()) for f in media_files]

        # Read custom audio bytes if provided
        custom_audio_bytes = None
        custom_audio_ext   = ".mp3"
        if audio_file:
            custom_audio_bytes = await audio_file.read()
            custom_audio_ext   = os.path.splitext(audio_file.filename)[1].lower() or ".mp3"

        rot_flag  = rotate_90.lower() == "true"
        flip_flag = horizontal_flip.lower() == "true"
        
        processed_io = process_video_in_spool(
            collected_media=collected_media,
            frames_cfg=frames_cfg,
            text_overlay=voiceover_text or "",
            track_id=track_id,
            voiceover_text=voiceover_text,
            aspect_ratio=aspect_ratio,
            rotate_90=rot_flag,
            flip_x=flip_flag,
            sticker=sticker,
            custom_audio_bytes=custom_audio_bytes,
            custom_audio_ext=custom_audio_ext,
            transition_type=transition_type,
            transition_dur=float(transition_dur),
        )
        
        return StreamingResponse(
            processed_io,
            media_type="video/mp4",
            headers={"Content-Disposition": "attachment; filename=rendered_reel.mp4"}
        )
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=400,
            detail=f"Render engine error: {str(e)}"
        )
