let snapshotPending=false;
function snapshotSoon() {
    if (snapshotPending) return;
    snapshotPending=true;
    patch.getnamed("bankTurn").message("captureEditedBank");
}
function captureEditedBank() {
    if (!snapshotPending) return;
    snapshotPending=false;
    if (phase==="ready") {
        try { flushEditorValues(); }
        finally { if (editorEditsSaveBank) outlet(0,"snapshot"); }
    }
}
// A stopped Live engine can retain the old DeviceParameter.value even after
// live.dial has accepted the editor value. Mirror genuine UI edits on deferlow.
const pendingEditorValues = new Map(), editorParameters = new Map();
function flushEditorValues() {
    if (!pendingEditorValues.size) return;
    const edits=Array.from(pendingEditorValues);
    pendingEditorValues.clear();
    for (const [i,v] of edits) {
        const api=editorParameter(i);
        if (api && Number(api.get("automation_state"))!==1) writeLiveValue(api,i,v);
    }
}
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
// A plug-in can apply its own edit after a host write sent while it reports that edit,
// so a Macro-controlled edit returns to Live's value on the next UI turn.
const rejectedEdits = new Set();
// Writing Live's parameter updates its live.* control and records an ordinary Undo step.
function writeEditorValue(i,v) {
    const api=editorParameter(i);
    if (!api) return false;
    if (Number(api.get("is_enabled"))===0) {
        if (!rejectedEdits.size) patch.getnamed("bankTurn").message("returnRejectedEdits");
        rejectedEdits.add(i);
        return false;
    }
    return writeLiveValue(api,i,v);
}
function returnRejectedEdits() {
    const slots=Array.from(rejectedEdits);
    rejectedEdits.clear();
    if (phase!=="ready") return;
    for (const i of slots) {
        const api=editorParameter(i);
        if (api) rejectEdit(i,Number(api.get("value")));
    }
}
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
    if (Number(api.get("is_enabled"))===0) { rejectEdit(i,liveValue); return false; }
    api.set("value",toLive(i,v));
    return true;
}
// Live keeps a parameter that a Rack Macro controls. Return the plug-in to Live's
// value so the sound matches what the Set restores.
function rejectEdit(i,liveValue) {
    patch.getnamed(controlName(i)).message("set",liveValue);
    control(i,liveValue);
}
function resetEditorCapture() {
    snapshotPending=false;
    pendingEditorValues.clear();
    rejectedEdits.clear();
    editorParameters.clear();
}
function probeEditorWindow() { if (editorShowing) outlet(0,"checkEditorWindow"); }
