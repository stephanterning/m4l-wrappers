"""Generate a silent Live test for the production Pre, Post, Delta and meter taps."""
import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from build import freeze
from host.portable_audio import _box, _patch, _wire, gain_stage

# Include increases, decreases and a deliberately wrong report as a positive control.
CASES = [(n, n) for n in (0, 1, 64, 110, 4095, 4096, 4097, 16384, 65536, 262144, 118, 0)] + [(64, 63)]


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
    # Simulate both the processor and expected raw reference independently of
    # the production MSP delays. Leave headroom for Gen's full-buffer wrap.
    sim = _patch("dsp.gen")
    _box(sim, 'samples', 'newobj', 15, 15, text='param samples 0')
    for i in range(4):
        _box(sim, f'in{i}', 'newobj', 15+i*150, 60, text=f'in {i+1}')
        _box(sim, f'delay{i}', 'newobj', 15+i*150, 105, text='delay 524288 @feedback 0 @interp none')
        _box(sim, f'out{i}', 'newobj', 15+i*150, 150, text=f'out {i+1}')
        _wire(sim, f'in{i}', 0, f'delay{i}', 0)
        _wire(sim, 'samples', 0, f'delay{i}', 1)
        _wire(sim, f'delay{i}', 0, f'out{i}', 0)
    _box(patch, 'sim', 'newobj', 150, 220, text='gen~', patcher=sim,
         numinlets=4, numoutlets=4, outlettype=['signal']*4)
    _box(patch, 'length', 'newobj', 380, 185, text='prepend samples')
    _wire(patch, 'ctrl', 2, 'length', 0)
    _wire(patch, 'length', 0, 'sim', 0)
    _box(patch, 'post', 'newobj', 10, 300, text='p postGainAndMeter', patcher=gain_stage(True))
    _wire(patch, 'ctrl', 1, 'post', 5)
    _wire(patch, 'pre', 2, 'post', 4)
    _wire(patch, 'post', 2, 'ctrl', 0)
    for ch in range(2):
        raw = f'tone{ch}amp'
        _wire(patch, raw, 0, 'post', ch)
        _wire(patch, 'pre', ch, 'sim', ch)
        _wire(patch, raw, 0, 'sim', ch+2)
        _wire(patch, 'sim', ch, 'post', ch+2)
        err = 'error'+str(ch)
        _box(patch, err, 'newobj', 300*ch, 350, text='-~')
        _wire(patch, 'post', ch, err, 0)
        _wire(patch, 'sim', ch+2, err, 1)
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
            if result['delay'] != result['reported']:
                assert min(result['delta']) > 1e-5 and min(result['error']) > 1e-5, result
                continue
            assert max(result['delta']) < 1e-10, result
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
