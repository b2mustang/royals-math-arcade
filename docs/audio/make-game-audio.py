# Makes the small copies the games play (dist/assets/audio/*/<id>.m4a) from the Listening Room's WAVs.
# Each copy is trimmed of silence at both ends, set to a shared loudness and encoded as 128 kbps AAC.
# The WAVs stay as they are. Run from the repository on a Mac (it uses afconvert):
#   python3 docs/audio/make-game-audio.py
import os, subprocess, sys, tempfile, wave
import numpy as np

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'dist', 'assets', 'audio')
# Loudness targets in dBFS: effects and fanfares by their loudest moment, themes by their average.
TARGET = {'effects': -15.0, 'fanfares': -14.0, 'music': -22.0}
PEAK = 0.89  # -1 dBFS, leaving room for the AAC encoder

def db(x):
    return 20 * np.log10(max(x, 1e-9))

def loudest(x, sr, seconds):
    win = max(1, int(sr * seconds)); power = np.convolve(x ** 2, np.ones(win) / win, mode='valid')
    return float(np.sqrt(power.max()))

def process(kind, name):
    path = os.path.join(ROOT, kind, name + '.wav')
    with wave.open(path) as w:
        sr, ch, n = w.getframerate(), w.getnchannels(), w.getnframes()
        assert w.getsampwidth() == 2, path
        data = np.frombuffer(w.readframes(n), dtype='<i2').astype(np.float64).reshape(-1, ch) / 32768
    level = np.abs(data).max(axis=1)
    # Effects start where the sound starts; themes keep their soft first notes.
    start_gate, end_gate = (10 ** (-40 / 20), 10 ** (-50 / 20)) if kind != 'music' else (10 ** (-50 / 20), 10 ** (-50 / 20))
    loud = np.nonzero(level > start_gate)[0]; tail = np.nonzero(level > end_gate)[0]
    first = max(0, loud[0] - int(sr * .005)) if kind != 'music' else loud[0]
    last = min(len(data), tail[-1] + int(sr * (.04 if kind != 'music' else 0)) + 1)
    clip = data[first:last].copy()
    mono = clip.mean(axis=1)
    now = loudest(mono, sr, .05) if kind == 'effects' else loudest(mono, sr, .3) if kind == 'fanfares' else float(np.sqrt((mono ** 2).mean()))
    gain = min(10 ** ((TARGET[kind] - db(now)) / 20), PEAK / np.abs(clip).max())
    clip *= gain
    # Short fades so a trimmed edge (or a theme's loop point) never clicks.
    fade = int(sr * (.03 if kind != 'music' else .008))
    clip[-fade:] *= np.linspace(1, 0, fade)[:, None]
    if kind == 'music': clip[:fade] *= np.linspace(0, 1, fade)[:, None]
    pcm = np.clip(np.round(clip * 32767), -32768, 32767).astype('<i2')
    out = os.path.join(ROOT, kind, name + '.m4a')
    with tempfile.TemporaryDirectory() as tmp:
        temp = os.path.join(tmp, name + '.wav')
        with wave.open(temp, 'wb') as w:
            w.setnchannels(ch); w.setsampwidth(2); w.setframerate(sr); w.writeframes(pcm.tobytes())
        subprocess.run(['afconvert', temp, out, '-f', 'm4af', '-d', 'aac', '-b', '128000'], check=True)
    return {'file': kind + '/' + name + '.m4a', 'seconds': round(len(clip) / sr, 3), 'cut_start': round(first / sr, 3),
            'cut_end': round((len(data) - last) / sr, 3), 'gain_db': round(db(gain), 1), 'kb': os.path.getsize(out) // 1024}

rows = []
for kind in ('effects', 'fanfares', 'music'):
    for file in sorted(os.listdir(os.path.join(ROOT, kind))):
        if file.endswith('.wav'): rows.append(process(kind, file[:-4]))
for r in rows:
    print('{file:36} {seconds:7.3f} s  cut {cut_start:5.3f} / {cut_end:5.3f} s  gain {gain_db:+5.1f} dB  {kb:5d} KB'.format(**r))
print(len(rows), 'copies,', sum(r['kb'] for r in rows), 'KB in all', file=sys.stderr)
