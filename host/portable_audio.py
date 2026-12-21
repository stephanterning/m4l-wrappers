"""Embed the shared stereo gain stages and output meter into each Max device."""
from copy import deepcopy

from .meter import meter_box


def _patch(namespace="box"):
    return {"fileversion": 1, "classnamespace": namespace, "rect": [0, 0, 670, 430],
            "boxes": [], "lines": []}


def _box(patch, name, kind, x, y, **attrs):
    box = dict(id=name, maxclass=kind, patching_rect=[x, y, 135, 22], **attrs)
    patch["boxes"].append({"box": box})
    return box


def _wire(patch, src, out, dst, inlet):
    patch["lines"].append({"patchline": {"source": [src, out], "destination": [dst, inlet]}})


def _stereo_gain(post):
    gen = _patch("dsp.gen")
    gen["rect"][2] = 1100
    inputs, outputs = (7, 2) if post else (2, 3)
    for i in range(inputs):
        _box(gen, f"input{i}", "newobj", 15 + 150*i, 20, text=f"in {i+1}")
        _wire(gen, f"input{i}", 0, "gain", i)
    for i in range(outputs):
        _box(gen, f"output{i}", "newobj", 15 + 150*i, 340, text=f"out {i+1}")
        _wire(gen, "gain", i, f"output{i}", 0)

    code = """Param targetDb(0);
History previousDb(0);
History target(1);
History current(1);
History stepSize(0);
History remaining(0);
"""
    if post:
        code += """Param wet(0);
Param compensate(0);
Param audition(0);
History deltaMix(0);
"""
    code += """
desired = target;
step = stepSize;
left = remaining;
value = current;
if (targetDb != previousDb) {
    desired = pow(10, clamp(targetDb, -24, 24) / 20);
    left = max(1, floor(samplerate * 0.005 + 0.5));
    step = (desired - value) / left;
}
if (left > 0) {
    left -= 1;
    value = left == 0 ? desired : value + step;
}
previousDb = targetDb;
target = desired;
stepSize = step;
remaining = left;
current = value;
"""
    if post:
        code += """
// Fade in subtraction of the aligned raw input after both output gains.
deltaStep = 1 / max(1, floor(samplerate * 0.005 + 0.5));
amount = wet ? deltaMix + clamp(audition - deltaMix, -deltaStep, deltaStep) : 0;
deltaMix = amount;
// A positive delayed Pre factor also means the history contains a real sample.
// During warm-up keep unlinked playback, but never audition an unmatched signal.
postFactor = compensate && in7 > 0 ? value / in7 : value;
if (in7 <= 0) postFactor = compensate ? 0 : value * (1 - amount);
out1 = wet ? in3 * postFactor - in5 * amount : in1;
out2 = wet ? in4 * postFactor - in6 * amount : in2;
"""
    else:
        code += "out1 = in1 * value;\nout2 = in2 * value;\nout3 = value;"
    codebox = _box(gen, "gain", "codebox", 15, 155, code=code, numinlets=inputs,
                   numoutlets=outputs, outlettype=[""]*outputs)
    codebox["patching_rect"] = [15, 155, 595, 135]
    return gen


def _align_references(patch):
    """Delay raw stereo and the Pre factor by the same integer number of samples."""
    # Send capacity first, then the tap. Grow only on a new high-water mark.
    # An integer in the right inlet avoids delay~'s interpolating signal mode.
    initial = 4096
    _box(patch, "samples", "newobj", 705, 65, text="t i i")
    _box(patch, "largest", "newobj", 850, 65, text="peak")
    _box(patch, "grow", "newobj", 850, 95, text=f"if $i1 >= {initial} then $i1 + 1")
    _box(patch, "reserve", "newobj", 850, 125, text="prepend maxsize")
    _wire(patch, "deltaCommands", 1, "samples", 0)
    _wire(patch, "samples", 1, "largest", 0)
    _wire(patch, "largest", 0, "grow", 0)
    _wire(patch, "grow", 0, "reserve", 0)
    for i, source in enumerate((0, 1, 4)):
        name = f"aligned{i}"
        _box(patch, name, "newobj", 520 + 150*i, 165, text=f"delay~ {initial} 0 0")
        _wire(patch, f"input{source}", 0, name, 0)
        _wire(patch, "reserve", 0, name, 0)
        _wire(patch, "samples", 0, name, 1)
        _wire(patch, name, 0, "trim", 4+i)


def gain_stage(post=False):
    patch = _patch()
    patch["rect"][2] = 1120
    inputs, outputs = (5, 2) if post else (2, 3)
    for i in range(inputs):
        _box(patch, f"input{i}", "inlet", 15 + 130*i, 15, index=i+1)
        if i < 4:
            _wire(patch, f"input{i}", 0, "trim", i)
    _box(patch, "control", "inlet", 15 + 130*inputs, 15, index=inputs+1)
    _box(patch, "commands", "newobj", 500, 65, text="route output wet")
    _box(patch, "target", "newobj", 420, 110, text="prepend targetDb")
    command_source, command_outlet = "control", 0
    if post:
        _box(patch, "deltaCommands", "newobj", 310, 38, text="route audition latency compensate")
        _wire(patch, "control", 0, "deltaCommands", 0)
        _align_references(patch)
        for i, parameter in ((0, "audition"), (2, "compensate")):
            _box(patch, parameter, "newobj", 245 + i * 145, 85, text=f"prepend {parameter}")
            _wire(patch, "deltaCommands", i, parameter, 0)
            _wire(patch, parameter, 0, "trim", 0)
        command_source, command_outlet = "deltaCommands", 3
    _wire(patch, command_source, command_outlet, "commands", 0)
    _wire(patch, "commands", 0, "target", 0)
    _wire(patch, "target", 0, "trim", 0)
    _box(patch, "trim", "newobj", 10, 165, text="gen~", patcher=_stereo_gain(post),
         numinlets=7 if post else 2, numoutlets=outputs, outlettype=["signal"]*outputs)
    for i in range(outputs):
        _box(patch, f"out{i}", "outlet", 15 + 130*i, 315, index=i+1)
        _wire(patch, "trim", i, f"out{i}", 0)
    if post:
        _box(patch, "wet", "newobj", 540, 110, text="prepend wet")
        _wire(patch, "commands", 1, "wet", 0)
        _wire(patch, "wet", 0, "trim", 0)
        meter = meter_box()
        meter["patching_rect"] = [295, 240, 125, 22]
        patch["boxes"].append({"box": meter})
        for i in range(2):
            _wire(patch, f"aligned{i}", 0, meter["id"], i)
            _wire(patch, "trim", i, meter["id"], i+2)
        _wire(patch, "aligned2", 0, meter["id"], 4)
        _wire(patch, command_source, command_outlet, meter["id"], 5)
        _box(patch, "levels", "outlet", 275, 315, index=3)
        _wire(patch, meter["id"], 0, "levels", 0)
    return patch


def install_state_reader(patch, controller, audio_host):
    """Keep the disconnected reader's plug-in changes out of Live's Undo history."""
    controller["numinlets"] = 4
    # Use the same Hidden blob as the audio host, with its own parameter identity.
    reader = deepcopy(audio_host)
    reader.update(id="stateReader", varname="stateReader", patching_rect=[710, 1300, 195, 22])
    reader["saved_attribute_attributes"]["valueof"].update(
        parameter_longname="Private plug-in reader", parameter_shortname="Reader")
    patch["boxes"].append({"box": reader})
    _wire(patch, reader["id"], 3, controller["id"], 3)
    _box(patch, "readerInbox", "newobj", 710, 1340, text="receive", varname="readerInbox")
    _box(patch, "readerMessage", "newobj", 710, 1380, text="prepend readerMessage")
    _wire(patch, "readerInbox", 0, "readerMessage", 0)
    _wire(patch, "readerMessage", 0, controller["id"], 0)


def install_audio(patch, *, detect_audio=False):
    boxes = {entry["box"]["id"]: entry["box"] for entry in patch["boxes"]}
    if "audioStatus" not in boxes:
        source = next(key for key, box in boxes.items() if box.get("text") == "plugin~")
        device = next(key for key, box in boxes.items() if box.get("text") == "live.thisdevice")
        _box(patch, "audioStatus", "newobj", 710, 1180, text="dspstate~")
        # A disabled device may apply a Quality change only once audio runs again.
        _box(patch, "enabled", "newobj", 900, 1140, text="sel 1")
        _box(patch, "latencyRefresh", "message", 710, 1220, text="refreshLatency")
        _wire(patch, source, 0, "audioStatus", 0)
        _wire(patch, device, 1, "enabled", 0)
        _wire(patch, "enabled", 0, "latencyRefresh", 0)
        _wire(patch, "audioStatus", 1, "latencyRefresh", 0)
        _wire(patch, "latencyRefresh", 0, "maxHostControl", 0)
    if detect_audio:
        # dspstate~ reports when the audio chain starts, which can precede the first processed
        # vector while a Set opens. edge~ fires on the first vector that actually runs.
        _box(patch, "audioSignal", "newobj", 900, 1180, text="sig~ 1", numinlets=1, numoutlets=1, outlettype=["signal"])
        _box(patch, "audioEdge", "newobj", 900, 1220, text="edge~", numinlets=1, numoutlets=2, outlettype=["bang", "bang"])
        _box(patch, "audioFlowing", "message", 900, 1260, text="audioFlowing", numinlets=2, numoutlets=1, outlettype=[""])
        _wire(patch, "audioSignal", 0, "audioEdge", 0)
        _wire(patch, "audioEdge", 0, "audioFlowing", 0)
        _wire(patch, "audioFlowing", 0, "maxHostControl", 0)
    for name, post in (("driveRamp", False), ("wrapperOutput", True)):
        boxes[name]["patcher"] = gain_stage(post)
