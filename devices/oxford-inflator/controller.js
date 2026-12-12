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
function toPlugin(i,value){return (value-low[i])/(high[i]-low[i]);}
function toLive(i,v){return low[i]+Math.max(0,Math.min(1,v))*(high[i]-low[i]);}
// Retain the existing storage key so older Live sets can restore VST3 state.
function storedState(){
    const data=patch.getnamed("bankState").getvalueof();
    if(Array.isArray(data))return String(data[data.length-1]||"");
    return String(data||"").replace(/^symbol[, ]/,"");
}
const warningTask=new Task(flush,this);
const loadTimeout=new Task(function(){if(phase==="loading")loaderror("The VST3 host did not respond.");},this);
function panel(){return patch.getnamed("face");}
function update(i,v){panel().message("value",i,v);}
function control(i,value){
    const v=Number(value);update(i,v);
    if(phase==="ready"){
        const normalized=(v-low[i])/(high[i]-low[i]);
        noteParameter(i,normalized);
        if(takeLiveReturn(i,normalized))return;
        controlChanged(i);
        if(pluginTakes(i,normalized))outlet(0,"param",i,normalized);
    }
}
function synced(){
    forgetPluginValues();
    for(let i=0;i<8;i++)control(i,Number(patch.getnamed(names[i]).getvalueof()));
}
// Live's eight parameters restore a new instance, so it saves no bank. Saving one would
// put an extra entry in Undo right after the device is inserted.
function ready(){loadTimeout.cancel();clear();status("ready");synced();audition(patch.getnamed("deltaListen").getvalueof());}
function edited(i,v){
    if(phase!=="ready"||i<0||i>=8)return;
    let value=low[i]+Math.max(0,Math.min(1,v))*(high[i]-low[i]);value=Math.round(value*(i<4?100000:1))/(i<4?100000:1);
    noteParameter(i,v);update(i,value);
    // Live's eight parameters restore everything the editor can change, so the bank is not saved here.
    editReachesLive(i,v);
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
    showSelection();
}
// Live marks the selected parameter with pale corners that vanish against Oxford's light
// columns and buttons, so the panel draws dark corners of its own around the same control.
let selectionObserver=null,selectedControl=-1;
function watchSelection(){
    if(selectionObserver)return;
    selectionObserver=new LiveAPI(selectionChanged,"live_set view");
    selectionObserver.property="selected_parameter";
}
function selectionChanged(args){
    if(args[0]!=="selected_parameter")return;
    const id=Number(args[args.length-1]);
    selectedControl=-1;
    for(let i=0;i<7&&id;i++){const api=editorParameter(i);if(api&&Number(api.id)===id)selectedControl=i;}
    showSelection();
}
function showSelection(){
    if(compactView||selectedControl<0){panel().message("selected");return;}
    const r=patch.getnamed(names[selectedControl]).getboxattr("presentation_rect"),f=panel().getboxattr("presentation_rect");
    panel().message("selected",r[0]-f[0],r[1]-f[1],r[2],r[3]);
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
    syncGains();watchTransport();watchSelection();if(phase==="cold")load();else if(phase==="ready")synced();
}
function load(){
    // Suspend audition without overwriting Live's restored or mapped Delta value.
    audition(0);
    clear();status("loading");loadTimeout.schedule(15000);
    loadSavedPlugin();
}
function action(){if(isLoadFailure(phase))retry();else if(phase==="ready")outlet(0,"openPlugin");}
function cleanup(){cancelRetry();if(transportObserver){transportObserver.property="";transportObserver=null;}if(selectionObserver){selectionObserver.property="";selectionObserver=null;}resetEditorCapture();loadTimeout.cancel();clear();}

