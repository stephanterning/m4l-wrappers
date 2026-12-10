const pointerControls = ["preDrive", "postOutput", "driveLink", "deltaListen", "input", "amount", "curve", "output", "effectIn", "split", "clip", "editorButton"];
const pluginName = "Sonnox Oxford Inflator";
inlets=1;outlets=2;
const patch=this.patcher,names=["input","amount","curve","output","effectIn","split","clip","hostBypass"];
const low=[-6,0,-50,-12,0,0,0,0],high=[12,100,50,0,1,1,1,1];
let phase="cold",queue=null,key="";
// Live exposes the short names for the two gain faders.
const liveNames=["Input","Effect","Curve","Output","Effect In","Band Split","Clip 0 dB","VST3 Bypass"];
function editorParameterName(i){return liveNames[i];}
function controlName(i){return names[i];}
// Live's eight parameters restore everything the editor can change. Saving the bank
// during editing would add Undo steps and, with the editor open, clear Redo.
const editorEditsSaveBank=false;
// An inactive live.* control ignores Live's Undo, so the plug-in would keep the undone value.
const editorDeactivatesControls=false;
function toPlugin(i,value){return (value-low[i])/(high[i]-low[i]);}
function toLive(i,v){return low[i]+Math.max(0,Math.min(1,v))*(high[i]-low[i]);}
// Retain the existing storage key so older Live sets can restore VST3 state.
function storedState(){
    const data=patch.getnamed("bankState").getvalueof();
    if(Array.isArray(data))return String(data[data.length-1]||"");
    return String(data||"").replace(/^symbol[, ]/,"");
}
function plugstate(data){
    captureErrorShown = false;
    if(phase!=="ready")return;
    const token=String(data),storage=patch.getnamed("bankState");
    if(storedState()!==token)storage.message("symbol",token);
}
const warningTask=new Task(flush,this);
const loadTimeout=new Task(function(){if(phase==="loading")loaderror("The VST3 host did not respond.");},this);
function panel(){return patch.getnamed("face");}
function update(i,v){panel().message("value",i,v);}
// Oxford reports every value it receives, so a report equal to what it holds is an echo.
const pluginValues=[];
// Live returns an editor write through the live.* control a few milliseconds later. During
// a drag the plug-in has moved on by then, so the returned value must not reach it.
const liveReturns=names.map(()=>[]);
function control(i,value){
    const v=Number(value);update(i,v);
    if(phase==="ready"){
        const normalized=(v-low[i])/(high[i]-low[i]);
        noteParameter(i,normalized);
        const pending=liveReturns[i],k=pending.findIndex(p=>Math.abs(p-normalized)<=1e-6);
        if(k>=0){pending.splice(0,k+1);return;}
        pending.length=0;
        if(Math.abs(normalized-pluginValues[i])<=1e-6)return;
        pluginValues[i]=normalized;
        outlet(0,"param",i,normalized);
    }
}
function synced(){
    pluginValues.length=0;
    for(const pending of liveReturns)pending.length=0;
    for(let i=0;i<8;i++)control(i,Number(patch.getnamed(names[i]).getvalueof()));
}
function ready(){loadTimeout.cancel();clear();status("ready");synced();if(storedState()==="none"||!storedState())outlet(0,"snapshot");}
function edited(i,v){
    if(phase!=="ready"||i<0||i>=8)return;
    let value=low[i]+Math.max(0,Math.min(1,v))*(high[i]-low[i]);value=Math.round(value*(i<4?100000:1))/(i<4?100000:1);
    noteParameter(i,v);update(i,value);
    if(Math.abs(v-pluginValues[i])<=1e-6)return;
    pluginValues[i]=v;
    if(!editorShowing)return;
    liveReturns[i].push(v);
    if(!writeEditorValue(i,v))liveReturns[i].pop();
}
const expandedControls = [...pointerControls, "inputMeter", "outputMeter", "compensateOutputLabel",
    "compensationLabel", "compensationReadout", "match0", "match1", "match2", "collapseButton"];
let compactView = false;
function applyView(compact) {
    compactView = compact;
    const width = compact ? 224 : 656;
    for (const name of expandedControls) patch.getnamed(name).hidden = compact;
    const face = panel(), overlay = patch.getnamed("warningOverlay");
    face.setboxattr("presentation_rect", compact ? [0,0,width,169] : [136,0,318,169]);
    face.ignoreclick = compact ? 0 : 1;
    face.message("layoutmode",Number(compact));
    overlay.setboxattr("presentation_rect",[0,0,width,169]);
    overlay.message("compactview",Number(compact));
    if (!compact) patch.bringtofront(patch.getnamed("collapseButton"));
    patch.getnamed("init").message("setwidth",width);
    if (!overlay.hidden) patch.bringtofront(overlay);
}
function oxfordLayout(value) {
    const compact = Number(value) === 1;
    if (compact === compactView) return;
    patch.getnamed("oxfordView").message("int",Number(compact));
    applyView(compact);
}
function initialized(){
    applyView(Number(patch.getnamed("oxfordView").getvalueof()) === 1);
    panel().message("driveLinkChanged",patch.getnamed("driveLink").getvalueof());
    panel().message("pretrim",patch.getnamed("preDrive").getvalueof());
    panel().message("posttrim",patch.getnamed("postOutput").getvalueof());
    syncGains();watchTransport();if(phase==="cold")load();else if(phase==="ready")synced();
}
function load(){
    resetAudition();
    clear();status("loading");loadTimeout.schedule(15000);
    loadSavedPlugin();
}
var pluginEditorMessage = "open";
function action(){if(isLoadFailure(phase))retry();else if(phase==="ready")outlet(0,pluginEditorMessage);}
function cleanup(){cancelRetry();if(transportObserver){transportObserver.property="";transportObserver=null;}resetEditorCapture();loadTimeout.cancel();clear();}

