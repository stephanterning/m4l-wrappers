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
        finally { outlet(0,"snapshot"); }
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
        if(Math.abs(toPlugin(i,Number(api.get("value")))-v)>1e-6) api.set("value",toLive(i,v));
    }
}
function resetEditorCapture() {
    snapshotPending=false;
    pendingEditorValues.clear();
    editorParameters.clear();
}
function probeEditorWindow() { if (editorShowing) outlet(0,"checkEditorWindow"); }
