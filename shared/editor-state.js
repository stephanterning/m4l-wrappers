// The plug-in reports every value it receives, so a report equal to what it holds is an echo.
const pluginValues = [];
// Live returns an editor write through the live.* control a few milliseconds later. During
// a drag the plug-in has moved on by then, so the returned value must not reach it.
const liveReturns = [];
function forgetPluginValues() { pluginValues.length = 0; liveReturns.length = 0; }
function pendingReturns(i) { return liveReturns[i] || (liveReturns[i] = []); }
// True when a Live value is one of the wrapper's own writes coming back.
function takeLiveReturn(i,v) {
    const pending=pendingReturns(i), k=pending.findIndex(p=>Math.abs(p-v)<=1e-6);
    if (k>=0) { pending.splice(0,k+1); return true; }
    pending.length=0;
    return false;
}
// True when the plug-in does not hold this value yet.
function pluginTakes(i,v) {
    if (Math.abs(v-pluginValues[i])<=1e-6) return false;
    pluginValues[i]=v;
    return true;
}
// An edit the plug-in already holds reaches Live as one parameter write.
function editReachesLive(i,v) {
    if (!pluginTakes(i,v)) return false;
    pendingReturns(i).push(v);
    if (!writeEditorValue(i,v)) liveReturns[i].pop();
    return true;
}
// Writing Live's parameter updates its live.* control and records an ordinary Undo step.
// As with a directly hosted VST3, an edit to a parameter that a Rack Macro controls stays
// in the plug-in and does not reach Live. The Set then restores Live's value.
function writeEditorValue(i,v) {
    const api=editorParameter(i);
    if (!api || Number(api.get("is_enabled"))===0) return false;
    return writeLiveValue(api,i,v);
}
const editorParameters = new Map();
function editorParameter(i) {
    if (!editorParameters.size) {
        const device = new LiveAPI(null,"this_device");
        const ids = device.get("parameters");
        for (let k=0;k<ids.length;k++) if (ids[k]==="id" && k+1<ids.length) {
            const api=new LiveAPI(null,"id "+ids[++k]);
            editorParameters.set(String(api.get("name")),api);
        }
    }
    const api=editorParameters.get(editorParameterName(i));
    return api && Number(api.id) ? api : null;
}
function writeLiveValue(api,i,v) {
    const liveValue=Number(api.get("value"));
    if (Math.abs(toPlugin(i,liveValue)-v)<=1e-6) return false;
    api.set("value",toLive(i,v));
    return true;
}
// With Live's audio engine off, a live.* control still reaches the plug-in but no longer
// updates Live's parameter, so neither Undo nor the Set keeps the change. The wrapper then
// writes the control value to Live at the end of the UI turn. While the engine runs, Live
// takes the value itself a few milliseconds later, and a write of its own could arrive out
// of order. Max's scheduler stops with the engine, while dspstate~ reports a running chain
// even then, so a slow Task tells the two cases apart.
let lastClockTick = 0;
const clockTask = new Task(function () { lastClockTick = Date.now(); }, this);
clockTask.interval = 250;
clockTask.repeat();
function audioClockStopped() { return Date.now() - lastClockTick > 1000; }
const changedControls = new Set();
function controlChanged(i) {
    if (phase !== "ready" || !audioClockStopped()) return;
    if (!changedControls.size) patch.getnamed("bankTurn").message("controlsChanged");
    changedControls.add(i);
}
function controlsChanged() {
    const changed = [...changedControls];
    changedControls.clear();
    if (phase !== "ready") return;
    for (const i of changed) {
        const v = toPlugin(i, Number(patch.getnamed(controlName(i)).getvalueof()));
        pendingReturns(i).push(v);
        if (!writeEditorValue(i, v)) liveReturns[i].pop();
    }
}
function resetEditorCapture() {
    editorParameters.clear();
    changedControls.clear();
    clockTask.cancel();
}
