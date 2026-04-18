import os
import json
import imageio_ffmpeg
from pydub import AudioSegment
from pydub.generators import Sine
AudioSegment.converter = imageio_ffmpeg.get_ffmpeg_exe()

print("Bootstrapping mock_audio libraries into RAM buffers / physical disk...")

os.makedirs("c:/Reelstudio2.0/backend/data/mock_audio", exist_ok=True)
db_path = "c:/Reelstudio2.0/backend/data/mock_music.json"

if not os.path.exists(db_path):
    print("No DB found")
    exit(1)

with open(db_path, "r") as f:
    db = json.load(f)

for track in db:
    url = track['preview_url'] # e.g. /mock_audio/sunny_beach_120.mp3
    path = f"c:/Reelstudio2.0/backend/data/{url.lstrip('/')}"
    if not os.path.exists(path):
        bpm = track.get('bpm', 120)
        
        # Math: 60 / BPM = seconds per beat. 1000ms * sec = beat_duration
        beat_duration_ms = int((60.0 / bpm) * 1000)
        
        # Synth tone for 100ms
        tone = Sine(440).to_audio_segment(duration=100)
        silence = AudioSegment.silent(duration=beat_duration_ms - 100)
        
        # 1 Beat
        beat = tone + silence
        
        # Generate 15 seconds of loop
        total_beats = int((15.0 / (beat_duration_ms / 1000.0)))
        music = beat * total_beats
        
        music.export(path, format="mp3")
        print(f"Synthesized pure mock sine track for: {path}")

print("Audio scaffold complete!")
