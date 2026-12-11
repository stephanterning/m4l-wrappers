"""Compare impulse onsets in Live's individual-track export against the dry track.

Live names duplicated tracks "Audio", "Audio-1", "Audio-2" and so on. Pass the dry
file first and then one label=file pair per test track.
"""
import argparse
from collections import Counter
from pathlib import Path
import struct


def levels(path):
    data = Path(path).read_bytes()
    i, channels = 12, None
    while i < len(data):
        chunk, size = data[i:i + 4], struct.unpack("<I", data[i + 4:i + 8])[0]
        if chunk == b"fmt ":
            tag, channels, _, _, _, bits = struct.unpack("<HHIIHH", data[i + 8:i + 24])
            if tag != 3 or bits != 32:
                raise SystemExit(f"{path}: export as 32-bit float WAV")
        if chunk == b"data":
            samples = struct.unpack(f"<{size // 4}f", data[i + 8:i + 8 + size])
            return [max(abs(v) for v in samples[k:k + channels]) for k in range(0, len(samples), channels)]
        i += 8 + size + (size & 1)
    raise SystemExit(f"{path}: no audio data")


def onsets(signal, threshold=0.01, quiet=1000):
    found, still = [], quiet
    for n, level in enumerate(signal):
        if level >= threshold and still >= quiet:
            found.append(n)
        still = still + 1 if level < 0.001 else 0
    return found


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("dry", type=Path)
    parser.add_argument("tests", nargs="+", metavar="label=file")
    args = parser.parse_args()
    dry = onsets(levels(args.dry))
    print(f"dry: {len(dry)} impulses")
    for test in args.tests:
        label, path = test.split("=", 1)
        found = onsets(levels(path))
        offsets = Counter(t - min(dry, key=lambda d: abs(d - t)) for t in found)
        print(f"{label}: {len(found)} impulses, offset from dry in samples: {dict(offsets.most_common())}")
