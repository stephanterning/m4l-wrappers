"""Insert a device's local controls into the common Max for Live wrapper."""
import json
from pathlib import Path

SHARED = Path(__file__).parent

# Keep existing Set and automation identities. New devices use the template defaults.
VIEW_NAMES = {
    "oxford-inflator": ("oxfordView", "Oxford compact view"),
    "decapitator": ("decapView", "Decapitator compact view"),
    "spectre": ("spectreView", "Spectre compact view"),
    "hg2": ("hg2View", "HG-2 compact view"),
}


def preserve_identities(patch, device):
    boxes = {row["box"]["varname"]: row["box"] for row in patch["boxes"] if "varname" in row["box"]}
    params = patch["parameters"]
    if device in ("oxford-inflator", "spectre"):
        for name, old in (("preDrive", "Drive"), ("postOutput", "Output Trim")):
            box = boxes[name]
            box["saved_attribute_attributes"]["valueof"]["parameter_longname"] = old
            params[box["id"]][0] = old

    view = boxes["wrapperView"]
    if device in VIEW_NAMES:
        name, title = VIEW_NAMES[device]
        view["varname"] = name
        view["text"] = view["text"].replace("wrapperView", name)
        view["saved_attribute_attributes"]["valueof"]["parameter_longname"] = title
        params[view["id"]][0] = title
    if device == "spectre":
        params["sp-view-state"] = params.pop(view["id"])
        view["id"] = "sp-view-state"
        # Delta was registered immediately after the gain controls in Spectre.
        rows = patch["boxes"]
        delta = next(r for r in rows if r["box"]["id"] == "deltaListen")
        rows.remove(delta)
        rows.insert(next(i for i, r in enumerate(rows) if r["box"]["id"] == "ox-driveLink"), delta)
    return view["varname"]


def insert_controls(rows, slot, controls, face, device):
    # Existing Sets rely on the Live parameter order. In the older Spectre and
    # Decapitator patches, some controls came after the shared gain controls.
    if device not in ("spectre", "decapitator"):
        rows[slot:slot] = controls
        return
    split = next(i for i, row in enumerate(controls) if row["box"] is face) + 1
    rows[slot:slot] = controls[:split]
    # Decapitator's trim state followed the VST3 host parameter.
    for row in controls[split:]:
        before = "hostTurn" if row["box"]["id"] in ("trimOrigin", "bankTurn") else "maxPlugin"
        rows.insert(next(i for i, r in enumerate(rows) if r["box"]["id"] == before), row)


def assemble(device, config):
    patch = json.loads((SHARED / "wrapper.maxpat").read_text(encoding="utf-8"))["patcher"]
    center = json.loads((device / "device.maxpat").read_text(encoding="utf-8"))["patcher"]
    rows = patch["boxes"]
    slot = next(i for i, r in enumerate(rows) if r["box"].get("varname") == "face")
    placeholder = rows.pop(slot)["box"]
    left, _, reserved, height = placeholder["presentation_rect"]
    controls = center["boxes"]
    face, = (r["box"] for r in controls if r["box"].get("varname") == "face")
    width = face["presentation_rect"][2]
    if face["filename"] != config["panel"] or face["presentation_rect"] != [0, 0, width, height]:
        raise ValueError(f"{device.name}: invalid center panel")
    delta = width - reserved
    total = patch["devicewidth"] + delta
    patch["devicewidth"] = patch["rect"][2] = patch["openrect"][2] = total
    for field in ("description", "tags", "digest"):
        patch[field] = center[field]

    side_controls = []
    for row in rows:
        box = row["box"]
        if box.get("varname") == "alert":
            box["text"] = f'dialog "{config["label"]} · VST3" @mode 1'
        if not box.get("presentation"):
            continue
        rect = box["presentation_rect"]
        if box["varname"] == "warningOverlay":
            rect[2] = box["patching_rect"][2] = total
            box["jsarguments"][:2] = [left / total, width / total]
            continue
        side_controls.append(box["varname"])
        if rect[0] >= left + reserved:
            rect[0] += delta

    # Only the panel and its controls use local coordinates. Hidden page controls
    # (Spectre) stay under the control of the plug-in-specific inspector.
    visible = []
    for row in controls:
        box = row["box"]
        if box.get("presentation"):
            x, y, w, h = box["presentation_rect"]
            if not (0 <= x < x + w <= width and 0 <= y < y + h <= height):
                raise ValueError(f"{device.name}: {box['id']} outside center panel")
            box["presentation_rect"][0] += left
            if box is not face and not box.get("hidden"):
                visible.append(box["varname"])

    insert_controls(rows, slot, controls, face, device.name)
    # A center fragment can send messages to the controller but cannot rewire
    # either side panel or the common audio path.
    local_ids = {row["box"]["id"] for row in controls}
    if center["parameters"].keys() - local_ids - {"parameterbanks"}:
        raise ValueError(f"{device.name}: nonlocal center parameter")
    for row in center["lines"]:
        wire = row["patchline"]
        if wire["source"][0] not in local_ids or (
                wire["destination"][0] not in local_ids and wire["destination"] != ["ox-ctrl", 0]):
            raise ValueError(f"{device.name}: invalid center connection {wire}")

    for row in patch["lines"]:
        for end in ("source", "destination"):
            port = row["patchline"][end]
            if port[0] == placeholder["id"]:
                port[0] = face["id"]
    patch["lines"].extend(center["lines"])
    if patch["parameters"].keys() & center["parameters"].keys():
        raise ValueError(f"{device.name}: duplicate wrapper parameter")
    patch["parameters"].update(center["parameters"])
    view_name = preserve_identities(patch, device.name)
    ids = [r["box"]["id"] for r in rows]
    names = [r["box"]["varname"] for r in rows if "varname" in r["box"]]
    if len(set(ids)) != len(ids) or len(set(names)) != len(names):
        raise ValueError(f"{device.name}: duplicate wrapper object")
    layout = dict(width=total, face=face["presentation_rect"], view=view_name,
                  sides=side_controls, controls=visible, ignoreClick=bool(face.get("ignoreclick")))
    if "primaryWidth" in config:
        primary = config["primaryWidth"]
        if not 0 < primary < width:
            raise ValueError("Invalid primary width")
        secondary, right = [], {}
        for row in rows:
            box = row["box"]
            name = box.get("varname")
            if name in visible:
                x, _, w, _ = box["presentation_rect"]
                if x >= left + primary:
                    secondary.append(name)
                elif x + w > left + primary:
                    raise ValueError(f"{name} crosses secondary panel boundary")
            elif name in side_controls and box["presentation_rect"][0] >= left + width:
                right[name] = box["presentation_rect"]
            elif name == view_name:
                # Bit 0 collapses the wrapper, bit 1 remembers the drawer.
                box["saved_attribute_attributes"]["valueof"]["parameter_mmax"] = 3
        layout.update(drawer=dict(width=width-primary, controls=secondary, right=right))
    return patch, layout
