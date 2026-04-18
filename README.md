# ReelStudio 2.0

ReelStudio is a privacy-first AI Multimedia Engine that allows users to create stunning, dynamic video reels from images and videos entirely in-memory. Designed to ensure zero data retention, it never saves user media to the disk permanently, processing everything on-the-fly and returning the finished video stream directly.

##  Features

### 1. Privacy-First Architecture
- **Zero-Storage Policy**: All media processing is executed using RAM (`io.BytesIO`) and ephemeral temporary files which are rigorously wiped immediately after the rendering process. No media is retained on the server.

### 2. AI-Powered Intelligence
- **Vibe Analysis Engine**: Automatically tags uploaded media with mood descriptions (e.g., "Happy", "Urban", "Peaceful") without human intervention.
- **YOLO11 Object Detection**: Analyzes scenes for over 80 object classes to determine the environmental context.
- **DeepFace Emotion Recognition**: Reads facial expressions in the media to enhance mood tagging.
- **Color HSV Fallback**: Uses image saturation, brightness, and hue profiles to inject mood tags based on the color palette (e.g., "Moody", "Vibrant", "Sunset").

### 3. Smart Audio & Video Engine
- **Beat-Syncing**: Uses `librosa` to analyze the beats-per-minute (BPM) of the selected background music, dynamically setting the duration of each image to match the beat.
- **Smart Voiceovers**: Auto-generates text-to-speech voiceovers and mixes them with background music, intelligently ducking the music volume during speech.
- **Dynamic Transitions**: Seamlessly connect clips with high-quality transitions like crossfades, fade-to-black, and slides.
- **Scene-Level Control**: Granular control over individual scenes. Rotate, flip, crop to aspect ratio (9:16, 16:9, 1:1), add text with custom fonts and colors, and place emojis/stickers.

## System Architecture

ReelStudio follows a modern, decoupled architecture splitting the robust AI processing from the user-facing interface:

### Frontend
- **Framework**: React 19 + Vite
- **Styling**: TailwindCSS v4
- **Key Components**:
  - `MagicFlow`: Orchestrates the user journey from upload to AI analysis and final render.
  - `SceneEditor`: Provides a rich interface for granular, per-image customization (text, motion, duration, and style).
  - `CanvasView`: Previews the visual layout before sending it to the rendering engine.

### Backend
- **Framework**: FastAPI (Python)
- **Core Processing**:
  - `moviepy`: Handles heavy video stitching, transition effects, and text compositing.
  - `librosa`: Drives audio beat-tracking and tempo analysis.
  - `ultralytics` (YOLO) & `deepface`: Powers the computer vision pipelines for intelligent vibe generation.
  - `pydub` & `gTTS`: Manages audio mixing and text-to-speech generation.
- **Endpoints**:
  - `/api/magic/analyze-vibe`: Takes a keyframe and returns a list of human-readable mood tags.
  - `/api/magic/render`: Receives physical streams, chosen music, frame configurations, and processes everything into an `.mp4` returned as a streaming response.

##  Installation & Setup

### 1. Backend Setup

Navigate to the backend directory:
```bash
cd backend
```

Create and activate a virtual environment:
```bash
python -m venv venv
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate
```

Install the required Python dependencies:
```bash
pip install -r requirements.txt
```

Generate Mock Data (required for default music tracks):
```bash
python app/generate_mocks.py
```

Run the FastAPI server:
```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### 2. Frontend Setup

Navigate to the frontend directory:
```bash
cd frontend
```

Install Node dependencies:
```bash
npm install
```

Start the Vite development server:
```bash
npm run dev
```

ReelStudio frontend will be available at `http://localhost:5173` and connected to backend at `http://localhost:8000`.
