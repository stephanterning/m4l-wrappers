// The builder supplies the documented plug-in name, VST3 class ID and parameter names.
inlets = product.processorReadback ? 4 : 3;
outlets = 4; // vst~, wrapper events, stereo Drive, output stage
const patch = this.patcher;
function loadedName() {
    const id = patch.getnamed("maxPlugin").getattr("currentplug");
    return Array.isArray(id) ? id[0] : id;
}
// Reuse a private scratch path. Never interpret vendor data or retain it for recall.
const hostId = "m4l-host-" + Date.now() + "-" + Math.random().toString(16).slice(2);
function statePath(id) { return "Tempfolder:/" + id + ".vstpreset"; }
const scratch = statePath(hostId);
function exportState(source, keep = false) {
    if (source) source.message("write", scratch);
    else outlet(0, "write", scratch);
    const file = new File(scratch, "readwrite");
    try {
        if (!file.isopen || file.eof < 48) return false;
        const header = String.fromCharCode(...file.readbytes(40));
        return header.slice(0, 8) === "VST3\x01\0\0\0" && header.slice(8).toUpperCase() === product.cid;
    } finally {
        if (file.isopen && !keep) file.eof = 0;
        file.close();
    }
}
const gainParameters = product.autoGain;
const knownTrim = 0, automaticTrim = 1, unknownTrim = 2;
let phase = "idle", names = [], mapping = [], inverse = [];
let attempts, reportedLatency = -1;
// Some plug-ins expose multiple identically named bypass switches. Observe
// every matching index without making any of them a writable mapping.
const bypassStates = new Map();
let powerOff = false, bypassActive = false, powerIndex = 0;
const disabledPaths = new Set();
let autoGainEnabled = false, lastDrive, trimDisplay;
let wetHeld = false;
const inspectTask = new Task(inspect, this);
let latencyCheckPending = false;
const latencyTask = new Task(function () {
    latencyCheckPending = false;
    if (phase === "ready") outlet(0, "get", -10);
}, this);

function setLatency(value) {
    if (!Number.isInteger(value) || value < 0 || value === reportedLatency) return;
    reportedLatency = value;
    outlet(3, "latency", value);
    outlet(1, "latency", value);
}
function fail(detail) {
    phase = "failed";
    outlet(3, "wet", 0);
    setLatency(0);
    outlet(1, "loaderror", detail);
}
// The UI turn handles synchronous discovery even when the audio clock is stopped.
// Bound the wait for a plug-in that Max has not finished loading.
function hostTurnReady() {
    if (phase === "discovering" && loadedName()) inspect();
    else if (phase === "mapped") commitReady();
}
function load() {
    if (phase !== "idle") return;
    outlet(3, "wet", 0);
    setLatency(0);
    phase = "discovering";
    attempts = 0;
    if (loadedName() !== "C74_VST3:/" + product.name)
        outlet(0, "plug_vst3", product.name);
    patch.getnamed("hostTurn").message("hostTurnReady");
    inspectTask.schedule(250);
}
function inspect() {
    if (phase !== "discovering") return;
    inspectTask.cancel();
    if (!loadedName()) {
        if (++attempts < 12) inspectTask.schedule(250);
        else {
            phase = "failed";
            outlet(1, "missing");
        }
        return;
    }
    outlet(0, "disable", 0);
    // Max can resolve another format with the same display name. Confirm the
    // portable VST3 class ID from the vendor preset before enabling audio.
    try {
        if (!exportState()) throw Error("Unexpected VST3 class");
    } catch (error) { fail("The expected VST3 plug-in could not be loaded."); return; }
    phase = "parameters";
    names = [];
    outlet(0, "params");
    mapping = product.parameters.map(name => {
        const aliases = product.aliases && product.aliases[name] || [name];
        const matches = names.map((candidate, i) => aliases.includes(candidate) ? i+1 : 0).filter(Boolean);
        return matches.length === 1 ? matches[0] : 0;
    });
    inverse = [];
    for (let i = 0; i < mapping.length; ++i) {
        const name = product.parameters[i];
        if (!mapping[i]) {
            fail("The VST3 parameter “" + name + "” is missing or ambiguous."); return;
        }
        inverse[mapping[i]] = i;
    }
    if (product.observeBypass) names.forEach((name, i) => {
        if (name === product.observeBypass) bypassStates.set(i + 1, false);
    });
    if (product.observePower) {
        powerIndex = names.indexOf(product.observePower) + 1;
        if (!powerIndex || names.lastIndexOf(product.observePower) !== powerIndex-1 || !bypassStates.size) {
            fail("Missing or ambiguous power or bypass parameter."); return;
        }
    }
    phase = "mapped";
    patch.getnamed("hostTurn").message("hostTurnReady");
}
function commitReady() {
    phase = "ready";
    // Spectre can still report zero 50 ms after recall in a multi-instance Set.
    // Share one delayed read with the parameter writes below. Audio starts normally.
    if (product.initialLatencyCheckMs) scheduleLatencyCheck(product.initialLatencyCheckMs);
    outlet(1, "ready");
    if (phase !== "ready") return;
    if (powerIndex) outlet(0, "get", powerIndex);
    for (const index of bypassStates.keys()) outlet(0, "get", index);
    outlet(0, "get", -10);
    outlet(3, "wet", wetHeld ? 0 : 1);
}
// The controller can keep audio dry while it restores state over several audio blocks.
function holdWet(active) {
    wetHeld = Number(active) === 1;
    if (phase === "ready") outlet(3, "wet", wetHeld ? 0 : 1);
}
function showTrim(mode) {
    if (trimDisplay === mode) return;
    trimDisplay = mode;
    outlet(1, "autoTrim", mode);
}
function observeAutoGain(slot, value) {
    if (!gainParameters) return;
    if (slot === gainParameters.drive) {
        lastDrive = value;
    } else if (slot === gainParameters.enabled) {
        autoGainEnabled = value >= 0.5;
        // Turning AutoGain off does not verify an unreported trim value.
        if (trimDisplay === automaticTrim || trimDisplay === unknownTrim)
            showTrim(autoGainEnabled ? automaticTrim : unknownTrim);
    } else if (slot === gainParameters.trim) {
        showTrim(knownTrim);
    }
}
function updateDeltaBypass(slot, value) {
    if (product.offParameters?.includes(product.parameters[slot])) {
        if (value === 0) disabledPaths.add(slot);
        else disabledPaths.delete(slot);
        outlet(3, "deltaBypass", Number(disabledPaths.size > 0 || bypassActive || powerOff));
    } else if (product.deltaBypassParameter && product.parameters[slot] === product.deltaBypassParameter)
        outlet(3, "deltaBypass", Number(value >= 0.5));
    else if (product.deltaPowerParameter && product.parameters[slot] === product.deltaPowerParameter) {
        powerOff = value < 0.5;
        outlet(3, "deltaBypass", Number(powerOff || bypassActive));
    }
}
function parameterChanged(index, value) {
    if (index === -10) { if (phase === "ready") setLatency(value); return; }
    if (phase !== "ready" || !Number.isFinite(value) || value < 0 || value > 1) return;
    if (bypassStates.has(index) || (powerIndex && index === powerIndex)) {
        bypassStates.set(index, index === powerIndex ? value < 0.5 : value >= 0.5);
        const active = Array.from(bypassStates.values()).some(Boolean);
        if (active !== bypassActive) {
            bypassActive = active;
            outlet(3, "deltaBypass", Number(powerOff || active || disabledPaths.size > 0));
            outlet(1, "pluginBypass", Number(active));
            scheduleLatencyCheck();
        }
        return;
    }
    const slot = inverse[index];
    if (slot === undefined) return;
    observeAutoGain(slot, value);
    updateDeltaBypass(slot, value);
    outlet(1, "edited", slot, value);
    latencyAfterEdit(slot);
}
function anything() {
    if (inlet === 1 && phase === "parameters") names.push(messagename);
}
function list(index, value) {
    if (inlet === 2) parameterChanged(index, value);
    if (inlet === 3 && product.processorReadback) readerValue(index, value);
}
function param(slot, value) {
    if (phase !== "ready" || !mapping[slot]) return;
    if (gainParameters) {
        const driveEdit = slot === gainParameters.drive;
        const enablesAutoGain = slot === gainParameters.enabled && !autoGainEnabled && value >= 0.5;
        const linkedEdit = autoGainEnabled && (driveEdit || slot === gainParameters.punish);
        // A repeated Drive write could reapply the plug-in's compensation over a manual trim.
        if (linkedEdit && driveEdit && value === lastDrive) return;
        // These writes can change the audible trim without vst~ reporting its new value.
        if (enablesAutoGain || linkedEdit) showTrim(automaticTrim);
        observeAutoGain(slot, value);
    }
    outlet(0, [mapping[slot], value]);
    updateDeltaBypass(slot, value);
    latencyAfterEdit(slot);
}
// v8.codebox handles "open" itself. Translate only at the vst~ outlet.
// Every edit in this window reaches Live as a parameter change, so the wrapper has no
// use for knowing whether it is open. "open" leaves an open window behind Live, so
// closing first brings it to the front.
function openPlugin() {
    if (phase !== "ready") return;
    outlet(0, "wclose");
    outlet(0, "open");
}
function drive(db) { outlet(2, "output", db); }
function matchrevision(revision) { outlet(3, "revision", revision); }
function compensate(active) { outlet(3, "compensate", active); }
function output(db) { outlet(3, "output", db); }
function audition(active) { outlet(3, "audition", active); }
function metering(token) {
    outlet(3, "metering", token);
    if (product.refreshLatencyOnPlay && token % 2 === 1) refreshLatency();
}
// edge~ calls this on the first audio vector this device processes.
// AutoGain recall needs to know when the plug-in processes audio.
let audioStarted = false;
function audioFlowing() {
    if (gainParameters && !audioStarted) { audioStarted = true; outlet(1, "audioStarted"); }
}
function refreshLatency() {
    if (phase !== "ready") return;
    outlet(0, "get", -10);
    scheduleLatencyCheck();
}
function latencyAfterEdit(slot) {
    if (product.latencyParameters?.includes(product.parameters[slot])) refreshLatency();
    else scheduleLatencyCheck();
}
function scheduleLatencyCheck(delayMs = 50) {
    // A processor may apply the change on a later audio block. Several automated
    // writes share one read. An ongoing gesture must not postpone it indefinitely.
    if (latencyCheckPending) return;
    latencyCheckPending = true;
    latencyTask.schedule(delayMs);
}
function notifydeleted() {
    inspectTask.cancel();
    latencyTask.cancel();
    if (product.processorReadback) closeReader();
}
