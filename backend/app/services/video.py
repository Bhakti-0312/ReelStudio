import io
import os
import json
import tempfile
import librosa
import numpy as np
from moviepy import (
    VideoFileClip, ImageClip, TextClip,
    CompositeVideoClip, concatenate_videoclips, AudioFileClip,
)
try:
    from moviepy.video.fx import FadeIn, FadeOut, CrossFadeIn, CrossFadeOut
    _HAS_FADE_FX = True
except ImportError:
    _HAS_FADE_FX = False

from app.services.audio_engine import generate_voiceover_and_mix


# ─── Transition engine ────────────────────────────────────────────────────────
def _join_with_transitions(clips: list, transition_type: str, dur: float):
    """
    Concatenates clips with the requested transition effect.
    Always falls back to hard-cut on any error so rendering never crashes.
    """
    if transition_type == 'none' or len(clips) <= 1 or not _HAS_FADE_FX:
        return concatenate_videoclips(clips, method="compose")

    try:
        if transition_type == 'crossfade':
            # Overlap clips by `dur` seconds; first fades out, next fades in
            tdur = min(dur, min(c.duration for c in clips) * 0.8)
            processed = [clips[0].with_effects([CrossFadeOut(tdur)])]
            for clip in clips[1:]:
                processed.append(clip.with_effects([CrossFadeIn(tdur)]))
            return concatenate_videoclips(processed, padding=-tdur, method="compose")

        if transition_type == 'fade_black':
            # Each clip fades out to black; next fades in from black
            tdur = min(dur, min(c.duration for c in clips) * 0.8)
            processed = []
            for i, clip in enumerate(clips):
                effects = []
                if i > 0:
                    effects.append(FadeIn(tdur))
                if i < len(clips) - 1:
                    effects.append(FadeOut(tdur))
                processed.append(clip.with_effects(effects) if effects else clip)
            return concatenate_videoclips(processed, method="compose")

        if transition_type == 'slide_left':
            # Build a composite clip for each pair boundary:
            # outgoing clip slides left, incoming slides in from right
            tdur = min(dur, min(c.duration for c in clips) * 0.8)
            result_clips = []

            for i, clip in enumerate(clips):
                if i == len(clips) - 1:
                    result_clips.append(clip)
                    break

                w, h = clip.w, clip.h
                main_dur = clip.duration - tdur

                # Static portion (before slide starts)
                static = clip.subclipped(0, main_dur)

                # Outgoing clip slides left during transition window
                outgoing = clip.subclipped(main_dur)

                def make_out_pos(ow=w):      # capture w in closure
                    def pos(t): return (-ow * min(t / tdur, 1), 0)
                    return pos

                # Incoming clip slides in from right
                incoming = clips[i + 1].subclipped(0, tdur)

                def make_in_pos(ow=w):
                    def pos(t): return (ow * (1 - min(t / tdur, 1)), 0)
                    return pos

                outgoing = outgoing.with_position(make_out_pos())
                incoming = incoming.with_position(make_in_pos())

                transition_comp = CompositeVideoClip(
                    [outgoing, incoming],
                    size=(w, h)
                ).with_duration(tdur)

                result_clips.append(static)
                result_clips.append(transition_comp)

            return concatenate_videoclips(result_clips, method="compose")

    except Exception as e:
        print(f"[Transition] fell back to hard-cut: {e}")

    # Fallback: plain hard cut
    return concatenate_videoclips(clips, method="compose")

def process_video_in_spool(
    collected_media: list[tuple[str, bytes]],
    text_overlay: str,
    frames_cfg: list = None,
    track_id: str = None,
    voiceover_text: str = None,
    aspect_ratio: str = "9:16",
    rotate_90: bool = False,
    flip_x: bool = False,
    sticker: str = "None",
    custom_audio_bytes: bytes = None,
    custom_audio_ext: str = ".mp3",
    transition_type: str = "none",
    transition_dur: float = 0.5,
) -> io.BytesIO:
    """
    Spools media into a rendered .mp4 Reel entirely in RAM.
    Supports both mock music tracks and user-uploaded custom audio.
    """
    spooled_files = []
    clips = []

    # ── 1. Resolve music source ───────────────────────────────────────────
    music_path = None

    if custom_audio_bytes:
        # Write user-uploaded audio to a temp file
        tmp_audio = tempfile.NamedTemporaryFile(delete=False, suffix=custom_audio_ext)
        tmp_audio.write(custom_audio_bytes)
        tmp_audio.close()
        music_path = tmp_audio.name
        spooled_files.append(music_path)
    elif track_id:
        with open("data/mock_music.json", "r") as f:
            db = json.load(f)
        track_obj = next((t for t in db if t["id"] == track_id), None)
        if track_obj:
            music_path = f"data/{track_obj['preview_url'].lstrip('/')}"

    if not music_path or not os.path.exists(music_path):
        raise ValueError(
            "No valid audio source found. Provide a track_id or upload an audio file. "
            "If using mock tracks, run generate_mocks.py first."
        )

    # ── 2. AI Audio mixing (voiceover + ducking) ──────────────────────────
    mixed_audio_path = generate_voiceover_and_mix(voiceover_text, music_path)
    spooled_files.append(mixed_audio_path)
    audio_clip = AudioFileClip(mixed_audio_path)

    # ── 3. Librosa beat detection → dynamic image duration ────────────────
    try:
        y, sr = librosa.load(music_path, duration=30)
        tempo, _ = librosa.beat.beat_track(y=y, sr=sr)
        bpm = float(tempo[0]) if hasattr(tempo, "__len__") else float(tempo)
        dynamic_duration = (60.0 / bpm) * 2.0   # 2 beats per image
    except Exception:
        dynamic_duration = 2.5

    try:
        # ── 4. Mount visual clips ─────────────────────────────────────────
        for i, (filename, data_bytes) in enumerate(collected_media):
            ext = os.path.splitext(filename)[1].lower() if filename else ".jpg"
            if ext not in [".jpg", ".jpeg", ".png", ".webp", ".mp4", ".mov"]:
                ext = ".jpg"

            tmp = tempfile.NamedTemporaryFile(delete=False, suffix=ext)
            tmp.write(data_bytes)
            tmp.close()
            spooled_files.append(tmp.name)

            # Get per-frame config from SceneEditor
            f_cfg = frames_cfg[i] if frames_cfg and i < len(frames_cfg) else {}
            clip_dur = float(f_cfg.get("duration", dynamic_duration))

            if ext in [".mp4", ".mov"]:
                clip = VideoFileClip(tmp.name)
                # optionally use clip_dur? By default ReelStudio keeps video duration. 
                # But if user set duration, let's respect it (subclip or speedx usually, but let's just use with_duration to trim/loop)
                # For simplicity, we just set duration
                clip = clip.with_duration(clip_dur) if f_cfg.get("duration") else clip
            else:
                clip = ImageClip(tmp.name).with_duration(clip_dur)

            # Matrix mutations
            if rotate_90:
                clip = clip.fl_image(lambda frame: np.rot90(frame, k=-1))
            if flip_x:
                clip = clip.fl_image(lambda frame: np.fliplr(frame))

            # Aspect ratio crop
            if aspect_ratio == "1:1":
                min_dim = min(clip.w, clip.h)
                clip = clip.cropped(width=min_dim, height=min_dim,
                                    x_center=clip.w / 2, y_center=clip.h / 2)
            elif aspect_ratio == "16:9":
                target_h = int((9 / 16) * clip.w)
                if clip.h > target_h:
                    clip = clip.cropped(height=target_h, y_center=clip.h / 2)
                else:
                    target_w = int((16 / 9) * clip.h)
                    clip = clip.cropped(width=target_w, x_center=clip.w / 2)
            else:  # 9:16 portrait (default)
                target_w = int((9 / 16) * clip.h)
                if clip.w > target_w:
                    clip = clip.cropped(width=target_w, x_center=clip.w / 2)
                else:
                    target_h = int((16 / 9) * clip.w)
                    clip = clip.cropped(height=target_h, y_center=clip.h / 2)

            # SceneEditor text overlay
            f_text = f_cfg.get("text", "").strip()
            if f_text:
                try:
                    f_font = f_cfg.get("fontFamily", "Arial")
                    if 'inherit' in f_font or 'sans-serif' in f_font: f_font = "Arial"
                    elif 'serif' in f_font: f_font = "Georgia"
                    elif 'monospace' in f_font: f_font = "Courier"
                    elif 'cursive' in f_font: f_font = "Comic Sans MS"
                    else: f_font = f_font.replace('"', '').split(',')[0]
                    
                    fsz = int(f_cfg.get("fontSize", 48))
                    fcol = f_cfg.get("textColor", "#ffffff")
                    
                    txt_clip = TextClip(font=f_font, text=f_text, font_size=fsz, color=fcol)
                    txt_clip = txt_clip.with_duration(clip.duration)
                    
                    # Compute position (X,Y) logic -> MoviePy expects absolute or predefined
                    # SceneEditor has default bottom center layout
                    x_offset = int(f_cfg.get("textX", 0))
                    y_offset = int(f_cfg.get("textY", 0))
                    
                    bg = f_cfg.get("textBg", "none")
                    if bg != "none":
                        # a simple colored box behind text if bg is requested
                        txt_clip = txt_clip.on_color(size=(txt_clip.w + 40, txt_clip.h + 20), color=[0,0,0], col_opacity=0.6)
                        
                    # Calculate absolute position
                    # Default in SceneEditor is bottom 40px
                    final_x = (clip.w - txt_clip.w) / 2 + x_offset
                    final_y = clip.h - txt_clip.h - 40 + y_offset
                    
                    txt_clip = txt_clip.with_position((final_x, final_y))
                    clip = CompositeVideoClip([clip, txt_clip])
                except Exception as e:
                    print(f"Error rendering local text for frame {i}: {e}")

            clips.append(clip)

        if len(clips) > 1:
            final_visuals = _join_with_transitions(clips, transition_type, transition_dur)
        elif len(clips) == 1:
            final_visuals = clips[0]
        else:
            raise ValueError("No valid media clips mounted.")

        # ── 5. Composite layers (text + sticker) ──────────────────────────
        composite_layers = [final_visuals]

        if text_overlay and text_overlay.strip():
            try:
                txt = TextClip(font="Arial", text=text_overlay, font_size=60, color="white")
                txt = txt.with_position("center").with_duration(final_visuals.duration)
                composite_layers.append(txt)
            except Exception:
                pass

        if sticker and sticker != "None":
            try:
                stk = TextClip(font="Segoe-UI-Emoji", text=sticker, font_size=160)
                stk = stk.with_position(("right", "top")).with_duration(final_visuals.duration)
                composite_layers.append(stk)
            except Exception:
                pass

        final_clip = CompositeVideoClip(composite_layers) if len(composite_layers) > 1 else final_visuals

        # ── 6. Bind audio ─────────────────────────────────────────────────
        final_audio = audio_clip.with_duration(final_visuals.duration)
        final_clip  = final_clip.with_audio(final_audio)

        # ── 7. Write to spool temp file, read into BytesIO ─────────────────
        out_tmp = tempfile.NamedTemporaryFile(delete=False, suffix=".mp4")
        spool_out = out_tmp.name
        out_tmp.close()
        spooled_files.append(spool_out)

        final_clip.write_videofile(
            spool_out, codec="libx264", audio_codec="aac", fps=24, logger=None
        )

        with open(spool_out, "rb") as fh:
            result = io.BytesIO(fh.read())
        result.seek(0)
        return result

    finally:
        # ── Zero-storage cleanup — delete every temp file ─────────────────
        try:
            audio_clip.close()
        except Exception:
            pass
        for c in clips:
            try:
                c.close()
            except Exception:
                pass
        for path in spooled_files:
            try:
                if os.path.exists(path):
                    os.remove(path)
            except Exception:
                pass
