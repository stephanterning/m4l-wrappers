const pluginName = "Sonnox Oxford Inflator";
const names=["input","amount","curve","output","effectIn","split","clip","hostBypass"];
const low=[-6,0,-50,-12,0,0,0,0],high=[12,100,50,0,1,1,1,1];
// Live exposes the short names for the two gain faders.
const liveNames=["Input","Effect","Curve","Output","Effect In","Band Split","Clip 0 dB","VST3 Bypass"];
function editorParameterName(i){return liveNames[i];}
function controlName(i){return names[i];}
function toPlugin(i,value){return (value-low[i])/(high[i]-low[i]);}
function toLive(i,v){return low[i]+Math.max(0,Math.min(1,v))*(high[i]-low[i]);}
function update(i,v){panel().message("value",i,v);}
function control(i,value){
    const v=Number(value);update(i,v);
    if(phase==="ready"){
        const normalized=(v-low[i])/(high[i]-low[i]);
        noteParameter(i,normalized);
        if(takeLiveReturn(i,normalized))return;
        if(pluginTakes(i,normalized))outlet(0,"param",i,normalized);
    }
}
function syncPlugin(){
    if(phase!=="ready")return;
    forgetPluginValues();
    for(let i=0;i<8;i++)control(i,Number(patch.getnamed(names[i]).getvalueof()));
}
function edited(i,v){
    if(phase!=="ready"||i<0||i>=8)return;
    let value=low[i]+Math.max(0,Math.min(1,v))*(high[i]-low[i]);value=Math.round(value*(i<4?100000:1))/(i<4?100000:1);
    noteParameter(i,v);update(i,value);
    editReachesLive(i,v);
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

function panelInitialized() { watchSelection(); }
function panelViewChanged() { showSelection(); }
function panelCleanup() {
    if (selectionObserver) { selectionObserver.property = ""; selectionObserver = null; }
}
