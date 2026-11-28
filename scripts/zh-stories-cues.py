#!/usr/bin/env python3
"""Tạo mốc TỰ LẬT TRANG cho "Truyện tiếng Trung cho con".

Với mỗi truyện có giọng kể (public/stories-zh/<id>/audio.mp3):
  1. OCR chữ Hán trên từng trang (Apple Vision, scripts/ocr-hanzi.swift).
  2. Whisper (mlx, word timestamps) nghe giọng kể → thời điểm từng chữ.
  3. Dóng chuỗi chữ OCR với chuỗi chữ Whisper (difflib) → trang p bắt đầu ở giây nào.
Kết quả: app/chinese/story/stories.cues.json  { id: { plain: [t0,t1,...], py: [...] } }

Chạy bằng Python có mlx_whisper:
  /Library/Frameworks/Python.framework/Versions/3.11/bin/python3 scripts/zh-stories-cues.py [id ...] [--force]
"""
import difflib
import json
import os
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = os.path.join(ROOT, "public", "stories-zh")
OUT = os.path.join(ROOT, "app", "chinese", "story", "stories.cues.json")
MODEL = "mlx-community/whisper-large-v3-turbo"
LEAD = 0.25  # lật sớm một chút trước khi giọng đọc sang trang mới


def is_han(c):
    return "一" <= c <= "鿿"


def ocr_pages(binpath, files):
    out = subprocess.run([binpath, *files], check=True, capture_output=True, text=True).stdout
    lines = out.rstrip("\n").split("\n")
    return [(ln.split("\t", 1) + [""])[1] for ln in lines]


def transcribe(audio):
    import mlx_whisper

    r = mlx_whisper.transcribe(
        audio, path_or_hf_repo=MODEL, language="zh", word_timestamps=True,
        initial_prompt="以下是普通话的句子。",
    )
    chars, times = [], []
    for seg in r["segments"]:
        for w in seg.get("words", []):
            hs = [c for c in w["word"] if is_han(c)]
            if not hs:
                continue
            # Một "word" có thể gồm nhiều chữ → chia đều thời lượng của nó.
            st, en = float(w["start"]), float(w["end"])
            for i, c in enumerate(hs):
                chars.append(c)
                times.append(st + (en - st) * i / len(hs))
    return "".join(chars), times


def cues_for(page_texts, tr_text, tr_times, dur):
    """Thời điểm bắt đầu của từng trang (giây)."""
    n = len(page_texts)
    starts, ocr = [], ""
    for t in page_texts:
        starts.append(len(ocr))
        ocr += t
    sm = difflib.SequenceMatcher(None, ocr, tr_text, autojunk=False)
    o2t = {}
    for a, b, size in sm.get_matching_blocks():
        for k in range(size):
            o2t[a + k] = b + k

    cues = [0.0] * n
    total = max(1, len(ocr))
    for p in range(1, n):
        s, e = starts[p], starts[p + 1] if p + 1 < n else len(ocr)
        hit = next((o2t[i] for i in range(s, e) if i in o2t), None)
        if hit is not None:
            t = tr_times[hit] - LEAD
        else:  # trang không dóng được (ít chữ / OCR hỏng) → nội suy theo tỉ lệ chữ
            t = dur * s / total
        cues[p] = round(max(t, cues[p - 1] + 1.0), 2)
    # Bảo đảm tăng dần và không vượt thời lượng.
    for p in range(n - 1, 0, -1):
        cues[p] = min(cues[p], dur - 0.5 * (n - p))
    return cues


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    force = "--force" in sys.argv
    data = json.load(open(OUT)) if os.path.exists(OUT) else {}
    # Chỉ xử lý truyện đã nhập XONG (có trong manifest của script import).
    ready = json.load(open(os.path.join(ROOT, "app", "chinese", "story", "stories.generated.json")))

    tmp = tempfile.mkdtemp()
    binpath = os.path.join(tmp, "ocr-hanzi")
    subprocess.run(["swiftc", "-O", os.path.join(ROOT, "scripts", "ocr-hanzi.swift"), "-o", binpath], check=True)

    for sid in sorted(os.listdir(PUB)):
        d = os.path.join(PUB, sid)
        audio = os.path.join(d, "audio.mp3")
        if sid not in ready or not os.path.exists(audio) or (args and sid not in args) or (sid in data and not force):
            continue
        variants = [v for v in ("plain", "py") if os.path.isdir(os.path.join(d, v))]
        if not variants:
            continue
        print("→", sid, flush=True)
        dur = float(subprocess.run(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", audio],
            check=True, capture_output=True, text=True).stdout)
        tr_text, tr_times = transcribe(audio)
        entry = {}
        for v in variants:
            files = sorted(os.path.join(d, v, f) for f in os.listdir(os.path.join(d, v)) if f.endswith(".webp"))
            entry[v] = cues_for(ocr_pages(binpath, files), tr_text, tr_times, dur)
        # Bản pinyin OCR kém hơn (chữ nhỏ xen pinyin): cùng số trang thì dùng mốc bản thường.
        if "plain" in entry and "py" in entry and len(entry["plain"]) == len(entry["py"]):
            entry["py"] = entry["plain"]
        data[sid] = entry
        with open(OUT, "w") as fh:
            json.dump(data, fh, ensure_ascii=False, indent=1)
        print("  ", {k: v for k, v in entry.items()}, flush=True)
    print("Xong:", len(data), "truyện có mốc lật trang")


if __name__ == "__main__":
    main()
