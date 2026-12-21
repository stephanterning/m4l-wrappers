// Direct parameter bindings. Each panel supplies its own render function.
const values = parameters.map((p, i) => toPlugin(i, p.initial));
let bypassActive = false;
function pluginBypass(value) {
    bypassActive = Number(value) === 1;
    gainChanged();
    render();
}
function updateControl(index, v, origin) {
    if (phase === "ready" && values[index] === v) return;
    if (phase === "ready" && origin !== "restore" && typeof directControlChanged === "function" &&
        Math.abs(values[index] - v) > 1e-6) directControlChanged(index, v, origin);
    values[index] = v;
    if (origin !== "restore") render();
}
function control(index, value, restoring = false) {
    const v = toPlugin(index, value);
    if (phase === "ready" && takeLiveReturn(index, v)) return;
    updateControl(index, v, restoring ? "restore" : "live");
    if (phase !== "ready") return;
    noteParameter(index, v);
    sendToPlugin(index, v);
}
function edited(index, v) {
    if (phase !== "ready" || !parameters[index]) return;
    if (typeof handleEditorEdit === "function" && handleEditorEdit(index, v)) return;
    noteParameter(index, v);
    updateControl(index, v, "plugin");
    editReachesLive(index, v);
}
function syncPlugin() {
    forgetPluginValues();
    const saved = parameters.map((p, i) => parameter(i).getvalueof());
    if (typeof beforeRestore === "function") beforeRestore(saved);
    for (const i of restoreOrder) control(i, saved[i], true);
    if (phase === "ready" && typeof afterRestore === "function") afterRestore();
    render();
}
