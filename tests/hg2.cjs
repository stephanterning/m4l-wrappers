const assert = require("node:assert/strict");
const vm = require("node:vm");
const labels = [], events = [];
const graphics = new Proxy({
    size:[520,169],
    text_measure: s => [s.length*5,10],
    show_text: s => labels.push(s)
}, {get: (target,key) => target[key] ?? (()=>{})});
const ctx = vm.createContext({mgraphics:graphics, outlet:(...event)=>events.push(event)});
const {boxes, entries} = require("./frozen.cjs")("hg2");
vm.runInContext(entries.get(boxes.face.filename).toString(),ctx);
ctx.onclick(45,12);
assert.equal(events.length,0);
ctx.status("ready");
ctx.onclick(45,12);
ctx.paint();
for(const name of ["IN/OUT","PENTODE","TRIODE","AIR AMOUNT","OUTPUT","ALT TUBE"]) assert(labels.includes(name));
for(const name of ["BYPASS","POWER","VU","PPM"]) assert(!labels.includes(name));
ctx.layoutmode(1);
graphics.size=[224,169];
labels.length=0;
ctx.driveLinkChanged(1);
ctx.pretrim(6);
ctx.posttrim(2);
ctx.values(0,.68,.54,1,.36,.5,0,0,.5,.5,.5,.5,.5,1);
ctx.paint();
for(const value of ["68%","54%","36%","Pre Gain +6.0 dB   Post Gain ","-4.0 dB","HG-2   ·   BYPASSED"]) assert(labels.includes(value));
ctx.onclick(112,12);
ctx.onclick(28,156);
assert.deepEqual(events,[[0,"action"],[0,"action"],[0,"wrapperLayout",0]]);
console.log("HG-2 panel, compact gain readouts, editor and expand gestures passed.");

// Exercise the actual controller-to-panel path, including changes while bypassed.
const controller = vm.createContext({
    Task:class {}, outlet(){},
    patcher:{getnamed(){return {message:(method,...args)=>ctx[method](...args)};}}
});
vm.runInContext(boxes.ctrl.code,controller);
function check(off) {
    for(const mode of [0,1]){
        ctx.layoutmode(mode);
        graphics.size=[mode?224:520,169];
        labels.length=0;
        ctx.paint();
        assert.equal(labels.some(t=>t.includes("BYPASSED")),off);
        if(!mode){
            const glow=[];
            graphics.set_source_rgba=(r,g,b)=>glow.push(b);
            ctx.tube(238);
            assert.equal(glow.some(b=>b>.9),!off);
        }
    }
}
controller.control(0,1);check(false);
controller.pluginBypass(1);check(true);
controller.control(1,63);check(true);
controller.control(0,0);check(true);
controller.pluginBypass(0);check(true);
controller.control(0,1);check(false);
controller.pluginBypass(1);check(true);
controller.pluginBypass(0);check(false);
console.log("HG-2 combined Power and Bypass states, both views and tube lighting passed.");
