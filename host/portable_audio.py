"""Embed the shared stereo gain stages and output meter into each Max device."""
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


def _stereo_gain(post, delta=False):
    """The release ramp advances on the first wet sample and pauses while dry."""
    gen = _patch("dsp.gen")
    if delta:
        gen["rect"][2] = 925
    audio_inputs = 6 if delta else 4 if post else 2
    for i in range(audio_inputs):
        _box(gen, f"input{i}", "newobj", 15 + 150*i, 20, text=f"in {i+1}")
        if i < 4:
            _wire(gen, f"input{i}", 0, "gain", i)
    for i in range(2):
        _box(gen, f"output{i}", "newobj", 15 + 150*i, 320, text=f"out {i+1}")
        _wire(gen, "gain", i, f"output{i}", 0)

    code = """Param targetDb(0);
History previousDb(0);
History target(1);
History current(1);
History stepSize(0);
History remaining(0);
"""
    if post:
        code += "Param wet(0);\n"
    if delta:
        code += "Param audition(0);\nParam deltaBypass(0);\nHistory deltaMix(0);\n"
    limit = 48 if post else 24  # Post combines the manual trim and inverse Pre Gain.
    code += f"""
desired = target;
step = stepSize;
left = remaining;
value = current;
if (targetDb != previousDb) {{
    desired = pow(10, clamp(targetDb, -{limit}, {limit}) / 20);
    left = max(1, floor(samplerate * 0.005 + 0.5));
    step = (desired - value) / left;
}}
"""
    advance = "left > 0 && wet != 0" if post else "left > 0"
    code += f"""if ({advance}) {{
    left -= 1;
    value = left == 0 ? desired : value + step;
}}
previousDb = targetDb;
target = desired;
stepSize = step;
remaining = left;
current = value;
"""
    if delta:
        code += """
// Subtract the time-aligned VST3 input. Post Gain controls audition level.
deltaStep = 1 / max(1, floor(samplerate * 0.005 + 0.5));
amount = wet ? deltaMix + clamp(audition - deltaMix, -deltaStep, deltaStep) : 0;
deltaMix = amount;
// Some plug-ins keep reporting latency while their own Bypass passes dry.
referenceL = deltaBypass ? in3 : in5;
referenceR = deltaBypass ? in4 : in6;
out1 = wet ? (in3 - referenceL * amount) * value : in1;
out2 = wet ? (in4 - referenceR * amount) * value : in2;
"""
        _box(gen, "latency", "newobj", 450, 50, text="param dryDelay 0 @min 0 @max 4096")
        for channel in range(2):
            delay = f"dryDelay{channel}"
            _box(gen, delay, "newobj", 450, 95 + 25 * channel, text="delay 4096 @feedback 0 @interp none")
            _wire(gen, f"input{channel + 4}", 0, delay, 0)
            _wire(gen, "latency", 0, delay, 1)
            _wire(gen, delay, 0, "gain", 4 + channel)
    elif post:
        code += "out1 = wet ? in3 * value : in1;\nout2 = wet ? in4 * value : in2;"
    else:
        code += "out1 = in1 * value;\nout2 = in2 * value;"
    codebox = _box(gen, "gain", "codebox", 15, 65, code=code, numinlets=audio_inputs,
                   numoutlets=2, outlettype=["", ""])
    codebox["patching_rect"] = [15, 155 if delta else 65, 595, 135 if delta else 220]
    return gen


def gain_stage(post=False, delta=False):
    patch = _patch()
    if delta:
        patch["rect"][2] = 950
    audio_inputs = 6 if delta else 4 if post else 2
    for i in range(audio_inputs):
        _box(patch, f"input{i}", "inlet", 15 + 130*i, 15, index=i+1)
        _wire(patch, f"input{i}", 0, "trim", i)
    _box(patch, "control", "inlet", 795 if delta else 550, 15, index=audio_inputs+1)
    _box(patch, "commands", "newobj", 500, 65, text="route output wet")
    _box(patch, "target", "newobj", 420, 110, text="prepend targetDb")
    command_source, command_outlet = "control", 0
    if delta:
        _box(patch, "deltaCommands", "newobj", 310, 38, text="route audition latency deltaBypass")
        _wire(patch, "control", 0, "deltaCommands", 0)
        for i, parameter in enumerate(("audition", "dryDelay", "deltaBypass")):
            _box(patch, parameter, "newobj", 245 + i * 145, 85, text=f"prepend {parameter}")
            _wire(patch, "deltaCommands", i, parameter, 0)
            _wire(patch, parameter, 0, "trim", 0)
        command_source, command_outlet = "deltaCommands", 3
    _wire(patch, command_source, command_outlet, "commands", 0)
    _wire(patch, "commands", 0, "target", 0)
    _wire(patch, "target", 0, "trim", 0)
    _box(patch, "trim", "newobj", 10, 165, text="gen~", patcher=_stereo_gain(post, delta),
         numinlets=audio_inputs, numoutlets=2, outlettype=["signal"]*2)
    for i in range(2):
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
            _wire(patch, f"input{i}", 0, meter["id"], i)
            _wire(patch, "trim", i, meter["id"], i+2)
        _wire(patch, command_source, command_outlet, meter["id"], 4)
        _box(patch, "levels", "outlet", 275, 315, index=3)
        _wire(patch, meter["id"], 0, "levels", 0)
    return patch


def install_audio(patch):
    boxes = {entry["box"]["id"]: entry["box"] for entry in patch["boxes"]}
    if "audioStatus" not in boxes:
        source = next(key for key, box in boxes.items() if box.get("text") == "plugin~")
        _box(patch, "audioStatus", "newobj", 710, 1180, text="dspstate~")
        _box(patch, "latencyRefresh", "message", 710, 1220, text="refreshLatency")
        _wire(patch, source, 0, "audioStatus", 0)
        _wire(patch, "audioStatus", 1, "latencyRefresh", 0)
        _wire(patch, "latencyRefresh", 0, "maxHostControl", 0)
    controller = next(key for key, box in boxes.items() if box.get("varname") == "ctrl")
    _box(patch, "audioEngine", "message", 610, 1220, text="audioEngine $1", numinlets=2, numoutlets=1, outlettype=[""])
    _wire(patch, "audioStatus", 0, "audioEngine", 0)
    _wire(patch, "audioEngine", 0, controller, 0)
    # dspstate~ reports when the audio chain starts, which can precede the first processed
    # vector while a Set opens. edge~ fires on the first vector that actually runs.
    _box(patch, "audioSignal", "newobj", 900, 1180, text="sig~ 1", numinlets=1, numoutlets=1, outlettype=["signal"])
    _box(patch, "audioEdge", "newobj", 900, 1220, text="edge~", numinlets=1, numoutlets=2, outlettype=["bang", "bang"])
    _box(patch, "audioFlowing", "message", 900, 1260, text="audioFlowing", numinlets=2, numoutlets=1, outlettype=[""])
    _wire(patch, "audioSignal", 0, "audioEdge", 0)
    _wire(patch, "audioEdge", 0, "audioFlowing", 0)
    _wire(patch, "audioFlowing", 0, "maxHostControl", 0)
    _box(patch, "deltaLatency", "newobj", 500, 1260, text="routepass latency")
    _wire(patch, "maxHostControl", 1, "deltaLatency", 0)
    _wire(patch, "deltaLatency", 0, "wrapperOutput", 6)
    for name, post in (("driveRamp", False), ("wrapperOutput", True)):
        inputs = 6 if post else 2
        boxes[name].update(text="p postGainAndMeter" if post else "p preGain",
                           patcher=gain_stage(post, delta=post), numinlets=inputs + 1,
                           numoutlets=3 if post else 2,
                           outlettype=["signal", "signal"] + ([""] if post else []))
