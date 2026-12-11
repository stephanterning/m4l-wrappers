inlets = 1;
outlets = 2;
const patch = this.patcher;
const pluginName = "Soundtoys Decapitator";
const panelControls = parameters.map((_, i) => "param" + i);
const pointerControls = ["preDrive", "postOutput", "driveLink", "deltaListen", ...panelControls];
let phase = "cold", queue = null, key = "";
const warningTask = new Task(flush, this);
const loadTimeout = new Task(function () {
    if (phase === "loading") loaderror("The VST3 host did not respond.");
}, this);

function panel() { return patch.getnamed("face"); }
function parameter(index) { return patch.getnamed("param" + index); }
const clamp01 = value => Math.max(0, Math.min(1, Number(value)));
const values = parameters.map(p => normalize(p, p.initial));
function normalize(p, value) {
    const scaled = p.log ? Math.log(value / p.low) / Math.log(p.high / p.low)
                         : (value - p.low) / (p.high - p.low);
    return clamp01(scaled);
}
function denormalize(p, normalized) {
    if (p.log) return p.low * Math.pow(p.high / p.low, normalized);
    const value = p.low + normalized * (p.high - p.low);
    return p.choices ? Math.round(value) : value;
}
function render() { panel().message("values", ...values); }

function storedState() {
    const data = patch.getnamed("bankState").getvalueof();
    const value = Array.isArray(data) ? data[data.length - 1] : data;
    const state = String(value ?? "").replace(/^symbol[, ]/, "");
    return state === "0" ? "" : state;
}
function editorParameterName(i) { return parameters[i].name; }
function controlName(i) { return "param" + i; }
function toLive(i,v) { return denormalize(parameters[i],clamp01(v)); }
function toPlugin(i,value) { return normalize(parameters[i],value); }

// With AutoGain on, Soundtoys derives OutputTrim from Drive and Punish. It reports the
// new trim only for a Drive drag in its own window. trimOrigin keeps the Drive and Punish
// behind the last automatic trim, or -1 after a manual trim. It stays out of Undo.
const driveSlot = 1, punishSlot = 2, autoSlot = 7, trimSlot = 10;
function rememberTrimSource(index, value) {
    const enabled = index === autoSlot ? value : values[autoSlot];
    let source;
    if (index === trimSlot) source = -1;
    else if (enabled >= 0.5 && [autoSlot, driveSlot, punishSlot].includes(index)) {
        const drive = index === driveSlot ? value : values[driveSlot];
        const punish = index === punishSlot ? value : values[punishSlot];
        source = 1 + drive + 2 * Math.round(punish);
    } else return;
    const storage = patch.getnamed("trimOrigin");
    if (Math.abs(Number(storage.getvalueof()) - source) > 1e-6) storage.message("float", source);
}
function show(index, normalized) {
    if (phase === "ready" && (index === trimSlot || Math.abs(values[index] - normalized) > 1e-6))
        rememberTrimSource(index, normalized);
    values[index] = normalized;
    render();
}
function autoTrim(mode) {
    // The plug-in no longer holds the trim Live shows, so any trim write must reach it.
    if (Number(mode) !== 0) pluginValues[trimSlot] = NaN;
    panel().message("autoTrim", mode);
}
// Live's OutputTrim can be older than the automatic trim Soundtoys applies, for example
// after Live changed Drive. When Undo or Redo restores a window drag, Live sends that trim
// together with Drive, and sending it would replace the automatic trim. With AutoGain on,
// a trim from Live therefore waits for the end of the turn and reaches the plug-in only if
// Drive and Punish did not change in the same turn.
let liveTrim, gainMoved = false, turnPending = false;
function endLiveTurn() {
    if (!turnPending) { turnPending = true; patch.getnamed("bankTurn").message("liveTurnEnded"); }
}
function liveTurnEnded() {
    const trim = liveTrim, moved = gainMoved;
    liveTrim = undefined; gainMoved = false; turnPending = false;
    if (phase !== "ready" || restoringTrim) { editorTrim = undefined; return; }
    // vst~ can deliver the Drive report a UI turn after its trim, so the trim waits two
    // turns. A trim report without a Drive report is a manual trim in the Soundtoys window.
    if (editorTrim !== undefined) {
        if (++editorTrimTurns < 3) endLiveTurn();
        else writeEditorTrim();
    }
    if (trim === undefined) return;
    if (moved && values[autoSlot] >= 0.5) { values[trimSlot] = trim; render(); return; }
    show(trimSlot, trim);
    noteParameter(trimSlot, trim);
    if (pluginTakes(trimSlot, trim)) outlet(0, "param", trimSlot, trim);
}
function control(index, value) {
    const p = parameters[index];
    if (!p) return;
    const normalized = normalize(p, value);
    // The panel drags relative to the value it shows, so an older returned value must not reach it.
    if (phase === "ready" && takeLiveReturn(index, normalized)) return;
    if (phase === "ready" && !restoringTrim && index === trimSlot && values[autoSlot] >= 0.5) {
        liveTrim = normalized;
        endLiveTurn();
        return;
    }
    if (phase === "ready" && !restoringTrim && (index === driveSlot || index === punishSlot) &&
        Math.abs(values[index] - normalized) > 1e-6) {
        gainMoved = true;
        endLiveTurn();
    }
    show(index, normalized);
    if (phase !== "ready" || restoringTrim) return;
    noteParameter(index, normalized);
    if (pluginTakes(index, normalized)) outlet(0, "param", index, normalized);
}
// Live's 11 parameters and trimOrigin restore everything the panel and the editor can change,
// so neither saves the bank.
function param(index, normalized) {
    if (phase !== "ready" || restoringTrim || !parameters[index]) return;
    // Choices snap to Live's steps so that the plug-in and Live hold the same value.
    const v = toPlugin(index, toLive(index, normalized));
    noteParameter(index, v);
    if (!editReachesLive(index, v)) return;
    show(index, v);
    outlet(0, "param", index, v);
}
// With AutoGain on, Soundtoys reports the new trim just before the Drive that produced it.
// The trim reaches Live only together with a Drive that Live accepts. A Drive that a Rack
// Macro holds returns to the Macro value.
let editorTrim, editorTrimTurns = 0;
function edited(index, normalized) {
    if (phase !== "ready" || restoringTrim || !parameters[index]) return;
    noteParameter(index, normalized);
    if (index === trimSlot && values[autoSlot] >= 0.5) {
        if (pluginTakes(trimSlot, normalized)) { editorTrim = normalized; editorTrimTurns = 0; endLiveTurn(); }
        return;
    }
    if (index === driveSlot && editorTrim !== undefined) {
        const api = editorParameter(driveSlot);
        if (api && Number(api.get("is_enabled")) !== 0) writeEditorTrim();
        else { editorTrim = undefined; pluginValues[trimSlot] = NaN; }
    }
    if (!editReachesLive(index, normalized)) return;
    show(index, normalized);
    if (index === driveSlot && rejectedEdits.has(driveSlot) && values[autoSlot] >= 0.5) autoGainSettle.schedule(300);
}
// Soundtoys can keep the trim of the dragged Drive after the wrapper returns Drive to a
// Macro value during the drag. Once the drag has stopped, a small Drive step and the
// return make AutoGain derive the trim for the Macro value.
const autoGainSettle = new Task(function () {
    if (phase !== "ready" || restoringTrim || values[autoSlot] < 0.5) return;
    const drive = toPlugin(driveSlot, parameter(driveSlot).getvalueof());
    const step = drive >= 0.001 ? drive - 0.001 : drive + 0.001;
    pluginValues[driveSlot] = step;
    outlet(0, "param", driveSlot, step);
    autoGainReturn.schedule(30);
}, this);
const autoGainReturn = new Task(function () {
    if (phase !== "ready" || restoringTrim) return;
    sendToPlugin(driveSlot, toPlugin(driveSlot, parameter(driveSlot).getvalueof()));
}, this);
function writeEditorTrim() {
    const trim = editorTrim;
    editorTrim = undefined;
    pendingReturns(trimSlot).push(trim);
    if (!writeEditorValue(trimSlot, trim)) liveReturns[trimSlot].pop();
    show(trimSlot, trim);
}
function liveValues() { return parameters.map((p, i) => normalize(p, parameter(i).getvalueof())); }
function sendToPlugin(i, v) { if (pluginTakes(i, v)) outlet(0, "param", i, v); }
// Soundtoys applies an automatic trim only after it has processed audio with AutoGain on.
// While a Set opens, the scheduler runs before Live processes the new devices, so the
// remaining values wait until this device's audio has started. Audio stays dry meanwhile.
// AutoGain is turned off on its own first: a Drive change that reaches Soundtoys in the same
// audio block as AutoGain off still recomputes the trim.
let restoringTrim = false, audioRunning = false, autoGainOffSent = false;
const restoreTask = new Task(restoreStep, this);
function audioStarted() {
    audioRunning = true;
    if (restoringTrim) restoreTask.schedule(100);
}
function restoreStep() {
    if (phase !== "ready" || !restoringTrim) return;
    if (autoGainOffSent) { sendLiveValues(); return; }
    autoGainOffSent = true;
    sendToPlugin(autoSlot, liveValues()[autoSlot]);
    restoreTask.schedule(100);
}
function syncPlugin() {
    const desired = liveValues();
    desired.forEach((v, i) => { values[i] = v; });
    render();
    restoreTask.cancel();
    autoGainSettle.cancel();
    autoGainReturn.cancel();
    restoringTrim = false;
    autoGainOffSent = false;
    liveTrim = undefined;
    editorTrim = undefined;
    gainMoved = false;
    if (phase !== "ready") return;
    forgetPluginValues();
    const origin = Number(patch.getnamed("trimOrigin").getvalueof());
    if (desired[autoSlot] >= 0.5 || origin < 1) { sendLiveValues(); return; }
    // Recreate the automatic trim that remained when AutoGain was turned off.
    restoringTrim = true;
    outlet(0, "holdWet", 1);
    sendToPlugin(autoSlot, 1);
    sendToPlugin(driveSlot, origin >= 3 ? origin - 3 : origin - 1);
    sendToPlugin(punishSlot, origin >= 3 ? 1 : 0);
    if (audioRunning) restoreTask.schedule(100);
}
function sendLiveValues() {
    if (phase !== "ready") return;
    const desired = liveValues();
    sendToPlugin(autoSlot, desired[autoSlot]);
    desired.forEach((v, i) => { if (i !== autoSlot && i !== trimSlot) sendToPlugin(i, v); });
    // Live's OutputTrim is only current after a manual trim. Otherwise Soundtoys keeps
    // its own automatic trim.
    if (Number(patch.getnamed("trimOrigin").getvalueof()) < 0) sendToPlugin(trimSlot, desired[trimSlot]);
    if (restoringTrim) { restoringTrim = false; outlet(0, "holdWet", 0); }
}
const expandedControls = [...pointerControls, "inputMeter", "outputMeter", "compensateOutputLabel",
    "compensationLabel", "compensationReadout", "match0", "match1", "match2", "collapseButton"];
let compactView = false;
function applyView(compact) {
    compactView = compact;
    const width = compact ? 224 : 844;
    for (const name of expandedControls) patch.getnamed(name).hidden = compact;
    const face = panel(), overlay = patch.getnamed("warningOverlay");
    face.setboxattr("presentation_rect", compact ? [0,0,width,169] : [136,0,506,169]);
    if (!compact) for (const name of panelControls) patch.bringtofront(patch.getnamed(name));
    face.message("layoutmode",Number(compact));
    overlay.setboxattr("presentation_rect",[0,0,width,169]);
    overlay.message("compactview",Number(compact));
    if (!compact) patch.bringtofront(patch.getnamed("collapseButton"));
    patch.getnamed("init").message("setwidth",width);
    if (!overlay.hidden) patch.bringtofront(overlay);
}
function decapLayout(value) {
    const compact = Number(value) === 1;
    if (compact === compactView) return;
    patch.getnamed("decapView").message("int",Number(compact));
    applyView(compact);
}
function initialized(){
    applyView(Number(patch.getnamed("decapView").getvalueof()) === 1);
    panel().message("driveLinkChanged",patch.getnamed("driveLink").getvalueof());
    panel().message("pretrim",patch.getnamed("preDrive").getvalueof());
    panel().message("posttrim",patch.getnamed("postOutput").getvalueof());
    syncGains();
    watchTransport();
    if (phase === "cold") { syncPlugin(); load(); }
    else if (phase === "ready") syncPlugin();
}
function load() {
    // Suspend audition without overwriting Live's restored or mapped Delta value.
    audition(0);
    clear();
    status("loading");
    loadTimeout.schedule(15000);
    loadSavedPlugin();
}
// A new instance saves no bank. Saving one would put an extra entry in Undo right after
// the device is inserted.
function ready() {
    loadTimeout.cancel();
    clear();
    status("ready");
    syncPlugin();
    audition(patch.getnamed("deltaListen").getvalueof());
}
function action() {
    if (isLoadFailure(phase)) retry();
    else if (phase === "ready") outlet(0, "openPlugin");
}
function cleanup() {
    cancelRetry();
    if (transportObserver) { transportObserver.property = ""; transportObserver = null; }
    resetEditorCapture();
    loadTimeout.cancel();
    restoreTask.cancel();
    autoGainSettle.cancel();
    autoGainReturn.cancel();
    clear();
}
