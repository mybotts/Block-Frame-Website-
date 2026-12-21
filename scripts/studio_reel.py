"""Run from website root with the path to Inter Bold TTF. Requires numpy, scipy,
skia-python, opencv-python and FFmpeg. Writes web renditions and an external master."""

import sys, subprocess as sp, tempfile
from pathlib import Path
import numpy as np, cv2 as cv, skia
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

src = Path("public/work/motion")
web = src.parent / "showreel"
master = Path(sys.argv[2])
font = skia.Font(skia.Typeface.MakeFromFile(sys.argv[1]), 108)
# Source in/out (exclusive), destination beats. One beat = 15 frames = 24000 samples.
cuts = [
    ("tock", 6, 60, 4),
    ("kiln", 354, 431, 4),
    ("tokenpocket", 0, 60, 4),
    ("loonen", 9, 139, 8),
    ("kiln", 48, 162, 6),
    ("kiln", 178, 217, 2),
    ("kiln", 382, 490, 6),
    ("loonen", 393, 495, 6),
    ("tokenpocket", 183, 255, 4),
    ("tokenpocket", 309, 374, 4),
    ("tock", 68, 121, 3),
    ("tock", 173, 224, 3),
    ("tock", 296, 377, 4),
]
rate = 48000
n = 64 * 24000
mix = np.zeros((n, 2))
rng = np.random.default_rng(2026)


def place(frame, v, pan=0):
    i = round(frame * 1600)
    v = v[: n - i]
    mix[i : i + len(v)] += v[:, None] * np.sqrt([1 - pan, 1 + pan])


def time(sec):
    return np.arange(round(rate * sec)) / rate


def note(frame, midi, amp, sec, pan=0, pad=False):
    t = time(sec)
    a = 2 * np.pi * 440 * 2 ** ((midi - 69) / 12) * t
    v = (
        np.sin(a + 0.6 * np.exp(-12 * t) * np.sin(2 * a))
        + 0.27 * np.sin(2.001 * a)
        + 0.13 * np.sin(3 * a)
    )
    env = (
        (1 - np.exp(-t * (6 if pad else 320)))
        * np.exp(-t * (1.4 if pad else 5) / sec)
        * np.minimum(1, (sec - t) * 15)
    )
    place(frame, amp * v * env, pan)


def air(frame, sec, low, amp, pan=0):
    t = time(sec)
    v = sosfilt(
        butter(2, [low, low * 2.3], fs=rate, btype="bandpass", output="sos"),
        rng.normal(size=len(t)),
    )
    place(frame, v / np.std(v) * np.sin(np.pi * t / sec) ** 2 * amp, pan)


chords = [
    (38, 57, 60, 65, 76),
    (34, 53, 57, 62, 72),
    (41, 57, 60, 65, 79),
    (36, 55, 62, 64, 74),
]
for bar in range(15):
    f = bar * 60
    c = chords[bar % 4] if bar < 14 else chords[0]
    for j, k in enumerate(c[1:]):
        note(f, k, 0.043, 2.65, (j - 1.5) * 0.48, True)
    note(f, c[0], 0.235, 1.84)
    if 1 < bar < 14:
        note(f + 37.5, c[0] + 12, 0.108, 0.52)
    for j in range(8):
        at = f + 7.5 * j
        if bar < 14 and j in ([0, 5] if bar % 2 else [0, 3, 6]):
            t = time(0.38)
            place(
                at,
                0.33
                * np.sin(2 * np.pi * (48 * t + 2.8 * (1 - np.exp(-42 * t))))
                * (1 - np.exp(-800 * t))
                * np.exp(-14 * t),
            )
        if 2 <= bar < 14 and j % 2:
            air(at, 0.058, 6700, 0.019 if j != 7 else 0.029, (-1) ** bar * 0.35)
        if bar in range(3, 14) and j in (2, 6):
            air(at, 0.115, 1300, 0.046)
        if j in ([0, 3, 5, 7] if 3 <= bar < 13 else [0, 5]):
            m = c[1 + [2, 1, 3, 2, 0, 1, 2, 3][j]] + 12
            note(at, m, 0.078, 0.73, 0.28 * (-1) ** j)
            note(at + 11.25, m, 0.023, 0.51, -0.45)
cursor = 0
for name, a, b, beats in cuts:
    if cursor:
        air(cursor - 10, 0.57, 350 if name in ("kiln", "tock") else 1400, 0.032)
    if name == "loonen":
        for k in range(3):
            note(cursor + 4 + k * 5, 81 + 3 * k, 0.073, 0.4, k * 0.45 - 0.4)
    cursor += beats * 15
assert cursor == 870
for at, pitch in [(870, 50), (876, 69), (882, 76), (885, 77), (885, 86)]:
    note(at, pitch, 0.19 if pitch < 60 else 0.105, 2.45)
air(857, 0.72, 550, 0.04)
mix *= np.minimum(1, np.arange(n, 0, -1)[:, None] / 40000)
mix = 0.85 * np.tanh(1.65 * mix)


def ease(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def signature(f):
    surf = skia.Surface(1920, 1080)
    c = surf.getCanvas()
    c.clear(0xFF07080A)
    w = font.measureText("BlockFrame Labs")
    u = ease((f - 4) / 19)
    x = 960 - (w + 180) * u / 2
    paint = skia.Paint(Color=0xFFF0A44A, AntiAlias=True)
    # Two opposing framing corners lock around an amber square.
    for sign in [-1, 1]:
        c.save()
        c.translate(x + 65, 540)
        c.scale(sign, sign)
        c.rotate(float(90 * (1 - ease(f / 15))))
        d = 66 + 125 * (1 - ease(f / 12))
        c.drawRect(skia.Rect.MakeXYWH(-d, -d, 88, 17), paint)
        c.drawRect(skia.Rect.MakeXYWH(-d, -d, 17, 88), paint)
        c.restore()
    r = 24 * ease((f - 8) / 7)
    c.drawRect(skia.Rect.MakeXYWH(x + 65 - r, 540 - r, r * 2, r * 2), paint)
    c.clipRect(skia.Rect.MakeXYWH(x + 180, 430, 1100, 210))
    c.drawString(
        "BlockFrame Labs",
        x + 180 - w * (1 - u),
        579,
        font,
        skia.Paint(Color=0xFFFAF9F5, AntiAlias=True),
    )
    return (
        surf.makeImageSnapshot()
        .toarray(colorType=skia.ColorType.kBGRA_8888_ColorType)[:, :, :3]
        .copy()
        .tobytes()
    )


cv.setNumThreads(2)
with tempfile.TemporaryDirectory() as tmp:
    wav = Path(tmp) / "score.wav"
    wavfile.write(wav, rate, (mix * 32767).astype("int16"))
    proc = sp.Popen(
        [
            "ffmpeg",
            "-loglevel",
            "error",
            "-y",
            "-f",
            "rawvideo",
            "-pix_fmt",
            "bgr24",
            "-s",
            "1920x1080",
            "-r",
            "30",
            "-i",
            "-",
            "-i",
            str(wav),
            "-c:v",
            "libx264",
            "-threads",
            "6",
            "-crf",
            "15",
            "-preset",
            "veryfast",
            "-pix_fmt",
            "yuv420p",
            "-af",
            "afade=t=in:d=0.06",
            "-c:a",
            "aac",
            "-b:a",
            "256k",
            str(master),
        ],
        stdin=sp.PIPE,
    )
    for name, a, b, beats in cuts:
        cap = cv.VideoCapture(
            str(next(src.glob(name + "*.mp4"))),
            cv.CAP_FFMPEG,
            [cv.CAP_PROP_N_THREADS, 2],
        )
        cap.set(cv.CAP_PROP_POS_FRAMES, a)
        i = a - 1
        for frame in np.linspace(a, b - 1, beats * 15).round():
            while i < frame:
                ok, img = cap.read()
                assert ok
                i += 1
            proc.stdin.write(img.tobytes())
        cap.release()
    for i in range(90):
        if i <= 24:
            still = signature(i)
        proc.stdin.write(still)
    proc.stdin.close()
    assert proc.wait() == 0
for width, crf, peak in [(854, 25, 620), (1280, 23, 1350), (1920, 21, 2800)]:
    sp.run(
        [
            "ffmpeg",
            "-loglevel",
            "error",
            "-y",
            "-i",
            str(master),
            "-vf",
            f"scale={width}:-2:flags=lanczos",
            "-c:v",
            "libx264",
            "-threads",
            "6",
            "-preset",
            "medium",
            "-crf",
            str(crf),
            "-maxrate",
            str(peak) + "k",
            "-bufsize",
            str(peak) + "k",
            "-g",
            "30",
            "-af",
            "afade=t=in:d=0.06",
            "-c:a",
            "aac",
            "-b:a",
            "112k",
            "-movflags",
            "+faststart",
            str(web / f"studio-{width}.mp4"),
        ],
        check=True,
    )
