const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");

const events = [];
const jobs = [];
class Task {
    constructor(run) { this.run = run; }
    schedule(ms) { this.cancel(); this.ms = ms; jobs.push(this); }
    cancel() { const i = jobs.indexOf(this); if (i >= 0) jobs.splice(i, 1); }
}
const files = new Map();
class File {
    constructor(key, mode) { this.key = key; this.isopen = mode === "write" || files.has(key); this.position = 0; }
    get eof() { return (files.get(this.key) || []).length; }
    set eof(n) { files.set(this.key, (files.get(this.key) || []).slice(0,n)); }
    readbytes(n) { return files.get(this.key).slice(0,n); }
    close() {}
}
const product = {id: 17, cid:"0123456789ABCDEF0123456789ABCDEF", name:"Fixture", parameters:["Gain","Quality"],
    latencyParameters:["Quality"]};
let pluginLatency = 60;
let installed = true, wrong = false, missingParameter = false;
function exportHeader(cid = product.cid) {
    return [...Buffer.from("VST3"),1,0,0,0,...Buffer.from(wrong ? "X".repeat(32) : cid),...Array(8).fill(0)];
}
const turns=[];
const globals = {Task, File, product, patcher:{getnamed(name){
    if(name==="hostTurn")return {message:method=>turns.push(method)};
    return {getattr(){return installed ? ["C74_VST3:/Fixture",17]:null;}};
}},
    outlet(out, op, ...args) {
        events.push([out,op,...args]);
        if (out !== 0) return;
        if (op === "get" && args[0] === -10) context.parameterChanged(-10, pluginLatency);
        if (op === "params") {
            context.inlet = 1;
            for (const name of missingParameter ? ["Gain"] : ["Quality","Gain"]) { context.messagename=name;context.anything(); }
            context.inlet = 0;
        }
        if (op === "write") files.set(args[0],exportHeader());
    }};
const source = fs.readFileSync(path.join(__dirname, "../../host/adapter.js"), "utf8");
function instantiate(overrides = {}) {
    const instance = vm.createContext({...globals,...overrides});
    vm.runInContext(source, instance);
    return instance;
}
let context = instantiate();
function drainUI(){while(turns.length) context[turns.shift()]();}
function drain(){ drainUI(); while(jobs.length) { jobs.shift().run(); drainUI(); } }
function reset(){events.length=0;}
function was(out,op,...args) {return events.some(e=>JSON.stringify(e)===JSON.stringify([out,op,...args]));}
context.load();
drainUI();
assert.ok(was(1,"ready") && was(3,"wet",1) && was(1,"latency",60) && was(3,"latency",60));
assert.deepEqual(jobs.map(j=>j.ms), [250], "Only the shared startup latency check remains");
drain();
assert.ok(!events.some(e=>e[1]==="read"||e[1]==="plug_vst3"),"Do not reload a matching instance");
assert.ok([...files.values()].every(f=>!f.length),"No vendor payload left in the scratch file");
reset();context.compensate(1);context.output(-3);
assert.deepEqual(events,[[3,"compensate",1],[3,"output",-3]]);
reset();context.param(0,.4);assert.ok(was(0,[2,.4]));
assert.ok(!was(0, "get", -10));
context.param(0, .5);
context.param(0, .6);
assert.equal(jobs.length, 1);
pluginLatency = 48; // A future plug-in version adds lookahead to an existing control.
drain();
assert.ok(was(1, "latency", 48));
pluginLatency = 60;
context.refreshLatency();
drain();
reset();
context.param(1, 1);
assert.ok(was(0, "get", -10) && !was(1, "latency", 60));
pluginLatency = 64; // The processor applies Quality on the next audio block.
drain();
assert.ok(was(1, "latency", 64));
reset();
pluginLatency = 0;
context.parameterChanged(1, 0); // A mode change from the vendor editor.
assert.ok(was(1, "latency", 0), "Publish the new delay before deferred work runs");
drain();
assert.deepEqual(events.filter(e=>e[1]==="latency"),[[3,"latency",0],[1,"latency",0]]);
reset();
pluginLatency = 60;
context.refreshLatency(); // DSP rate change.
assert.ok(was(1, "latency", 60));
drain();

// Every device uses the same refresh points, including a late latency change
// first visible when audition starts. The DSP and Live must agree before the fade.
reset();
pluginLatency = 65536;
context.audition(1);
assert.deepEqual(events.filter(e=>e[0]!==0), [[3,"latency",65536],[1,"latency",65536],[3,"audition",1]]);
drain();
reset();
context.audition(0);
assert.deepEqual(events, [[3,"audition",0]]);
reset();
for (const value of [-1, 0.125, NaN, Infinity, 65536]) context.parameterChanged(-10,value);
assert.deepEqual(events, []);
context = instantiate();
pluginLatency = 0;
context.load();drainUI();
context.param(1, .5);
assert.ok(was(3,"wet",1));
assert.deepEqual(jobs.map(j=>j.ms), [250]);
reset();
pluginLatency = 60;
drain();
assert.ok(was(3,"latency",60) && was(1,"latency",60));
assert.equal(jobs.length,0);
reset();
context.param(0,.3);
assert.deepEqual(jobs.map(j=>j.ms), [50]);
drain();
assert.ok(!events.some(e=>e[1]==="latency"), "Unchanged latency must not reset meters");
reset();
pluginLatency = 64;
context.metering(3);
assert.ok(was(3,"latency",64) && was(1,"latency",64), "Correct a late report on playback");
drain();
for(const failure of ["absent","wrong","missing parameter"]){
    reset();
    installed=failure!=="absent"; wrong=failure==="wrong"; missingParameter=failure==="missing parameter";
    context=instantiate();
    context.load();drain();
    assert.ok(was(3,"wet",0) && !was(3,"wet",1) && !was(1,"ready"),failure);
    assert.ok(failure==="absent" ? was(1,"missing") : events.some(e=>e[1]==="loaderror"));
    assert.ok(!events.some(e=>["scan","read"].includes(e[1])));
    reset();context.openPlugin();context.load();drain();
    assert.deepEqual(events,[],"A failed instance stays dry until the Set reopens");
}
// On a fresh instance Max may complete discovery after the first UI turn.
installed=wrong=missingParameter=false;
context=instantiate();context.load();drainUI();
assert.ok(was(0,"plug_vst3","Fixture") && !was(1,"ready"));
installed=true;
drain();
assert.ok(was(1,"ready") && was(3,"wet",1));
assert.equal(events.filter(e=>e[1]==="plug_vst3").length,1);
reset();context.openPlugin();context.openPlugin();
assert.deepEqual(events, [[0,"wclose"],[0,"open"],[0,"wclose"],[0,"open"]]);
assert.equal(jobs.length,0);

// HG-2's two Bypass parameters control the display. They preserve the audio delay.
const hg2 = require("../../devices/hg2/device.json").product;
const mapped = require("../../devices/hg2/parameters.json").map(p=>p.vst);
const hg2Names = [...mapped, "Meter Mode", "Bank", "Bypass", "Bypass"];
assert(!mapped.includes("Bypass") && !mapped.includes("Meter Mode"));
context = instantiate({
    product: {...hg2, cid:product.cid, parameters:mapped},
    outlet(port, op, ...args) {
        if (port!==0 || op!=="params") return globals.outlet(port,op,...args);
        context.inlet=1;
        for(const name of hg2Names){context.messagename=name;context.anything();}
        context.inlet=0;
    }
});
reset();context.load();drain();
assert(was(1,"ready"));
const bypass1 = hg2Names.indexOf("Bypass")+1, bypass2 = hg2Names.lastIndexOf("Bypass")+1;
assert(was(0,"get",bypass1) && was(0,"get",bypass2));
reset();context.parameterChanged(bypass1,1);
assert(was(1,"pluginBypass",1) && !events.some(e=>e[0]===3));
reset();context.parameterChanged(bypass2,1);context.parameterChanged(bypass1,0);
assert.deepEqual(events,[], "One bypass is still active");
context.param(mapped.indexOf("Power"),1);
assert(!events.some(e=>e[0]===3));
reset();context.parameterChanged(bypass2,0);
assert(was(1,"pluginBypass",0) && !events.some(e=>e[0]===3));
reset();context.param(mapped.indexOf("Power"),0);
assert(!events.some(e=>e[0]===3));
reset();context.parameterChanged(bypass2,1);context.parameterChanged(bypass2,0);
assert(!events.some(e=>e[0]===3));
assert(!events.some(e=>e[1]==="edited" || Array.isArray(e[1])));
reset();context.parameterChanged(hg2Names.indexOf("Power")+1,1);
assert(was(1,"edited",mapped.indexOf("Power"),1));
reset();context.param(mapped.indexOf("Saturation In"),0);
assert(!events.some(e=>e[0]===3));
drain();reset();

const decapitator = {
    ...product,
    name: "Decapitator",
    parameters: ["Style","Drive","Punish","LowCut","Tone","HighCut","Mix","AutoGain","LowThump","HighSlope","OutputTrim"],
    autoGain: {drive: 1, punish: 2, enabled: 7, trim: 10}
};
const pluginNames = ["Bypass", ...decapitator.parameters];
const saved = [0, 0.25, 0.5, 0, 0, 0, 1, 0.9, 1, 0, 0, 0.67];
const working = [...saved];
const ordinal = slot => pluginNames.indexOf(decapitator.parameters[slot]) + 1;
const drive = ordinal(decapitator.autoGain.drive);
const punish = ordinal(decapitator.autoGain.punish);
const enabled = ordinal(decapitator.autoGain.enabled);
const trim = ordinal(decapitator.autoGain.trim);
context = instantiate({
    product: decapitator,
    outlet(out, op, ...args) {
        events.push([out, op, ...args]);
        if (out !== 0) return;
        if (Array.isArray(op)) {
            const [index, value] = op;
            working[index - 1] = value;
            context.parameterChanged(index, value); // vst~ echoes the parameter as it is written.
        }
        if (op === "get") context.parameterChanged(args[0], args[0] === -10 ? 62 : working[args[0] - 1]);
        if (op === "params") {
            context.inlet = 1;
            for (const name of pluginNames) {
                context.messagename = name;
                context.anything();
            }
            context.inlet = 0;
        }
        if (op === "write") files.set(args[0], exportHeader());
    }
});
reset();
context.load();drain();
assert.ok(was(1,"ready") && was(1,"latency",62));
assert.ok(!events.some(([out,op,i])=>out===0 && (Array.isArray(op) || op==="read" || (op==="get" && i>0))),
    "Only Live's controller should restore parameter values");
// The controller restores AutoGain first and a manual trim last.
context.param(decapitator.autoGain.enabled, 1);
context.param(decapitator.autoGain.trim, 0.67);
assert.ok(was(1, "autoTrim", 1) && was(1, "autoTrim", 0));
reset();
context.param(decapitator.autoGain.drive, 0.7);
assert.ok(was(0, [drive, 0.7]) && was(1, "autoTrim", 1));
assert.ok(!was(0, "get", trim) && !was(1, "autoTrim", 0), "Drive's echo is not an updated trim");
reset();
context.param(decapitator.autoGain.enabled, 0);
assert.ok(was(0, [enabled, 0]) && was(1, "autoTrim", 2) && !was(1, "autoTrim", 0));
reset();
context.param(decapitator.autoGain.enabled, 1);
assert.ok(was(0, [enabled, 1]) && was(1, "autoTrim", 1));
reset();
context.param(decapitator.autoGain.trim, 0.75);
assert.ok(was(0, [trim, 0.75]) && was(1, "autoTrim", 0));
reset();
context.param(decapitator.autoGain.drive, 0.7);
assert.deepEqual(events, [], "An identical Drive echo must preserve manual trim");
context.param(decapitator.autoGain.drive, 0.4);
assert.ok(was(1, "autoTrim", 1));
reset();
context.parameterChanged(trim, 0.3);
context.parameterChanged(drive, 0.6);
assert.ok(was(1, "autoTrim", 0) && !was(1, "autoTrim", 1), "Editor event order preserves an actual trim update");
reset();
context.param(decapitator.autoGain.punish, 1);
assert.ok(was(0, [punish, 1]) && was(1, "autoTrim", 1));
context.parameterChanged(trim, 0.3);
context.param(decapitator.autoGain.enabled, 0);
reset();
context.param(decapitator.autoGain.enabled, 1);
assert.ok(was(0, [enabled, 1]) && was(1, "autoTrim", 1), "Turning AutoGain on can change a known trim");
reset();
context.parameterChanged(trim, 0.5);
context.parameterChanged(punish, 0);
context.parameterChanged(enabled, 0);
context.parameterChanged(trim, 0.75);
context.parameterChanged(enabled, 1);
context.parameterChanged(trim, 0.25);
context.parameterChanged(enabled, 1); // duplicate reports must preserve the manual trim
context.parameterChanged(punish, 0);
assert.deepEqual(events.filter(e=>e[1]==="autoTrim").map(e=>e[2]),[0,1,2,0,1,0]);
// The controller can keep audio dry while Soundtoys applies a recreated trim.
reset();
context.holdWet(1);
context.holdWet(0);
assert.deepEqual(events.filter(e=>e[1]==="wet").map(e=>e[2]),[0,1]);
reset();
context.metering(3);
assert.ok(was(0, "get", -10), "Starting the transport rereads Decapitator's latency");
reset();
context.audioFlowing();
assert.ok(was(1, "audioStarted"), "The controller learns that this device processes audio");
reset();
context.audioFlowing();
assert.ok(!was(1, "audioStarted"));
console.log("Max host adapter, discovery and Live parameter checks passed");

// Studer has two editor-only switches and two mapped paths that bypass independently.
const studer = require("../../devices/studer/device.json").product;
const slots = require("../../devices/studer/parameters.json").map(p=>p.vst);
const allNames = [...slots,"Power","Master Bypass"];
const readerEvents = [], deferred = [];
const inboxes = new Map(), pool = {};
const readerSource = fs.readFileSync(path.join(__dirname, "../../host/processor-readback.js"), "utf8");
const processor = slots.map((_,i)=>i/20);
let missingIndex = 0, wrongReader = false, writeError = false;
function flushReader() {
    while (deferred.length) deferred.shift()();
}
function studerHost(values) {
    let host, state;
    const reader = {message(op,arg) {
        readerEvents.push([op,arg]);
        if (op==="write") files.set(arg,wrongReader ? [] : exportHeader());
        if (op==="read") {
            // Max restores the preset on a later UI turn.
            const saved=files.get(arg).slice(48);
            deferred.push(()=>{state=saved;});
        }
        if (op==="get" && arg!==missingIndex) {
            host.inlet=3;
            host.list(arg,state[arg-1]);
            host.inlet=0;
        }
    }};
    const inbox = {message(op,id) { assert.equal(op,"set"); inboxes.set(id,host); }};
    const ui = {message(method) { deferred.push(()=>host[method]()); }};
    host = instantiate({
        product: {...studer,cid:product.cid,parameters:slots},
        Global: function(){return pool;},
        messnamed: (id,...args)=>inboxes.get(id)?.readerMessage(...args),
        patcher:{getnamed(name) {
            return {stateReader:reader,readerInbox:inbox,hostTurn:ui}[name] || globals.patcher.getnamed(name);
        }},
        outlet(port,op,...args) {
            if (port===0 && op==="write") {
                if (writeError) throw Error("Scratch volume unavailable");
                return files.set(args[0],exportHeader().concat(values));
            }
            if (port!==0 || op!=="params") return globals.outlet(port,op,...args);
            host.inlet=1;
            for (const name of allNames){host.messagename=name;host.anything();}
            host.inlet=0;
        }
    });
    vm.runInContext(readerSource,host);
    host.load();
    flushReader();
    return host;
}
reset();
context=studerHost(processor);
assert(was(1,"ready") && was(0,"get",18) && was(0,"get",19));
reset();
context.parameterChanged(18,0);
context.parameterChanged(19,1);
context.param(2,0);
context.parameterChanged(18,1);
context.parameterChanged(19,0);
context.param(3,0);
context.param(2,1);
assert(was(1,"pluginBypass",1) && was(1,"pluginBypass",0));
context.param(3,2/3);
assert(!events.some(e=>e[0]===3), "Thru, IPS Off and Power retain the same delayed raw reference");
reset();
const otherState=processor.map(x=>1-x);
const peer=studerHost(otherState);
assert.deepEqual(readerEvents,[],"Set load must not instantiate a second plug-in");
reset();
context.readProcessor(1);
peer.readProcessor(2);
assert.deepEqual(readerEvents.slice(0,2),[["plug_vst3",studer.name],["disable",1]]);
assert(!was(1,"processorValues",1,...processor));
flushReader();
assert(was(1,"processorValues",1,...processor));
assert(was(1,"processorValues",2,...otherState));
assert.equal(readerEvents.filter(([op])=>op==="plug_vst3").length,1,"Share one reader");
assert.equal(new Set(readerEvents.filter(([op])=>op==="read").map(e=>e[1])).size,2,"Independent scratch files");
assert.ok(!events.some(e=>e[1]==="read"||e[1]==="edited"||(e[1]==="get" && e[2]>0)),
    "Never reload the audible instance or query its stale controller");
assert([...files.values()].every(f=>!f.length));
missingIndex=9;
peer.readProcessor(3);
flushReader();
assert(was(1,"processorValues",3),"Reject incomplete state");
missingIndex=0;
peer.readProcessor(4);
peer.readProcessor(5);
flushReader();
assert(!events.some(e=>e[1]==="processorValues" && e[2]===4));
assert(was(1,"processorValues",5,...otherState));
drain();
assert.equal(readerEvents.at(-1)[0],"unplug","Unload after inactivity");
assert(!pool.owner);
wrongReader=true;
peer.readProcessor(6);
assert(was(1,"processorValues",6),"Reject an invalid VST3 class");
assert(!pool.owner);
wrongReader=false;
context.readProcessor(7);
peer.readProcessor(8);
context.notifydeleted();
flushReader();
drain();
assert(!events.some(e=>e[1]==="processorValues" && e[2]===7));
assert(was(1,"processorValues",8),"Notify the surviving track to retry");
peer.readProcessor(9);
flushReader();
assert(was(1,"processorValues",9,...otherState),"Survivor becomes the reader");
writeError=true;
peer.readProcessor(10);
assert(was(1,"processorValues",10),"An export failure returns no calibration");
writeError=false;
drain();
peer.notifydeleted();
assert(!jobs.length && !pool.owner);
assert([...files.values()].every(f=>!f.length));
console.log("Studer combined bypass, shared reader, cleanup and recovery passed.");

// Exercise the actual adapter from every frozen device. A sample-rate change
// may leave the latency untouched, or the processor may update it a block later.
// The host cannot infer which from the rate, the plug-in name or the last value.
function checkPackagedLatency(device) {
    const {boxes} = require("../frozen.cjs")(device);
    const {product:config} = require("../../devices/"+device+"/device.json");
    const code = boxes.maxHostControl.code;
    const names = config.parameters ? [...config.parameters] :
        require("../../devices/"+device+"/parameters.json").map(p=>p.vst);
    if (config.observeBypass) names.push(config.observeBypass);
    if (config.observePower) names.push(config.observePower);
    const calls = [], pending = [];
    let delay = 62;
    const host = vm.createContext({Task, File, Global:class {},
        patcher:{getnamed(name) {
            if (name==="hostTurn") return {message:method=>pending.push(method)};
            return {getattr:()=>["C74_VST3:/"+config.name]};
        }},
        outlet(port, op, ...args) {
            calls.push([port,op,...args]);
            if (port!==0) return;
            if (op==="write") files.set(args[0],exportHeader(config.cid));
            if (op==="get" && args[0]===-10) host.parameterChanged(-10,delay);
            if (op==="params") {
                host.inlet=1;
                for (const name of names) { host.messagename=name; host.anything(); }
                host.inlet=0;
            }
        }});
    vm.runInContext(code,host);
    host.load();
    while (pending.length) host[pending.shift()]();
    drain();
    assert.ok(calls.some(([p,m,v])=>p===3 && m==="latency" && v===62),device);
    // Include an arbitrary delay so a hard-coded rate table cannot pass.
    for (const [first,settled,expected] of [[62,62,[]],[62,110,[110]],[73,73,[73]],[0,0,[0]]]) {
        calls.length=0;
        delay=first;
        host.refreshLatency();
        delay=settled;
        drain();
        assert.deepEqual(calls.filter(([p])=>p===0),[[0,"get",-10],[0,"get",-10]],device);
        assert.deepEqual(calls.filter(([p])=>p!==0),
            expected.flatMap(n=>[[3,"latency",n],[1,"latency",n]]),device);
    }
    host.notifydeleted();
    assert.equal(jobs.length,0);
    console.log(device+" packaged latency refresh and unchanged plug-in state passed.");
}
const deviceRoot=path.join(__dirname,"../../devices");
for (const name of fs.readdirSync(deviceRoot)) {
    if (fs.existsSync(path.join(deviceRoot,name,"device.json"))) checkPackagedLatency(name);
}
