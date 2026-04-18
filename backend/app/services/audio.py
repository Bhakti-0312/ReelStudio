import io
import librosa
from gtts import gTTS
from pydub import AudioSegment

def get_audio_bpm(audio_bytes: bytes) -> float:
    """Detects BPM from an audio stream natively."""
    import soundfile as sf
    with io.BytesIO(audio_bytes) as file_buffer:
        y, sr = sf.read(file_buffer)
        
        # Audio conditioning for robust analysis
        if len(y.shape) > 1:
            y = y.mean(axis=1)
            
        # Detect tempo
        onset_env = librosa.onset.onset_strength(y=y, sr=sr)
        tempo, _ = librosa.beat.beat_track(onset_envelope=onset_env, sr=sr)
        
        return float(tempo[0]) if isinstance(tempo, (list, tuple, np.ndarray)) else float(tempo)
        
def generate_voiceover(text: str) -> io.BytesIO:
    """Uses gTTS natively in stream (no physical disk saving)."""
    tts = gTTS(text=text, lang='en')
    mp3_buffer = io.BytesIO()
    tts.write_to_fp(mp3_buffer)
    mp3_buffer.seek(0)
    return mp3_buffer

def mix_audio_in_ram(bg_bytes: bytes, vo_buffer: io.BytesIO) -> io.BytesIO:
    """Combine background track and localized voiceover with PyDub streams."""
    background = AudioSegment.from_file(io.BytesIO(bg_bytes), format="mp3")
    voiceover = AudioSegment.from_file(vo_buffer, format="mp3")
    
    # Simple naive overlay mixing
    mixed_audio = background.overlay(voiceover, position=0)
    
    out_buffer = io.BytesIO()
    mixed_audio.export(out_buffer, format="mp3")
    out_buffer.seek(0)
    return out_buffer
