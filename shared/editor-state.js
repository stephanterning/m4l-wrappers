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
function resetEditorCapture() {
    editorParameters.clear();
}
