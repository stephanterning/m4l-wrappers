const pluginName = "Black Box Analog Design HG-2";
const values = parameters.map((p, i) => toPlugin(i, p.initial));
let bypassActive = false;
function pluginBypass(value) {
    bypassActive = Number(value) === 1;
    gainChanged();
    render();
}
function render() {
    // Slot zero on the panel is the effective processing state. Keep Live's
    // Power value independent so bypass changes never overwrite automation.
    panel().message("values", bypassActive ? 0 : values[0], ...values.slice(1));
}

function control(index, value) {
    const v = toPlugin(index, value);
    if (phase === "ready" && takeLiveReturn(index, v)) return;
    values[index] = v;
    render();
    if (phase !== "ready") return;
    noteParameter(index, v);
    sendToPlugin(index, v);
}
function edited(index, v) {
    if (phase !== "ready" || !parameters[index]) return;
    noteParameter(index, v);
    values[index] = v;
    render();
    editReachesLive(index, v);
}
function syncPlugin() {
    forgetPluginValues();
    parameters.forEach((p, i) => control(i, parameter(i).getvalueof()));
}
