// Standard Live controls described by a device's parameters.json.
function editorParameterName(i) { return parameters[i].name; }
function controlName(i) { return "param" + i; }
function parameter(index) { return patch.getnamed(controlName(index)); }
function liveValues() { return parameters.map((_, i) => toPlugin(i, parameter(i).getvalueof())); }
function sendToPlugin(i, v) { if (pluginTakes(i, v)) outlet(0, "param", i, v); }

function toLive(index, raw) {
    const p = parameters[index];
    const n = Math.max(0, Math.min(1, Number(raw)));
    if (p.midpoint !== undefined) return n < .5
        ? p.low + 2*n*(p.midpoint-p.low) : p.midpoint + (2*n-1)*(p.high-p.midpoint);
    if (p.log) return p.low * Math.pow(p.high / p.low, n);
    const scaled = p.low + n * (p.high - p.low);
    return p.choices ? Math.round(scaled) : scaled;
}
function toPlugin(index, value) {
    const p = parameters[index];
    const v = Math.max(p.low, Math.min(p.high, Number(value)));
    if (p.midpoint !== undefined) return v < p.midpoint
        ? .5*(v-p.low)/(p.midpoint-p.low) : .5 + .5*(v-p.midpoint)/(p.high-p.midpoint);
    return p.log ? Math.log(v / p.low) / Math.log(p.high / p.low) : (v - p.low) / (p.high - p.low);
}
