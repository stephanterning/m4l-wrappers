"""Generate a silent Live test for the production Pre, Post, Delta and meter taps."""
import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from build import freeze
from host.portable_audio import _box, _wire, gain_stage

# (actual delay, reported latency). Isolate the clamp before testing a real one-sample mismatch.
CASES = [(0, 0), (1, 1), (64, 64), (110, 110), (4095, 4095), (4095, 4096), (4096, 4096)]


def build(folder):
    folder.mkdir(exist_ok=True, parents=True)
    log = folder / 'alignment.jsonl'
    log.touch()
    patch = json.loads((ROOT / 'shared/wrapper.maxpat').read_text())['patcher']
    patch.update(boxes=[], lines=[], parameters={}, dependency_cache=[], devicewidth=190,
                 rect=[0, 0, 190, 169], openrect=[0, 0, 190, 169], digest='Silent alignment probe')
    code = f'const fileName = {json.dumps(str(log))};\nconst cases = {json.dumps(CASES)};\n'
    code += Path(__file__).with_suffix('.js').read_text()
    _box(patch, 'ctrl', 'v8.codebox', 10, 450, numinlets=1, numoutlets=3, code=code)
    _box(patch, 'start', 'button', 10, 10, presentation=1, presentation_rect=[8, 52, 34, 34])
    _wire(patch, 'start', 0, 'ctrl', 0)
    _box(patch, 'in', 'newobj', 180, 10, text='plugin~')
    _box(patch, 'mute', 'newobj', 610, 520, text='*~ 0.')
    _box(patch, 'out', 'newobj', 610, 560, text='plugout~')
    _box(patch, 'display', 'comment', 400, 10, presentation=1, presentation_rect=[5, 5, 180, 40],
         varname='display', text='Press to check alignment')
    for ch in range(2):
        _wire(patch, 'mute', 0, 'out', ch)
        name = f'tone{ch}'
        _box(patch, name, 'newobj', 150*ch, 50, text=f'cycle~ {997 + ch*234}')
        _box(patch, name+'amp', 'newobj', 150*ch, 80, text='*~ 0.05')
        _wire(patch, name, 0, name+'amp', 0)
    _box(patch, 'pre', 'newobj', 10, 130, text='p preGain', patcher=gain_stage())
    _wire(patch, 'ctrl', 0, 'pre', 2)
    for ch in range(2):
        _wire(patch, f'tone{ch}amp', 0, 'pre', ch)
    # Use an independent MSP delay on the two audio channels as the plug-in.
    _box(patch, 'post', 'newobj', 10, 300, text='p postGainAndMeter', patcher=gain_stage(True))
    _wire(patch, 'ctrl', 1, 'post', 7)
    _wire(patch, 'pre', 2, 'post', 6)
    _wire(patch, 'post', 2, 'ctrl', 0)
    for ch in range(2):
        raw = f'tone{ch}amp'
        _wire(patch, raw, 0, 'post', ch)
        _wire(patch, 'pre', ch, 'post', 4+ch)
        for label, src, index in [('wet', 'pre', ch), ('ref', raw, 0)]:
            obj = label+str(ch)
            _box(patch, obj, 'newobj', 300*ch + (label=='ref')*150, 210, text='delay~ 8192 0')
            _wire(patch, src, index, obj, 0)
            _wire(patch, 'ctrl', 2, obj, 1)
        _wire(patch, 'wet'+str(ch), 0, 'post', ch+2)
        err = 'error'+str(ch)
        _box(patch, err, 'newobj', 300*ch, 350, text='-~')
        _wire(patch, 'post', ch, err, 0)
        _wire(patch, 'ref'+str(ch), 0, err, 1)
        _wire(patch, err, 0, 'mute', 0)
        for kind, src, port in [('error', err, 0), ('peak', 'post', ch), ('input', 'pre', ch)]:
            ident = kind+'Peak'+str(ch)
            _box(patch, ident, 'newobj', 300*ch, 380, text='peakamp~ 50')
            _box(patch, ident+'msg', 'newobj', 300*ch, 410, text=f'prepend sample {kind} {ch}')
            _wire(patch, src, port, ident, 0)
            _wire(patch, ident, 0, ident+'msg', 0)
            _wire(patch, ident+'msg', 0, 'ctrl', 0)
    freeze(patch, folder / 'Lab Alignment.amxd', [])


def verify(folder):
    lines = (folder / 'alignment.jsonl').read_text().splitlines()
    start = max(i for i, line in enumerate(lines) if line == '"start"')
    runs = [json.loads(line) for line in lines[start+1:]]
    assert [(r['delay'], r.get('reported')) for r in runs] == CASES + [('dry', None)], 'Incomplete run'
    for result in runs:
        assert result['count'] > 0, result
        assert all(abs(v - 0.05 * 10**1.2) < 1e-4 for v in result['input']), result
        if result['delay'] != 'dry':
            assert min(result['deltaCount']) >= 2, result
            if result['delay'] == 4096:
                # The one-sample mismatch is intentional with the 4095 clamp.
                assert min(result['delta']) > 0, result
            else:
                assert max(result['delta']) < 1e-10, result
        if result['delay'] == 4096:
            # One ramp step at worst, assuming at least 44.1 kHz (221 samples in 5 ms).
            limit = 0.05 * (10**(48/20) - 1) / 221
            assert all(0 < v <= limit + 1e-10 for v in result['error']), result
            assert all(0.05 - 1e-5 <= v <= 0.05 + limit + 1e-10 for v in result['peak']), result
            continue
        assert max(result['error']) < 1e-10, result
        assert all(abs(v - 0.05) < 1e-5 for v in result['peak']), result
        if result['delay'] != 'dry':
            assert max(map(abs, result['meter'])) < 1e-9, result
    print('Stereo compensation, Delta Listen, meter alignment and unity dry passed')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path)
    parser.add_argument('--verify', action='store_true')
    args = parser.parse_args()
    (verify if args.verify else build)(args.folder.resolve())
