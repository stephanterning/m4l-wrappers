const pointerControls = ["preDrive", "postOutput", "driveLink", "deltaListen"];
const pluginName = "Wavesfactory Spectre";
inlets = 1;
outlets = 2;
const patch = this.patcher;
let phase = "cold", queue = null, key = "";
function toLive(index, raw) {
    const p = parameters[index];
    const n = Math.max(0, Math.min(1, Number(raw)));
    if (p.log) return p.low * Math.pow(p.high / p.low, n);
    const scaled = p.low + n * (p.high - p.low);
    return p.choices ? Math.round(scaled) : scaled;
}
function toPlugin(index, value) {
    const p = parameters[index];
    const v = Math.max(p.low, Math.min(p.high, Number(value)));
    return p.log ? Math.log(v / p.low) / Math.log(p.high / p.low) : (v - p.low) / (p.high - p.low);
}
function panel() { return patch.getnamed("face"); }
// Each page exposes its own Live parameters, even where controls share a rectangle.
const bandOffsets = [0, 1, 2, 3, 4, 5];
const globalOffsets = [0, 1, 2, 4, 5, 6];
let visibleMappingBase = -1;
function showInspector(base, visible) {
    if (base < 0) return;
    for (const offset of base === 30 ? globalOffsets : bandOffsets) {
        const control = patch.getnamed("param" + (base + offset));
        control.hidden = !visible;
        if (visible) patch.bringtofront(control);
    }
}
function mappingTargets(base) {
    if (base === visibleMappingBase) return;
    showInspector(visibleMappingBase, false);
    showInspector(base, true);
    visibleMappingBase = base;
}
function storedState() {
    const data = patch.getnamed("bankState").getvalueof();
    return String(Array.isArray(data) ? data[data.length - 1] : data || "").replace(/^symbol[, ]/, "");
}
function plugstate(data) {
    captureErrorShown = false;
    if (phase !== "ready") return;
    if (storedState() !== String(data)) patch.getnamed("bankState").message("symbol", String(data));
}
function editorParameterName(i) { return parameters[i].name; }
function controlName(i) { return "param" + i; }
function control(index, value) {
    if (!parameters[index]) return;
    const normalized = toPlugin(index, value);
    // The panel drags relative to the value it shows, so an older returned value must not reach it.
    if (phase === "ready" && takeLiveReturn(index, normalized)) return;
    panel().message("param", index, normalized);
    if (phase === "ready") {
        noteParameter(index,normalized);
        if (pluginTakes(index, normalized)) outlet(0, "param", index, normalized);
    }
}
// Live's 39 parameters restore everything the panel and the editor can change, so neither saves the bank.
function param(index, normalized) {
    if (phase !== "ready" || !parameters[index]) return;
    // Choices snap to Live's steps so that the plug-in and Live hold the same value.
    const v = toPlugin(index, toLive(index, normalized));
    noteParameter(index, v);
    if (editReachesLive(index, v)) outlet(0, "param", index, v);
}
function edited(index, normalized) {
    if (phase !== "ready" || !parameters[index]) return;
    noteParameter(index, normalized);
    panel().message("param", index, normalized);
    editReachesLive(index, normalized);
}
function syncPlugin() {
    const values = parameters.map((p, i) => toPlugin(i, patch.getnamed("param"+i).getvalueof()));
    panel().message("params", ...values);
    if (phase !== "ready") return;
    forgetPluginValues();
    values.forEach((v, i) => { if (pluginTakes(i, v)) outlet(0, "param", i, v); });
}
const loadTimeout = new Task(function () { if (phase === "loading") loaderror("The VST3 host did not respond."); }, this);
const warningTask = new Task(flush, this);
function initialized() {
    applyView(Number(patch.getnamed("spectreView").getvalueof()) === 1);
    panel().message("driveLinkChanged",patch.getnamed("driveLink").getvalueof());
    panel().message("pretrim",patch.getnamed("preDrive").getvalueof());
    panel().message("posttrim",patch.getnamed("postOutput").getvalueof());
    syncGains();
    watchTransport();
    if (phase === "cold") { syncPlugin(); load(); }
    else if (phase === "ready") syncPlugin();
}
function load() {
    audition(0);
    clear(); status("loading"); loadTimeout.schedule(15000);
    loadSavedPlugin();
}
// A new instance saves no bank. Saving one would put an extra entry in Undo right after
// the device is inserted.
function ready() {
    loadTimeout.cancel(); clear(); status("ready"); syncPlugin();
    audition(patch.getnamed("deltaListen").getvalueof());
}
function action() {
    if (isLoadFailure(phase)) retry();
    else if (phase === "ready") outlet(0, "openPlugin");
}
function cleanup() {
    cancelRetry();
    if (transportObserver) { transportObserver.property = ""; transportObserver = null; }
    resetEditorCapture(); loadTimeout.cancel(); clear();
}


// Presentation only. The existing face and DSP stay alive across width changes.
let compactView = false;
const expandedObjects = ["inputMeter","outputMeter","preDrive","postOutput","driveLink",
    "compensateOutputLabel","compensationLabel","compensationReadout","deltaListen",
    "match0","match1","match2","collapseButton"];
function applyView(compact) {
    compactView = compact;
    const width = compact ? 224 : 948;
    expandedObjects.forEach(name => { patch.getnamed(name).hidden = compact; });
    panel().setboxattr("presentation_rect", compact ? [0,0,width,169] : [136,0,610,169]);
    const overlay = patch.getnamed("warningOverlay");
    overlay.setboxattr("presentation_rect",[0,0,width,169]);
    overlay.message("compactview",Number(compact));
    panel().message("layoutmode",Number(compact));
    if (!compact) patch.bringtofront(patch.getnamed("collapseButton"));
    patch.getnamed("init").message("setwidth",width);
    if (!overlay.hidden) patch.bringtofront(overlay);
}
function changeView(compact) {
    if (compactView === compact) return;
    patch.getnamed("spectreView").message("int",Number(compact));
    applyView(compact);
}
function spectreLayout(value) { changeView(Number(value) === 1); }
function expand() { changeView(false); }

