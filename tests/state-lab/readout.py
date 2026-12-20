"""Read-only inspection of lab sets and instrument logs. Never outputs plug-in state."""
import argparse
import gzip
import json
import xml.etree.ElementTree as ET
from hashlib import sha256
from pathlib import Path


def digest(obj):
    return sha256(json.dumps(obj, sort_keys=True).encode()).hexdigest()[:12]


def inspect_set(path):
    print(path.name)
    with gzip.open(path) as f:
        tree = ET.parse(f)
    for d in tree.iter('MxDeviceAudioEffect'):
        ref = d.find('.//MxPatchRef/FileRef/Path')
        if ref is None or not Path(ref.get('Value')).name.startswith('Lab '):
            continue
        blob = d.find('.//MxDBlob/Blob')
        name = Path(ref.get('Value')).stem
        info = 'no blob'
        if blob is not None and blob.text:
            data = bytes.fromhex(blob.text).rstrip(b'\0')
            obj = json.loads(data)
            host = obj.get('Lab host') or [{}]
            bank = host[0].get('snapshot', {}).get('blob')
            info = f'{len(data)} B {list(obj)} bank={digest(bank) if bank else "empty"}'
        params = {p.find('Name').get('Value'): p.find('Timeable/Manual').get('Value')
                  for p in d.iter('MxDFloatParameter')}
        print(d.get('Id'), name, info, params)


def inspect_log(path, detail):
    for line in path.read_text().splitlines():
        ts, name, key, event, data = json.loads(line)
        if isinstance(data, dict):
            v = data['values']
            main = v.get('Effect', v.get('Dry Wet'))
            level = v.get('Output Gain', v.get('Output'))
            data = (f'{len(v)} {digest(v)} {main} {level} latency={data.get("latency")} '
                    f'peak={data["peak"]:.5f} dial={data["before"]}->{data["after"]}')
        elif event in ('report', 'peak') and not detail:
            continue
        print(ts, name, key, event, data)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('paths', nargs='+', type=Path)
    parser.add_argument('--detail', action='store_true')
    args = parser.parse_args()
    for path in args.paths:
        if path.suffix == '.als':
            inspect_set(path)
        else:
            inspect_log(path, args.detail)
