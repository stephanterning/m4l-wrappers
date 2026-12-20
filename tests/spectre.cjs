const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const base = process.argv[2] || path.join(__dirname,'../dist/v2/Spectre Wrapper V2.amxd');
const b = fs.readFileSync(base), archive = b.subarray(32);
assert.equal(b.readUInt32LE(28),archive.length);
const entries = new Map();
function chunks(buf) {
    const result = [];
    for(let i=0;i<buf.length;) {
        const size=buf.readUInt32BE(i+4);
        assert(size>=8 && size<=buf.length-i);
        result.push([buf.toString('ascii',i,i+4),buf.subarray(i+8,i+size)]); i+=size;
    }
    return result;
}
const table=chunks(archive.subarray(archive.readUInt32BE(12)))[0];
assert.equal(table[0],'dlst');
for(const [type,entry] of chunks(table[1])) {
    const tags=Object.fromEntries(chunks(entry));
    const name=tags.fnam.toString().replace(/\0+$/,'');
    const offset=tags.of32.readUInt32BE(), size=tags.sz32.readUInt32BE();
    entries.set(name,archive.subarray(offset,offset+size));
}
const patch=JSON.parse(entries.get(path.basename(base)).toString().replace(/\0+$/,'')).patcher;
const boxes=Object.fromEntries(patch.boxes.map(({box:b})=>[b.varname,b]));
const ids=new Set(patch.boxes.map(({box})=>box.id));
for(const {patchline:l} of patch.lines) assert(ids.has(l.source[0]) && ids.has(l.destination[0]));
const assets=[...entries.keys()];
assert(boxes.maxPlugin.text.startsWith('vst~ 2 2 @prefer VST3'));
assert(boxes.driveRamp.patcher && boxes.wrapperOutput.patcher);
for(const box of Object.values(boxes)) {
    if(['jsui','v8ui'].includes(box.maxclass)) assert(assets.includes(box.filename));
    if(box.jspainterfile) assert(assets.includes(box.jspainterfile));
}
const values={}, ui=[],commands=[];
let latency;
let ctx;
const objects = new Map();
for(const [key,b] of Object.entries(boxes)) {
    values[key]=b.saved_attribute_attributes?.valueof?.parameter_initial?.[0]??0;
    objects.set(key,{
        getvalueof:()=>values[key],setboxattr(attr,value){this[attr]=Array.from(value)},message:(msg,...args)=>{
            if(key==='init'){ ui.push([key,msg,...args]);return;}
            if(key==='face'||key.endsWith('Meter')) {ui.push([key,msg,...args]);return;}
            if(msg==='set'||msg==='int'||msg==='float') values[key]=args[0];
            if((msg==='int'||msg==='float')&&/^param\d+$/.test(key)) ctx.control(Number(key.slice(5)),args[0]);
            if(msg==='float' && key==='postOutput')ctx.outputTrim(args[0]);
        }
    });
}
const patcher={bringtofront:o=>assert.ok([...objects.values()].includes(o)),getnamed:n=>objects.get(n),getattr:k=>latency,setattr:(k,v)=>latency=v};
let clock=0;
const timers=new Map();
class Task {
    constructor(fn){this.fn=fn;}
    schedule(ms){if(ms===0)this.fn();else timers.set(this,clock+ms);}
    cancel(){timers.delete(this);}
    repeat(){}
}
function advance(ms){
    const end=clock+ms;
    while(true){
        const next=[...timers].sort((a,b)=>a[1]-b[1])[0];
        if(!next || next[1]>end)break;
        clock=next[1];timers.delete(next[0]);next[0].fn();
    }
    clock=end;
}
class LiveAPI {constructor(){this.id=1;}get(){return 0;}}
ctx=vm.createContext({patcher,Task,LiveAPI,outlet:(n,...args)=>commands.push(args),Date,Math});
vm.runInContext(boxes.ctrl.code,ctx);
ctx.load();
assert.deepEqual(commands.at(-1),['load']);
ctx.initialized();ctx.ready();
// Inserting a device must leave only Live's own Undo step.
assert.ok(!commands.some(c=>c[0]==='snapshot'),'a new instance saved its bank');
// The host brings an untracked vendor window to the front.
ctx.action();
assert.deepEqual(commands.at(-1),['openPlugin']);
assert.doesNotMatch(boxes.maxHostControl.code,/checkEditorWindow|editorWindow/);
if(boxes.spectreView){
    assert.deepEqual(boxes.spectreView.restore,[0]);
    assert.equal(values.spectreView,0);
    assert.deepEqual(ui.filter(m=>m[1]==='setwidth'),[['init','setwidth',948]]);
    ctx.spectreLayout(1);
    assert.equal(values.spectreView,1);
    assert.deepEqual(objects.get('face').presentation_rect,[0,0,224,169]);
    assert.deepEqual(ui.filter(m=>m[1]==='setwidth').at(-1),['init','setwidth',224]);
    ctx.expand();
    assert.equal(values.spectreView,0);
    assert.deepEqual(objects.get('face').presentation_rect,[136,0,610,169]);
    assert.equal(objects.get('collapseButton').hidden,false);
    assert.deepEqual(ui.filter(m=>m[1]==='setwidth').at(-1),['init','setwidth',948]);
}
// The same label position maps to different persistent parameters on each inspector page.
const inspector = vm.createContext({mgraphics:{init(){},redraw(){}},
    outlet:(_, selector, base)=>ctx[selector](base)});
vm.runInContext(entries.get(boxes.face.filename).toString(),inspector);
for (const [name, box] of Object.entries(boxes)) objects.get(name).hidden = Boolean(box.hidden);
inspector.status("ready");
const activeTargets = () => Object.keys(boxes).filter(k=>/^param[0-9]+$/.test(k) && boxes[k].presentation &&
    !objects.get(k).hidden).map(k=>Number(k.slice(5))).sort((a,b)=>a-b);
for (const [global, band, expected] of [[false,2,12],[false,0,0],[true,0,30],[false,1,6],[false,3,18],[false,4,24]]) {
    inspector.setView(global,band);
    const slots = global ? [30,31,32,34,35,36] : [0,1,2,3,4,5].map(i=>expected+i);
    assert.deepEqual(activeTargets(),slots);
    inspector.layoutmode(1); assert.deepEqual(activeTargets(),[]);
    inspector.layoutmode(0); assert.deepEqual(activeTargets(),slots);
}
inspector.status("loading");
assert.deepEqual(activeTargets(),[]);
if(boxes.spectreView){
    const events=[];
    const face=vm.createContext({mgraphics:{size:[224,169],init(){},redraw(){}},outlet:(_,s,...a)=>events.push([s,...a])});
    vm.runInContext(entries.get(boxes.face.filename).toString(),face);
    face.status("ready");face.layoutmode(1);events.length=0;
    for(const [x,y] of [[15,14],[130,15],[112,80],[28,157],[180,157]])face.onclick(x,y,1);
    assert.deepEqual(events,[["action"],["expand"],["expand"],["expand"]]);
    assert.ok(Math.abs((face.plot.right-face.plot.left)/(face.plot.bottom-face.plot.top)-385/104)<1e-10);
    face.param(7,.5);face.ondrag(100,50,1);face.layoutmode(0);
    assert.equal(face.values[7],.5);
    ctx.spectreLayout(1);ctx.initialized();assert.equal(objects.get("preDrive").hidden,true);
    ctx.expand();ctx.initialized();assert.equal(objects.get("preDrive").hidden,false);
}
const initial=commands.filter(c=>c[0]==='param').slice(-39);
assert.equal(initial.length,39);
assert.deepEqual(initial[34],['param',34,.5]);assert.deepEqual(initial[35],['param',35,1]);
const lastParam=slot=>commands.findLast(c=>c[0]==='param'&&c[1]===slot);
for(let i=0;i<39;i++) {
    const d=boxes['param'+i].saved_attribute_attributes.valueof;
    const raw=d.parameter_enum?(ctx.toPlugin(i,values['param'+i])>=.5?0:1):.72;
    ctx.param(i,raw);
    const last=commands.filter(c=>c[0]==='param').at(-1);
    assert.equal(last[1],i);assert(Math.abs(last[2]-raw)<1e-12);
}
// A macro assigned on another page must still reach the original VST3 slot.
inspector.status("ready");
for (let band=0; band<5; band++) {
    inspector.setView(true,band);
    for (const offset of [3,4,5]) {
        const slot = 6*band+offset;
        const choices = boxes["param"+slot].saved_attribute_attributes.valueof.parameter_enum;
        for (let value=0; value<choices.length; value++) {
            ctx.control(slot,value);
            assert.deepEqual(lastParam(slot),["param",slot,value/(choices.length-1)]);
        }
        assert.equal(objects.get("param"+slot).hidden,true);
    }
    inspector.setView(false,band);
    for (const slot of [34,35,36]) {
        ctx.control(slot,1);
        assert.deepEqual(lastParam(slot),["param",slot,slot===35?1:0.5]);
        assert.equal(objects.get("param"+slot).hidden,true);
    }
}
objects.get("postOutput").message("float",-12);ctx.driveLinkChanged(1);ctx.drive(24);ctx.drive(6);
assert.equal(values.postOutput,-12);
assert.equal(values.compensationReadout, '-6.0 dB');
assert.deepEqual(commands.filter(c=>c[0]==='output').at(-1),["output",-12]);
assert.deepEqual(commands.filter(c=>c[0]==='compensate').at(-1),["compensate",1]);
ctx.setPlaying(true);
ctx.levels(1,1,1,-13,-8,-1,-12.95,-8.1,-.75,vm.runInContext('matchRevision',ctx));
assert.deepEqual(ui.at(-1),['outputMeter','available',0,0,1]);
ctx.gainmatch(2);assert.equal(values.postOutput,-12.25);assert.deepEqual(commands.at(-1),['metering',5]);
const oldEpoch=vm.runInContext('epoch',ctx);
ctx.levels(oldEpoch,1,1,-24,-24,-24,-12,-12,-12,vm.runInContext('matchRevision',ctx));
assert.deepEqual(ui.at(-1),['outputMeter','available',1,1,1]);
ctx.latency(64);assert.equal(latency,64);
assert.deepEqual(ui.findLast(m=>m[1]==='available'),['outputMeter','available',0,0,0]);
assert.equal(vm.runInContext('epoch',ctx),oldEpoch+1);
ctx.latency(64);
assert.equal(vm.runInContext('epoch',ctx),oldEpoch+1);
ctx.levels(oldEpoch,1,1,-24,-24,-24,-12,-12,-12,vm.runInContext('matchRevision',ctx));
ctx.gainmatch(2);
assert.equal(values.postOutput,-12.25,"A latency change must discard stale peak measurements");
const auditionMessages = [];
const host = vm.createContext({Task, outlet:(index,...message)=>auditionMessages.push([index,...message])});
vm.runInContext(boxes.maxHostControl.code, host);
vm.runInContext('phase = "ready"; mapping[38] = 39; inverse[39] = 38;', host);
host.param(38, 1);
assert.ok(auditionMessages.some(e => e[0] === 3 && e[1] === 'deltaBypass' && e[2] === 1));
host.parameterChanged(39, 0);
assert.ok(auditionMessages.some(e => e[0] === 3 && e[1] === 'deltaBypass' && e[2] === 0));
const clickAudition = value => {
    const beforeClick = commands.length;
    values.deltaListen = value;
    ctx.audition(value);
    const command = commands.slice(beforeClick).find(([selector])=>selector === 'audition');
    if (command) host.audition(command[1]);
};
const offerMatch = () => ctx.levels(vm.runInContext('epoch',ctx),1,1,-18,-18,-18,-12,-12,-12,
    vm.runInContext('matchRevision',ctx));
const matchAvailability = () => ui.findLast(([name, message]) => name === 'outputMeter' && message === 'available');
offerMatch();
assert.deepEqual(matchAvailability(), ['outputMeter', 'available', 1, 1, 1]);
clickAudition(1);
assert.deepEqual(auditionMessages.at(-1), [3, 'audition', 1]);
offerMatch();
assert.deepEqual(matchAvailability(), ['outputMeter', 'available', 0, 0, 0]);
const trimWhileAuditioning = values.postOutput;
ctx.gainmatch(0);
assert.equal(values.postOutput, trimWhileAuditioning);
clickAudition(0);
assert.deepEqual(auditionMessages.at(-1), [3, 'audition', 0]);
offerMatch();
assert.deepEqual(matchAvailability(), ['outputMeter', 'available', 1, 1, 1]);
clickAudition(1);
const beforeReload = commands.length;
ctx.load();
assert.deepEqual(commands.slice(beforeReload).find(([selector])=>selector === 'audition'), ['audition', 0]);
assert.equal(values.deltaListen, 1);
const messagesBeforeLoadingClick = commands.length;
ctx.audition(1);
assert.equal(commands.length, messagesBeforeLoadingClick);
ctx.ready();
assert.deepEqual(commands.slice(messagesBeforeLoadingClick).find(([s])=>s==='audition'), ['audition',1]);
clickAudition(0);
console.log('Frozen archive, portable DSP, outer panel, all 39 parameter round trips, menu, independent Post Gain and output compensation, Gain Match threshold/reset and latency notification passed.');
// Exercise the same warning queue used by multiple devices in one Live Set.
class Dictionary {
    constructor(){this.values=new Map();}
    set(k,v){this.values.set(k,v);} contains(k){return this.values.has(k);}
    get(k){return this.values.get(k);} remove(k){this.values.delete(k);}
    getkeys(){return Array.from(this.values.keys());} clear(){this.values.clear();}
}
const trackAPI=class {constructor(){this.type='Track';this.id=777;}get(){return 'Bass';}};

for (const extraTracks of [false, true]) {
    timers.clear();
    ctx=vm.createContext({patcher,Task,LiveAPI:trackAPI,Dict:Dictionary,Date:{now:()=>clock},Math,
        outlet:(n,...args)=>commands.push(args)});
    vm.runInContext(boxes.ctrl.code,ctx);
    ctx.load();ctx.missing();
    const before = values.param1;
    ctx.param(1, .99);
    assert.equal(values.param1, before, 'An unavailable panel cannot edit a Live parameter');
    if (extraTracks) vm.runInContext('queue.set("d778",JSON.stringify([pluginName,"MIX PRE-MASTER",""])); queue.set("d779",JSON.stringify([pluginName,"Bass",""]))',ctx);
    vm.runInContext('queue.set("last",String(Date.now()-1500))',ctx);
    ctx.flush();
    const names = extraTracks ? 'Bass\nMIX PRE-MASTER' : 'Bass';
    assert.deepEqual(commands.at(-1), ['symbol',
        'Wavesfactory Spectre (VST3) was not found.\n\nTracks:\n' + names +
        '\n\nAudio passes through dry. Check the VST3 installation, then reopen this Live Set to restore your settings.']);
}
// A class or parameter mismatch is distinct from a missing plug-in. Group distinct causes by track.
timers.clear();
ctx=vm.createContext({patcher,Task,LiveAPI:trackAPI,Dict:Dictionary,Date:{now:()=>clock},Math,
    outlet:(n,...args)=>commands.push(args)});
vm.runInContext(boxes.ctrl.code,ctx);
ctx.load(); ctx.loaderror('The expected VST3 plug-in could not be loaded.');
vm.runInContext('queue.set("d778",JSON.stringify([pluginName,"Lead","Cannot map the required VST3 parameter: Effect (expected ID 1)."]))',ctx);
vm.runInContext('queue.set("d780",JSON.stringify(["Soundtoys Decapitator","Drums","Could not load the VST3."]))',ctx);
const warningsBefore=commands.filter(msg=>msg[0]==='symbol').length;
advance(650);
assert.equal(commands.filter(msg=>msg[0]==='symbol').length,warningsBefore+1);
const loadWarning=commands.at(-1)[1];
assert(loadWarning.includes('An error occurred while loading Wavesfactory Spectre (VST3).'));
assert(loadWarning.includes('The expected VST3 plug-in could not be loaded.\n\nTracks:\nBass'));
assert(loadWarning.includes('Effect (expected ID 1).\n\nTracks:\nLead'));
assert(loadWarning.includes('Soundtoys Decapitator (VST3).\nCould not load the VST3.\n\nTracks:\nDrums'));
assert(!loadWarning.includes('was not found'));
const overlay=objects.get('warningOverlay');
assert.equal(overlay.hidden,false);
const modalCount=()=>commands.filter(msg=>msg[0]==='symbol').length;
const lastStatus=()=>ui.filter(msg=>msg[0]==='face' && msg[1]==='status').at(-1)[2];
const initialModals=modalCount();
const initialCount=commands.length;
ctx.action();ctx.initialized();advance(20000);
assert.equal(typeof ctx.retry,'undefined');
assert.equal(lastStatus(),'loaderror');
assert.equal(modalCount(),initialModals);
assert(!commands.slice(initialCount).some(c=>['load','openPlugin'].includes(c[0])));
assert.equal(overlay.hidden,false);
assert.ok(loadWarning.includes('reopen this Live Set'));
ctx=vm.createContext({patcher,Task,LiveAPI,Dict:Dictionary,Date:{now:()=>clock},Math,
    outlet:(n,...args)=>commands.push(args)});
vm.runInContext(boxes.ctrl.code,ctx);
ctx.initialized();ctx.ready();
assert.equal(overlay.hidden,true);assert.equal(overlay.ignoreclick,true);
assert(ui.some(e=>e[0]==='face' && e[1]==='status' && e[2]==='ready'));
if (boxes.maxPlugin) {
    // The wrapper does not track the vendor window. An edit there makes a settled level report stale.
    ctx.syncGains();
    ctx.setPlaying(true);
    const revision = vm.runInContext('matchRevision',ctx);
    const epoch = vm.runInContext('epoch',ctx);
    const before = values.postOutput;
    const report = rev => ctx.levels(epoch,1,1,-18,-18,-18,-12,-12,-12,rev);
    ctx.edited(7,.9);
    report(revision); // A settled packet queued before the edit.
    for (const row of [0,1,2]) ctx.gainmatch(row);
    assert.equal(values.postOutput,before);
    report(vm.runInContext('matchRevision',ctx));
    ctx.gainmatch(0);
    assert.equal(values.postOutput,before-6);
    assert.equal(lastStatus(), 'ready');
    assert.equal(overlay.hidden, true);
    assert.equal(overlay.ignoreclick, true);
}
console.log('Track-named English missing warning, dry failure and fresh instance routing passed.');

// Vendor editor edits reach Live's saved value at once, without a scheduler tick or a bank.
{
    const live=[0,0],auto=[0,0],writes=[];
    class ParamAPI {
        constructor(_,path){this.id=path==="this_device"?1:Number(path.split(" ")[1]);}
        get(name){
            if(name==="parameters")return ["id",101,"id",102];
            const i=this.id-101;
            if(name==="name")return ["Band 3 Gain","Band 4 Gain"][i];
            if(name==="value")return live[i];
            if(name==="automation_state")return auto[i];
        }
        set(name,v){assert.equal(name,"value");live[this.id-101]=v;writes.push(this.id);}
    }
    const turns=[];
    const local=vm.createContext({patcher:{...patcher,getnamed:n=>n==="bankTurn"?{message:m=>turns.push(m)}:patcher.getnamed(n)},
        Task,LiveAPI:ParamAPI,outlet:(n,...args)=>commands.push(args)});
    vm.runInContext(boxes.ctrl.code,local);
    vm.runInContext('phase="ready"',local);
    values.param13=0;values.param19=0;auto[1]=1;
    const before=commands.length;
    local.edited(13,.3);local.edited(13,.5);local.edited(19,.2);
    assert.deepEqual(turns,[]);
    // Like a direct VST3, a vendor edit takes over automation.
    assert.deepEqual(writes,[101,101,102]);assert.equal(live[0],6);assert.ok(Math.abs(live[1]-2.4)<1e-9);
    assert.ok(!commands.slice(before).some(c=>c[0]==='snapshot'));
    console.log("Vendor editor changes reach Live's saved value without a bank or advancing audio time.");
}
