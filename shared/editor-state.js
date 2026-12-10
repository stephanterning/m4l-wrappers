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
    if (!editorParameters.size) {
        const device = new LiveAPI(null,"this_device");
        const ids = device.get("parameters");
        for (let k=0;k<ids.length;k++) if (ids[k]==="id" && k+1<ids.length) {
            const api=new LiveAPI(null,"id "+ids[++k]);
            editorParameters.set(String(api.get("name")),api);
        }
    }
    const edits=Array.from(pendingEditorValues);
    pendingEditorValues.clear();
    for (const [i,v] of edits) {
        const api=editorParameters.get(editorParameterName(i));
        if (!api || !Number(api.id) || Number(api.get("automation_state"))===1) continue;
        const liveValue=Number(api.get("value"));
        if (Math.abs(toPlugin(i,liveValue)-v)<=1e-6) continue;
        if (Number(api.get("is_enabled"))===0) rejectEdit(i,liveValue);
        else api.set("value",toLive(i,v));
    }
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
    editorParameters.clear();
}
function probeEditorWindow() { if (editorShowing) outlet(0,"checkEditorWindow"); }
