const pluginName = "Wavesfactory Spectre";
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
function control(index, value) {
    if (!parameters[index]) return;
    const normalized = toPlugin(index, value);
    // The panel drags relative to the value it shows, so an older returned value must not reach it.
    if (phase === "ready" && takeLiveReturn(index, normalized)) return;
    panel().message("param", index, normalized);
    if (phase === "ready") {
        noteParameter(index,normalized);
        sendToPlugin(index, normalized);
    }
}
// Panel and editor share the same 39 Live parameters.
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
    const values = liveValues();
    panel().message("params", ...values);
    if (phase !== "ready") return;
    forgetPluginValues();
    values.forEach((v, i) => sendToPlugin(i, v));
}
