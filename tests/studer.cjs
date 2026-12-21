const assert = require("node:assert/strict");
const vm = require("node:vm");
const {patch,boxes,entries} = require("./frozen.cjs")("studer");
const defs = require("../devices/studer/parameters.json");
const labels=[], clicks=[], pending=new Set(), host=[], writes=[];
class Task {
    constructor(fn){this.run=()=>{pending.delete(this);fn();};}
    cancel(){pending.delete(this);}
    schedule(){pending.add(this);}
}
const g=new Proxy({size:[400,169],text_measure:s=>[s.length*5],
    show_text:s=>labels.push(s),pattern_create_linear:()=>({add_color_stop_rgba(){}})},
    {get:(obj,key)=>obj[key]??(()=>{})});
const ui=vm.createContext({Task,mgraphics:g,outlet:(...a)=>clicks.push(a)});
vm.runInContext(entries.get(boxes.face.filename).toString(),ui);
const live=defs.map(p=>p.initial);
const trimSlots=[7,8,9,10,11,12];
const state={trimRevision:0,calibrationSource:0,trimEdits:[0]};
const stores=[],turns=[];
let held=false, release;
function runTurns(){while(turns.length) turns.shift()();}
function press(){held=true;}
function lift(){held=false;const fn=release;release=null;fn();}
function restoreList(list){
    state.trimEdits=list;
    turns.push(()=>ctrl.recallTrims());
}
assert.equal(patch.boxes.filter(({box})=>box.text==="mousefilter").length,1);
assert.equal(boxes.trimRelease.text,"mousefilter");
assert.equal(boxes.trimTurn.text,"deferlow");
assert.equal(boxes.trimRestore.text,"prepend recallTrims");
for(const [from,to] of [["trimRelease","ctrl"],["trimEdits","trimRestore"],
    ["trimRestore","trimTurn"],["trimTurn","ctrl"]]){
    assert(patch.lines.some(({patchline:l})=>l.source[0]===boxes[from].id && l.source[1]===0 &&
        l.destination[0]===boxes[to].id && l.destination[1]===0),from+" to "+to);
}
assert.equal(boxes.trimEdits.saved_attribute_attributes.valueof.parameter_type,3);
assert.equal(boxes.trimEdits.saved_attribute_attributes.valueof.parameter_invisible,1);
for(const name of ["trimRevision","calibrationSource"]){
    const attr=boxes[name].saved_attribute_attributes.valueof;
    assert.equal(attr.parameter_invisible,3);
    assert.equal(attr.parameter_visible_undoable,0);
}
let transportChanged, transportReads=0;
class LiveAPI {
    constructor(callback,path){
        if(path==="live_set")transportChanged=callback;
        this.id=Number(path.split(" ")[1]);
    }
    get(k){
        if(k==="is_playing"){transportReads++;return [1];}
        if(k==="parameters")return defs.flatMap((p,i)=>trimSlots.includes(i)?[]:["id",100+i]);
        if(k==="is_enabled")return 1;
        return k==="name"?defs[this.id-100].name:live[this.id-100];
    }
    set(k,v){live[this.id-100]=v;writes.push(this.id-100);}
}
let panelUpdates=0;
const ctrl=vm.createContext({Task,LiveAPI,outlet:(...a)=>host.push(a),
    patcher:{getnamed(name){return {
        getvalueof:()=>name in state?structuredClone(state[name]):live[Number(name.slice(5))],
        message:(m,...a)=>{
            if(name==="trimRelease"){
                if(held)release=()=>ctrl[m](...a);
                else ctrl[m](...a);
                return;
            }
            if(name==="trimTurn"){turns.push(()=>ctrl[m](...a));return;}
            if(name==="trimEdits"){
                assert.equal(m,"list");
                stores.push(a);
                restoreList(a);
                return;
            }
            if(name in state){assert.equal(m,"int");state[name]=a[0];return;}
            if(/^param\d+$/.test(name)){
                assert.equal(m,"set");
                live[Number(name.slice(5))]=a[0];
                return;
            }
            if (name!=="face") return;
            if (m==="values") panelUpdates++;
            ui[m](...a);
        }
    };}}});
vm.runInContext(boxes.ctrl.code,ctrl);
vm.runInContext('phase="ready"',ctrl);
ui.status("ready");
ctrl.syncPlugin();
assert.deepEqual(host.filter(a=>a[1]==="param").map(a=>a[2]),[16,2,3,4,5,6,0,1,13,14,15]);
assert.equal(pending.size,1,"Read UADx calibration after loading");
assert.equal(panelUpdates,1,"Recall renders all restored controls together");
ctrl.edited(4,ctrl.toPlugin(4,live[4]));
assert.equal(panelUpdates,1,"Skip panel messages for unchanged echoes");
ctrl.control(5,3);
assert.equal(pending.size,1,"Cal Level alone keeps the existing read");
ctrl.control(5,1);
assert.equal(boxes.readerInbox.text,"receive");
assert.equal(patch.boxes.find(r=>r.box.id==="readerMessage").box.text,"prepend readerMessage");
assert.equal(boxes.maxHostControl.numinlets,4);
assert.equal(boxes.stateReader.text,boxes.maxPlugin.text);
assert.equal(boxes.stateReader.saved_object_attributes.parameter_enable,1);
const readerState=boxes.stateReader.saved_attribute_attributes.valueof;
assert.equal(readerState.parameter_type,3);
assert.equal(readerState.parameter_invisible,2,"Reader loads and unloads must stay out of Undo");
assert.notEqual(readerState.parameter_longname,boxes.maxPlugin.saved_attribute_attributes.valueof.parameter_longname);
const readerWires=patch.lines.map(l=>l.patchline).filter(l=>
    [l.source[0],l.destination[0]].includes("stateReader"));
assert.equal(readerWires.length,1,"State reader must have no audio connections");
assert.deepEqual(readerWires[0].source,["stateReader",3]);
assert.deepEqual(readerWires[0].destination,["maxHostControl",3]);
for(let i=0;i<17;i++){
    const p=defs[i];
    for(const n of [p.low,p.initial,p.high])
        assert(Math.abs(ctrl.toLive(i,ctrl.toPlugin(i,n))-n)<1e-6);
}
assert.deepEqual([.25,.5,.75].map(x=>ctrl.toLive(0,x)),[-6,0,12]);
assert.deepEqual([.25,.5,.75].map(x=>ctrl.toLive(1,x)),[-12,0,6]);
function paint(){labels.length=0;ui.paint();return labels.includes("BYPASSED");}
assert(!paint());
ui.onclick(40,12);ui.onclick(340,12);ui.onclick(45,34);
assert.deepEqual(clicks,[[0,"action"],[0,"toggleSecondary"],[0,"toggleSecondary"]]);
ui.secondaryview(1);g.size=[800,169];
ctrl.control(3,3);paint();
assert(labels.includes("AES · 60 Hz"));
ctrl.control(6,1);paint();
assert(labels.includes("AES · 50 Hz"));
for(const name of ["AUTO CAL","HUM","HISS","REPRO EQ","SYNC EQ","BIAS"])assert(labels.includes(name));
ctrl.control(2,0);assert(paint());
ctrl.pluginBypass(1);ctrl.control(2,3);assert(paint());
ctrl.control(3,0);ctrl.pluginBypass(0);assert(paint());
ctrl.control(3,2);assert(!paint());
ui.secondaryview(0);ui.layoutmode(1);g.size=[224,169];
ctrl.control(4,3);
for(const t of [...pending])t.run();
const reads=()=>host.filter(a=>a[1]==="readProcessor");
assert.equal(reads().length,1,"Rapid changes must share one read");
const first=reads()[0][2];
let hiddenRepaints=0;
g.redraw=()=>hiddenRepaints++;
ctrl.edited(8,.42);
assert.equal(stores.length,0);
runTurns();
assert.equal(stores.length,1,"Native manual trim goes to the stored list");
assert.equal(hiddenRepaints,0,"Hidden trims stay current without redrawing the reel");
assert.equal(vm.runInContext("v[8]",ui),.42);
assert.equal(live[8],.42*15.5);
const before=host.length;
ctrl.edited(8,.42);
runTurns();
assert.equal(host.length,before);
assert.deepEqual(writes,[]);
// UADx 1.5.21 sends these values before its GP9 selector event at 15 IPS.
// The following explicit readback must not create another Live edit.
const reports=[[7,.219970703125],[11,.3499755859375],[12,.879974365234375],
    [9,.3499755859375],[10,.879974365234375],[8,.732696533203125],[4,1]];
ctrl.control(4,0);
for (const [i,n] of reports) ctrl.edited(i,n);
runTurns();
assert.equal(stores.length,1,"Native calibration is display-only, including trim-first reports");
assert.deepEqual(writes,[4]);
const count=writes.length;
for (const [i,n] of reports) ctrl.edited(i,n);
assert.equal(writes.length,count);
assert.equal(live[7],2.19970703125);
assert.equal(live[8],11.356796264648438);
assert.equal(live[4],3);
paint();
for(const s of ["THRU","INPUT","SYNC","REPRO","GP9","TAPE","CAL","OUTPUT","IPS","Expand"])
    assert(labels.includes(s),s);
assert(!labels.includes("Path") && !labels.includes("Secondary ▶"));
assert(!pending.size,"No animation timer in the overview");
ui.onclick(60,12);assert.deepEqual(clicks.at(-1),[0,"wrapperLayout",0]);
ctrl.control(16,0);ctrl.control(4,0);assert.equal(pending.size,0);
// Simulate a delayed processor readback and subsequent controller echoes.
const runTasks=()=>{for(const t of [...pending])t.run();};
const snapshot=()=>Array.from(vm.runInContext("values.slice()",ctrl));
const match=()=>{runTasks();return reads().at(-1)[2];};
ctrl.control(16,1);
ctrl.control(3,3);
ctrl.control(4,3);
const id=match();
const actual=snapshot();
ctrl.control(5,3); // A later Cal Level edit must not cancel the pending read.
actual.splice(7,6,.05499267578125,.820892333984375,.3499755859375,.949981689453125,.3499755859375,.949981689453125);
const old=live.slice();
ctrl.processorValues(first,...actual);
assert.deepEqual(live,old,"Discard a late reply even if selectors match");
ctrl.processorValues(id,...actual.map((n,i)=>i===4?0:n));
assert.deepEqual(live,old,"Reject stale reads and retry");
assert.equal(match(),id);
const sent=host.filter(a=>a[1]==="param").length;
ctrl.processorValues(id,...actual);
for(let i=7;i<=12;i++){
    assert.equal(live[i],ctrl.toLive(i,actual[i]));
    ctrl.edited(i,actual[i]);
}
runTurns();
assert.equal(stores.length,1,"Processor readback and subsequent echoes must not enter Undo");
assert.equal(host.filter(a=>a[1]==="param").length,sent,"No trim echo to the audio plug-in");
ctrl.control(4,0);
const manual=match();
const later=snapshot();
ctrl.control(8,.5*15.5);
ctrl.processorValues(manual,...later);
assert.equal(snapshot()[8],.5,"A newer manual edit wins");
ctrl.control(4,1);
const off=match();
ctrl.control(16,0);
ctrl.processorValues(off,...later);
assert(!pending.size);
assert.equal(snapshot()[8],.5);
runTurns();

// Model Max's mousefilter outlet and the deferred pattr outlet. The actual
// mouse and Live Undo stack are exercised separately in the host.
function move(i,v){live[i]=v;ctrl.control(i,v);}
move(16,1);
move(4,3);
move(3,3);
move(6,0);
const ready=match();
ctrl.processorValues(ready,...snapshot().map((n,i)=>trimSlots.includes(i)?actual[i]:n));
const initialTrims=live.slice(7,13), previous=state.trimEdits;
const sentBefore=host.length, storedBefore=stores.length;
press();
for(let step=1;step<=24;step++)move(11,3.5+step/8);
assert.equal(snapshot()[11],.65);
assert.equal(host.slice(sentBefore).filter(a=>a[1]==="param" && a[2]===11).length,24);
assert.equal(stores.length,storedBefore,"No storage while dragging");
lift();runTurns();
assert.equal(stores.length,storedBefore+1);
const saved=state.trimEdits;
assert.deepEqual(saved,[state.trimRevision,-1,-1,-1,-1,.65,-1]);
restoreList(previous);runTurns();
assert.deepEqual(live.slice(7,13),initialTrims,"Undo restores UADx calibration");
restoreList(saved);runTurns();
assert.equal(live[11],6.5);
move(8,7.75);runTurns();
assert.equal(state.trimEdits[5],.65,"A second trim preserves the first");
assert.equal(state.trimEdits[2],.5);

// Freeze the source of calibration, switch tape and IPS with Auto Cal off,
// then reload. Only the two saved overrides should be sent to UADx.
move(16,0);
move(4,1);move(3,2);move(6,1);
assert.equal(state.calibrationSource,16,"Retain GP9 at 30 IPS, NAB while Auto Cal is off");
assert.equal(pending.size,0);
const start=host.length;
ctrl.syncPlugin();
assert.equal(pending.size,1);
const replay=host.slice(start).filter(a=>a[1]==="param").map(a=>a.slice(2));
assert.deepEqual(replay.slice(0,5),[[16,1],[3,1],[4,1],[6,0],[16,0]]);
assert.deepEqual(replay.filter(([i])=>[3,4,6].includes(i)).slice(3),[[3,2/3],[4,1/3],[6,1]]);
assert.deepEqual(replay.filter(([i])=>trimSlots.includes(i)),[[8,.5],[11,.65]]);
ctrl.processorValues(match(),...snapshot());
assert.equal(live[11],6.5);
assert.equal(live[8],7.75);
press();move(7,3.4);
const countBefore=stores.length;
move(16,1);
lift();runTurns();
assert.equal(stores.length,countBefore,"Release cannot commit a pre-calibration value");
assert.deepEqual(Array.from(ctrl.manualValues()).slice(1),Array(6).fill(-1));
const next=match();
ctrl.processorValues(next,...snapshot());
const again=host.length;
ctrl.syncPlugin();
assert(!host.slice(again).some(a=>a[1]==="param" && trimSlots.includes(a[2])),
    "An old manual list cannot override a newer calibration on reload");
ctrl.processorValues(match(),...snapshot());
assert.equal(stores.length,countBefore);
console.log("Studer controls, isolated calibration readback, bypass, reel and compact view passed.");
console.log("Studer trim release, Undo/Redo, selective recall and Auto Cal source passed.");

// Exercise the cached drawing path too. At 45 degrees Max's rectangular
// image_surface_draw shortcut collapses a square along one diagonal.
let builds=0, composites=0;
class MGraphics {
    constructor(){builds++;return g;}
}
g.image_surface_draw=()=>assert.fail("Rotated layers must use the current transform");
g.set_source_surface=()=>{composites++;};
const cached=vm.createContext({Task,mgraphics:g,MGraphics,Image:class {},outlet(){}});
vm.runInContext(entries.get(boxes.face.filename).toString(),cached);
g.size=[400,169];
cached.paint();
const initialBuilds=builds;
for(const a of [Math.PI/4,Math.PI/2,5.75]) {
    vm.runInContext("angle="+a,cached);
    cached.paint();
}
assert(initialBuilds>0 && composites>initialBuilds);
assert.equal(builds,initialBuilds,"A rotating reel must reuse its artwork");
cached.notifydeleted();

// Load during playback, then drive the actual shared meter observer and the
// panel's one-shot frame timer with a deterministic clock.
let now=1000, redraws=0;
ui.Date={now:()=>now};
g.redraw=()=>redraws++;
const angle=()=>vm.runInContext("angle",ui);
const play=value=>transportChanged(["is_playing",value]);
function frame(){
    const previous=angle(), before=redraws;
    assert.equal(pending.size,1);
    now+=42;
    for (const timer of [...pending]) timer.run();
    assert.equal(redraws,before+1);
    paint();
    return angle()-previous;
}
ctrl.control(16,0);
ctrl.control(3,1);
ui.layoutmode(0);
ui.status("loading");
ctrl.watchTransport();
paint();
assert.equal(pending.size,0);
ui.status("ready");
paint();
const slow=frame();
assert(slow<0,"The reel must turn counterclockwise");
ctrl.control(3,2);
assert(Math.abs(frame()-2*slow)<1e-8);
ctrl.control(3,3);
assert(Math.abs(frame()-4*slow)<1e-8);
play(0);
assert.equal(pending.size,0,"Stop cancels the pending frame immediately");
const stoppedAt=angle();
now+=3000;
paint();
assert.equal(pending.size,0);
const beforePlay=redraws;
play(1);
assert.equal(redraws,beforePlay+1);
paint();
assert.equal(angle(),stoppedAt,"Resuming must not count time spent stopped");
assert(frame()<0);
for(const [stop,start] of [
    [()=>ctrl.pluginBypass(1),()=>ctrl.pluginBypass(0)],
    [()=>ctrl.control(2,0),()=>ctrl.control(2,3)],
    [()=>ctrl.control(3,0),()=>ctrl.control(3,2)],
    [()=>ui.layoutmode(1),()=>ui.layoutmode(0)]
]){
    stop();
    paint();
    assert.equal(pending.size,0,"Bypass, Thru, IPS Off and Collapse stop the reel");
    start();
    paint();
    assert(frame()<0);
}
assert.equal(transportReads,1,"The reel must not poll Live");
ui.notifydeleted();
assert.equal(pending.size,0);
console.log("Studer reel direction, IPS ratios, shared transport, stop and resume passed.");
