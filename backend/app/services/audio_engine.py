import os
import tempfile
from gtts import gTTS
from moviepy import AudioFileClip, CompositeAudioClip

def generate_voiceover_and_mix(voiceover_text: str, track_path: str) -> str:
    """
    Synthesizes AI voice and mixes perfectly over the background track using MoviePy Audio layers.
    Returns path to a Temporary .mp3 file securely buffered.
    """
    tts_path = None
    
    # 1. Generate Voiceover TTS to a temp internal buffer
    if voiceover_text and voiceover_text.strip():
        tts = gTTS(text=voiceover_text, lang='en')
        with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as f:
            tts.save(f.name)
            tts_path = f.name
            
    # 2. MoviePy DJ Mixing
    try:
        music = AudioFileClip(track_path)
    except Exception as e:
        print(f"Mock Audio loading error: {e}")
        if tts_path:
             music = AudioFileClip(tts_path)
             tts_path = None
        else:
             raise ValueError("No valid audio configuration available.")
             
    if tts_path:
        tts_audio = AudioFileClip(tts_path)
        # Ducking: Reduce background music effectively to 30% volume native
        ducked_music = music.with_volume_scaled(0.3)
        
        # Overlay TTS 0.5s into the audio matrix
        tts_audio = tts_audio.with_start(0.5)
        mixed = CompositeAudioClip([ducked_music, tts_audio])
    else:
        mixed = music
        
    out_temp = tempfile.NamedTemporaryFile(suffix=".mp3", delete=False)
    out_path = out_temp.name
    out_temp.close()
    
    mixed.write_audiofile(out_path, fps=44100, logger=None)
    
    try:
        music.close()
        if tts_path: tts_audio.close()
        mixed.close()
    except:
        pass
        
    if tts_path and os.path.exists(tts_path):
        try: 
            os.remove(tts_path)
        except: 
            pass
        
    return out_path
