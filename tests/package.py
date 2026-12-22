"""Verify frozen Max-host devices and their portable embedded DSP."""
import argparse
from copy import deepcopy
import hashlib
import json
from pathlib import Path
import re
import struct
import sys

ROOT = Path(__file__).resolve().parents[1]


def verify_versions(folder):
    sys.path.insert(0, str(ROOT))
    from build import VERSION_OVERRIDES, WRAPPER_VERSION
    for path in sorted((ROOT / "devices").glob("*/device.json")):
        config = json.loads(path.read_text(encoding="utf-8"))
        name = config["name"]
        expected = VERSION_OVERRIDES.get(path.parent.name, WRAPPER_VERSION)
        files = directory((folder / (name + ".amxd")).read_bytes())
        panel = files[config["panel"]][1].decode("utf-8")
        labels = re.findall(r'"v(\d+\.\d+(?:-[\w.]+)?)"', panel)
        assert labels == [expected], (name, labels, expected)
        print(name, "verified panel version", expected)


def chunks(data):
    offset = 0
    while offset < len(data):
        tag, length = struct.unpack_from(">4sI", data, offset)
        assert 8 <= length <= len(data) - offset, "Invalid Max chunk length"
        yield tag, data[offset + 8:offset + length]
        offset += length


def directory(data):
    assert data[:4] == b"ampf" and data[24:28] == b"ptch"
    archive = data[32:]
    assert struct.unpack_from("<I", data, 28)[0] == len(archive)
    magic, header_size, _, index = struct.unpack_from(">4sIII", archive)
    assert magic == b"mx@c" and header_size == 16 and index < len(archive)
    [(tag, listing)] = chunks(archive[index:])
    assert tag == b"dlst"
    entries = {}
    for tag, entry in chunks(listing):
        assert tag == b"dire"
        fields = dict(chunks(entry))
        name = fields[b"fnam"].rstrip(b"\0").decode("utf-8")
        offset = int.from_bytes(fields[b"of32"], "big")
        size = int.from_bytes(fields[b"sz32"], "big")
        assert name not in entries and header_size <= offset <= offset + size <= index
        entries[name] = (fields[b"type"], archive[offset:offset+size])
    return entries


def compatibility_signature(patch):
    # Captured from verified b6 archives, normalized to v1.4 minus the retired bank. Covers automation identities,
    # parameter metadata, initial values, preset storage and Live parameter banks.
    parameters = [row["box"] for row in patch["boxes"]
                  if "valueof" in row["box"].get("saved_attribute_attributes", {})]
    data = json.dumps([patch["parameters"], parameters], sort_keys=True).encode()
    return hashlib.sha256(data).hexdigest()


def check_embedded_graph(patch):
    boxes = {row["box"]["id"]: row["box"] for row in patch["boxes"]}
    assert len(boxes) == len(patch["boxes"])
    for row in patch["lines"]:
        edge = row["patchline"]
        for side, ports in (("source", "numoutlets"), ("destination", "numinlets")):
            name, port = edge[side]
            box = boxes[name]
            assert port >= 0 and (ports not in box or port < box[ports]), (side, name, port)
    for box in boxes.values():
        if box.get("text") == "gen~":
            assert box["patcher"]["classnamespace"] == "dsp.gen"
            assert any(child["box"].get("code") for child in box["patcher"]["boxes"])
        if "patcher" in box:
            check_embedded_graph(box["patcher"])


def verify(candidate, expected):
    files = directory(candidate.read_bytes())
    after = json.loads(files[candidate.name][1].rstrip(b"\0"))["patcher"]
    # Check v2 additions first, then verify the remaining control contract against
    # the normalized parameter fixtures.
    prior = deepcopy(after)
    product = candidate.name.split(" Wrapper V2.")[0]
    old_product_name = "Oxford" if product == "Oxford Inflator" else product
    old_hints = {
        "preDrive": f"Gain before {old_product_name}",
        "postOutput": f"Gain after {old_product_name}",
        "driveLink": "Offset Drive changes with the opposite change to Output.",
        "input": "Input Gain", "amount": "Effect", "curve": "Curve", "output": "Output Gain",
        "effectIn": "Effect In", "split": "Band Split", "clip": "Clip 0 dB",
    }
    presentation_shifts = {
        "preDrive": 6.5, "postOutput": 19.5,
        "input": 13, "amount": 13, "curve": 13, "output": 13,
        "effectIn": 13, "split": 13, "clip": 13,
    }
    # Button bounds in panel coordinates, before its 136 px offset in the device.
    decap_choices = {
        "param0": (152, 131, 202, 30), "param2": (116, 27, 28, 28),
        "param7": (418, 42, 30, 19), "param8": (127, 93, 30, 19), "param9": (349, 93, 30, 19),
    }
    for row in list(prior["boxes"]):
        box = row["box"]
        name = box.get("varname")
        if product == "Oxford Inflator" and name in ("input", "amount", "curve", "output", "effectIn", "split", "clip"):
            # Only the historical fixture uses the old name for the shared painter.
            assert box["jspainterfile"] == "wrapper-transparent.js"
            box["jspainterfile"] = "oxford-transparent.js"
        # Info View metadata is separate from the historical parameter identity.
        box.pop("annotation", None)
        box.pop("annotation_name", None)
        if name in old_hints:
            box["hint"] = old_hints[name]
        if name in presentation_shifts and "presentation_rect" in box:
            box["presentation_rect"][0] -= presentation_shifts[name]
        decap_dial = "Decapitator" in candidate.name and name in ("param1", "param3", "param4", "param5", "param6", "param10")
        spectre_dial = ("Spectre" in candidate.name and name and name.startswith("param") and
                        name[5:].isdigit() and int(name[5:]) <= 32 and int(name[5:]) % 6 < 3)
        if decap_dial or spectre_dial:
            assert next(i for i, r in enumerate(after["boxes"]) if r["box"]["id"] == box["id"]) < next(
                i for i, r in enumerate(after["boxes"]) if r["box"].get("varname") == "face"
            )
            # Restore the original box ordering before comparing the historical signature.
            prior["boxes"].remove(row)
            destination = next(edge["patchline"]["destination"][0] for edge in prior["lines"]
                               if edge["patchline"]["source"] == [box["id"], 0])
            at = next(i for i, r in enumerate(prior["boxes"]) if r["box"]["id"] == destination)
            prior["boxes"].insert(at, row)
            if spectre_dial:
                assert box.pop("hidden") == 1
            # Max fixes a transparent live.dial at 28 px high. A relative slider
            # preserves the complete drag area and the original Live parameter.
            assert box["maxclass"] == "live.slider" and box["parameter_enable"] == 1
            assert box.pop("relative") == 1
            assert box.pop("showname") == box.pop("shownumber") == 0
            box["maxclass"] = "live.numbox"
            assert box.pop("presentation") == 1
            assert box.pop("jspainterfile") in files
            x, y, width, height = box.pop("presentation_rect")
            left, right = (136, 746) if spectre_dial else (136, 642)
            assert left <= x < x + width <= right and 0 <= y < y + height <= 169
        if product == "Decapitator" and name in decap_choices:
            x, y, w, h = decap_choices[name]
            assert box.pop("presentation_rect") == [136 + x, y, w, h]
            assert box.pop("presentation") == box["parameter_enable"] == 1
            assert box.pop("jspainterfile") == "wrapper-transparent.js"
            if name == "param0":
                assert box["maxclass"] == "live.tab" and box["numoutlets"] == 3
                assert box.pop("mode") == box.pop("multiline") == 0
                assert box.pop("spacing_x") == 13
            else:
                assert box["maxclass"] == "live.toggle" and box["outlettype"] == ["int"]
            # Compare the original enum, names and parameter IDs to the menu fixture.
            box.update(maxclass="live.menu", numoutlets=3, outlettype=["int", "", "float"],
                       items=box["saved_attribute_attributes"]["valueof"]["parameter_enum"])
        if product == "Spectre" and name and name.startswith("param") and name[5:].isdigit():
            index = int(name[5:])
            if (index < 30 and index % 6 >= 3) or index in (34, 35, 36):
                assert box.pop("presentation") == box.pop("hidden") == box["parameter_enable"] == 1
                assert box.pop("jspainterfile") == "wrapper-transparent.js"
                rect = box.pop("presentation_rect")
                if index == 35 or (index < 30 and index % 6 == 3):
                    assert box["maxclass"] == "live.toggle" and box["outlettype"] == ["int"]
                    assert rect == ([667, 29, 72, 18] if index == 35 else [708, 29, 32, 18])
                    box.update(maxclass="live.menu", numoutlets=3, outlettype=["int", "", "float"])
                else:
                    assert box["maxclass"] == "live.menu"
                    assert box.pop("fontsize") == 12  # 19 px menu height in Max
                    assert rect == ([570, 137, 95, 19] if index % 6 == 4 else [669, 137, 70, 19])
        if name in ("spectreView","oxfordView","decapView"):
            attr = box["saved_attribute_attributes"]["valueof"]
            assert product == {"spectreView":"Spectre","oxfordView":"Oxford Inflator","decapView":"Decapitator"}[name]
            assert not box["saved_object_attributes"]["parameter_mappable"]
            # The view is stored with the Set but stays out of Undo.
            assert attr["parameter_invisible"] == 3 and attr["parameter_visible_undoable"] == 0
            assert attr["parameter_initial"] == box["restore"] == [0]
            prior["boxes"].remove(row)
            del prior["parameters"][box["id"]]
        if name == "trimOrigin":
            source = box["saved_attribute_attributes"]["valueof"]
            assert source["parameter_type"] == 0 and source["parameter_invisible"] == 3 and not source["parameter_visible_undoable"]
            prior["boxes"].remove(row)
            del prior["parameters"][box["id"]]
        if name in ("match0", "match1", "match2"):
            attr = box["saved_attribute_attributes"]["valueof"]
            # Toggle mode, like the panel's other mappable buttons. Every change triggers a match.
            assert box["maxclass"] == "live.text" and box["mode"] == 1 and box["parameter_enable"] == 1
            assert attr["parameter_longname"] == "Gain Match " + ("LUFS", "RMS", "Peak")[int(name[-1])]
            # Live maps only automatable parameters, so the Visible modes would hide them from MIDI and Macros.
            assert attr.get("parameter_invisible", 0) == 0
            assert box.get("parameter_mappable", 1)
            prior["boxes"].remove(row)
            del prior["parameters"][box["id"]]
        if name == "deltaListen":
            attr = box["saved_attribute_attributes"]["valueof"]
            assert box["maxclass"] == "live.text" and box["mode"] == 1
            assert box["text"] == box["texton"] == "Δ"
            assert attr["parameter_initial"] == [0]
            assert attr.get("parameter_invisible", 0) == 0 and box["parameter_enable"] == 1
            assert attr["parameter_order"] == prior["parameters"][box["id"]][2] == 1
            assert attr["parameter_enum"] == ["Off", "On"]
            assert [box["automation"], box["automationon"]] == attr["parameter_enum"]
            prior["boxes"].remove(row)
            del prior["parameters"][box["id"]]
        if name == "maxPlugin":
            private = box["saved_attribute_attributes"].pop("valueof")
            assert private["parameter_type"] == 3 and private["parameter_invisible"] == 2
        if name == "driveLink":
            new_label = "Compensate output"
            attr = box["saved_attribute_attributes"]["valueof"]
            assert attr["parameter_longname"] == "Drive Link"
            assert box["text"] == box["texton"] == ""
            assert attr["parameter_shortname"] == new_label
            assert prior["parameters"][box["id"]][:2] == ["Drive Link", new_label]
            # Only these known panel and parameter changes differ from the v1.4 fixture.
            attr.update(parameter_longname="Drive Link", parameter_shortname="Link")
            box.update(text="Link", texton="Link", fontsize=10.0, presentation_rect=[71.0,126.0,40.0,14.0])
            prior["parameters"][box["id"]][:2] = ["Drive Link", "Link"]
        if "Oxford" in candidate.name and name in ("effectIn", "split", "clip"):
            assert box["maxclass"] == "live.toggle" and box["outlettype"] == ["int"]
            box.update(maxclass="live.text", numoutlets=2, outlettype=["", ""], text=box["hint"], texton=box["hint"])
        if name == "driveLink" or ("Oxford" in candidate.name and name in ("effectIn","split","clip")):
            attr = box["saved_attribute_attributes"]["valueof"]
            assert attr["parameter_enum"] == ["Off", "On"]
            attr["parameter_enum"] = ["val1", "val2"]
    if "Decapitator" in candidate.name:
        assert "trimOrigin" in after["parameters"]
    assert compatibility_signature(prior) == expected, "Unexpected change to the Live parameter contract"
    verify_shared(candidate, files, after)


def verify_direct(candidate, device, view, count, hidden=()):
    files = directory(candidate.read_bytes())
    patch = json.loads(files[candidate.name][1].rstrip(b"\0"))["patcher"]
    controls = {r["box"].get("varname"): r["box"] for r in patch["boxes"]}
    order = [r["box"].get("varname") for r in patch["boxes"]]
    definitions = json.loads((ROOT / "devices" / device / "parameters.json").read_text())
    assert len(definitions) == count
    if device == "hg2":
        assert definitions[0]["vst"] == "Power"
    assert not controls[view]["saved_attribute_attributes"]["valueof"]["parameter_visible_undoable"]
    for i, p in enumerate(definitions):
        key = f"param{i}"
        b = controls[key]
        assert bool(b.get("presentation")) == (i not in hidden)
        assert order.index(key) < order.index("face")
        assert controls[key + "ctl"]["text"] == f"prepend control {i}"
        attr = b["saved_attribute_attributes"]["valueof"]
        assert attr["parameter_longname"] == attr["parameter_shortname"] == p["name"]
        assert attr["parameter_initial"] == [p["initial"]]
        if device == "studer" and 7 <= i <= 12:
            assert attr["parameter_invisible"] == 4  # Visible (Not Stored)
            assert attr["parameter_visible_undoable"] == 0 and b["parameter_mappable"] == 0
        else:
            assert attr.get("parameter_invisible", 0) == 0
            assert b.get("parameter_mappable", 1)
        if "choices" in p:
            assert attr["parameter_enum"] == p["choices"]
        else:
            assert attr["parameter_unitstyle"] == p.get("unit", 0)
        assert (attr["parameter_mmin"], attr["parameter_mmax"]) == (p["low"], p["high"])
    verify_shared(candidate, files, patch)


def verify_shared(candidate, files, after):
    boxes = {r["box"]["id"]: r["box"] for r in after["boxes"]}
    names = {b.get("varname"): b["id"] for b in boxes.values()}
    assert not any(box.get("hint") for box in boxes.values())
    for box in boxes.values():
        if box.get("presentation") and not box.get("ignoreclick"):
            assert box.get("annotation_name") and box.get("annotation"), box["id"]
    help_titles = {
        "preDrive": "Pre Gain", "postOutput": "Post Gain", "driveLink": "Compensate output",
        "compensateOutputLabel": "Compensate output", "compensationReadout": "Output compensation",
        "compensationLabel": "Output compensation", "inputMeter": "Input meter", "outputMeter": "Output meter",
    }
    for name, title in help_titles.items():
        control = boxes[names[name]]
        assert control["annotation_name"] == title and control["annotation"], name
    edges = {(tuple(l["patchline"]["source"]),tuple(l["patchline"]["destination"])) for l in after["lines"]}
    assert all(a in boxes and b in boxes for (a,_),(b,_) in edges)
    assert boxes["audioStatus"]["text"] == "dspstate~"
    assert boxes["enabled"]["text"] == "sel 1"
    assert boxes[names["init"]]["text"] == "live.thisdevice"
    assert boxes["latencyRefresh"]["text"] == "refreshLatency"
    assert {
        ((names["in"], 0), ("audioStatus", 0)),
        (("audioStatus", 1), ("latencyRefresh", 0)),
        ((names["init"], 1), ("enabled", 0)),
        (("enabled", 0), ("latencyRefresh", 0)),
        (("latencyRefresh", 0), ("maxHostControl", 0)),
    } <= edges
    configs = (json.loads(path.read_text()) for path in (ROOT / "devices").glob("*/device.json"))
    product = next(c["product"] for c in configs if c["name"] + ".amxd" == candidate.name)
    if product.get("autoGain"):
        assert {
            (("audioSignal", 0), ("audioEdge", 0)),
            (("audioEdge", 0), ("audioFlowing", 0)),
            (("audioFlowing", 0), ("maxHostControl", 0)),
        } <= edges
        assert (boxes["audioSignal"]["text"], boxes["audioEdge"]["text"], boxes["audioFlowing"]["text"]) == ("sig~ 1", "edge~", "audioFlowing")
    else:
        assert not {"audioSignal", "audioEdge", "audioFlowing"}.intersection(boxes)
    pre_rect = boxes[names["preDrive"]]["presentation_rect"]
    post_rect = boxes[names["postOutput"]]["presentation_rect"]
    toggle = boxes[names["driveLink"]]
    left_title = boxes[names["compensateOutputLabel"]]
    right_title = boxes[names["compensationLabel"]]
    value = boxes[names["compensationReadout"]]
    for control, title, dial in ((toggle, left_title, pre_rect), (value, right_title, post_rect)):
        x, y, width, height = control["presentation_rect"]
        tx, ty, tw, th = title["presentation_rect"]
        assert x + width / 2 == tx + tw / 2 == dial[0] + dial[2] / 2
        assert dial[1] + dial[3] <= y < y + height <= ty
        assert 6 <= after["openrect"][3] - (ty + th) <= 12
        assert control["annotation"] == title["annotation"]
    assert left_title["presentation_rect"][1] == right_title["presentation_rect"][1]
    for title, text, dial in ((left_title, "Compensate", pre_rect), (right_title, "Compensation", post_rect),
                              (value, "0.0 dB", post_rect)):
        assert title["maxclass"] == "comment" and title["text"] == text
        assert title["bgcolor"][3] == 0 and title["textjustification"] == 1
        x, _, width, _ = title["presentation_rect"]
        assert x + width / 2 == dial[0] + dial[2] / 2
    assert right_title["textcolor"][3] == value["textcolor"][3] == 0.55
    meter_x, _, meter_width, _ = boxes[names["outputMeter"]]["presentation_rect"]
    assert boxes["deltaListen"]["presentation_rect"] == [meter_x + meter_width - 28, 9, 23, 15]
    # The clickable Gain Match buttons must cover the buttons that meter-ui.js draws.
    for row in range(3):
        expected = [meter_x + meter_width - 59, 43 + 42 * row, 54, 20]
        assert boxes[names[f"match{row}"]]["presentation_rect"] == expected
    # Live's map modes ignore the background layer, so a parameter listed after the meter cannot be selected there.
    order = [r["box"]["id"] for r in after["boxes"]]
    meter_index = order.index(names["outputMeter"])
    assert all(order.index(names[n]) < meter_index for n in ("deltaListen", "match0", "match1", "match2"))
    overlay = boxes[names["warningOverlay"]]
    assert overlay["patching_rect"][2:] == overlay["presentation_rect"][2:]
    # The Visible parameter mode needs Live 12.4. The v8 objects need Max 9.
    assert (after["minimum_live_version"], after["minimum_max_version"]) == ("12.4", "9.1.4")
    assert after["platform_compatibility"] == 0
    host = boxes["maxPlugin"]
    assert host["text"].startswith("vst~ 2 2 @prefer VST3") and "@parameter_enable 1" in host["text"]
    host_param = host["saved_attribute_attributes"]["valueof"]
    assert (host_param["parameter_type"], host_param["parameter_invisible"]) == (3, 2)  # Hidden Blob
    assert "bankState" not in names and "ox-bankState" not in after["parameters"]
    assert overlay["numoutlets"] == 0
    assert "Retry" not in files[overlay["filename"]][1].decode()
    assert "reopen this Live Set" in boxes[names["ctrl"]]["code"]
    for stage in ("driveRamp", "wrapperOutput"):
        check_embedded_graph(boxes[stage]["patcher"])
    assert (("maxHostControl", 2), ("driveRamp", 2)) in edges
    output_control = boxes["wrapperOutput"]["numinlets"] - 1
    assert (("maxHostControl", 3), ("wrapperOutput", output_control)) in edges
    assert output_control == 5
    assert (("driveRamp", 2), ("wrapperOutput", 4)) in edges
    post = boxes["wrapperOutput"]["patcher"]
    stages = {r["box"]["id"]: r["box"] for r in post["boxes"]}
    wires = {(tuple(l["patchline"]["source"]), tuple(l["patchline"]["destination"])) for l in post["lines"]}
    # Only the two raw inputs, the VST output and the gain factor cross this boundary.
    assert not any(src[0] == "driveRamp" and src[1] < 2 and dst[0] == "wrapperOutput" for src, dst in edges)
    assert stages["samples"]["text"] == "t i i"
    assert stages["reserve"]["text"] == "prepend maxsize"
    assert {
        (("deltaCommands", 1), ("samples", 0)), (("samples", 1), ("largest", 0)),
        (("largest", 0), ("grow", 0)), (("grow", 0), ("reserve", 0)),
        (("aligned2", 0), ("portableMeter", 4)),
    } <= wires
    for ch, source in enumerate((0, 1, 4)):
        tap = f"aligned{ch}"
        assert stages[tap]["text"].startswith("delay~ ")
        assert {
            ((f"input{source}", 0), (tap, 0)), (("samples", 0), (tap, 1)),
            (("reserve", 0), (tap, 0)), ((tap, 0), ("trim", 4+ch)),
        } <= wires
    for ch in range(2):
        assert ((f"aligned{ch}", 0), ("portableMeter", ch)) in wires
        assert (("trim", ch), ("portableMeter", ch+2)) in wires
        assert ((f"input{ch}", 0), ("trim", ch)) in wires
        assert ((f"input{ch+2}", 0), ("trim", ch+2)) in wires
    assert (("deltaListen", 0), ("deltaListenCtl", 0)) in edges
    assert (("deltaListenCtl", 0), (names["ctrl"], 0)) in edges
    assert (("wrapperOutput", 2), (names["ctrl"], 0)) in edges
    for ch in (0,1):
        for edge in [((names["in"],ch),("wrapperOutput",ch)), ((names["in"],ch),("driveRamp",ch)),
                     (("driveRamp",ch),("maxPlugin",ch)), (("maxPlugin",ch),("wrapperOutput",ch+2)),
                     (("wrapperOutput",ch),(names["out"],ch))]:
            assert edge in edges, edge
    allowed = {b"JSON", b"TEXT", b"PNG "}
    assert {kind for kind, _ in files.values()} <= allowed
    assert b"m4lwrappergainstage~" not in files[candidate.name][1]
    for b in boxes.values():
        if b.get("maxclass") in ("jsui","v8ui"): assert b["filename"] in files
        if b.get("jspainterfile"): assert b["jspainterfile"] in files
    print(candidate.name, "verified parameter identities, signal routing, resources and embedded audio stages")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("devices", type=Path)
    args = parser.parse_args()
    verify_versions(args.devices)
    signatures = json.loads(Path(__file__).with_name("v2-parameters.json").read_text())
    for name, signature in signatures.items():
        verify(args.devices / name.replace(" Wrapper.", " Wrapper V2."), signature)
    verify_direct(args.devices / "Black Box HG-2 Wrapper V2.amxd", "hg2", "hg2View", 14, (0,))
    verify_direct(args.devices / "Studer A800 Wrapper V2.amxd", "studer", "wrapperView", 17)
